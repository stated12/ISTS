"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { requireStaff } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/ratelimit";
import { can, ROLES } from "@/lib/rbac";
import { checkTransition } from "@/lib/status";
import { byKey, slugify } from "@/lib/admin/resources";
import { sendEmail, sendTemplate } from "@/lib/email";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON, SERVICE_KEY, keyInfo, urlRef } from "@/lib/supabase/env";

export type Msg = { ok?: boolean; error?: string; notice?: string };
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const strongPw = (p: string) => p.length >= 12 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p);
async function alertOwner(event: string, who: string) {
  const to = process.env.ADMIN_BOOTSTRAP_EMAIL; if (!to) return;
  await sendTemplate("admin_security_alert", to, { event, who, at: new Date().toISOString() });
}

// ---------- authentication ----------
export async function login(_p: Msg, fd: FormData): Promise<Msg> {
  if (!adminConfigured()) return { error: "The server is not configured yet." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase(); const password = String(fd.get("password") ?? "");
  if (!(await allow("admin-login", 10, 15))) { await audit(null, "auth.login_throttled", "auth", email); await alertOwner("Login attempts throttled", email); return { error: "Too many attempts. Try again in 15 minutes." }; }
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    await audit(null, "auth.login_failed", "auth", email, { reason: error?.message ?? "no user" });
    const m = (error?.message ?? "").toLowerCase();
    if (m.includes("not confirmed")) return { error: "This account's email is not confirmed yet. In Supabase, open Authentication > Users, open the user and confirm the email (or recreate it with Auto Confirm ticked)." };
    if (m.includes("invalid api key") || m.includes("jwt") || m.includes("fetch failed") || m.includes("failed to fetch")) return { error: "The site cannot reach Supabase with its current settings. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel belong to the same project where you created the user, then redeploy." };
    if (m.includes("banned") || m.includes("disabled")) return { error: "This account is disabled." };
    return { error: "Email or password is incorrect, or this user does not exist in the Supabase project this site is connected to." };
  }
  const { data: roles } = await supabaseAdmin().from("user_role_assignments").select("role").eq("user_id", data.user.id);
  if (!roles?.length) { await sb.auth.signOut(); await audit({ id: data.user.id, email }, "auth.login_denied_no_role", "auth", data.user.id); return { error: "This account has no admin access." }; }
  await audit({ id: data.user.id, email }, "auth.login", "auth", data.user.id);
  redirect("/admin");
}
export async function logout() {
  const sb = await supabaseServer(); const { data } = await sb.auth.getUser();
  await sb.auth.signOut(); await audit({ id: data.user?.id, email: data.user?.email }, "auth.logout");
  redirect("/admin/login");
}
export async function resetRequest(_p: Msg, fd: FormData): Promise<Msg> {
  if (!adminConfigured()) return { error: "The server is not configured yet." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!(await allow("admin-reset", 5, 60))) return { error: "Too many requests. Try again later." };
  await (await supabaseServer()).auth.resetPasswordForEmail(email, { redirectTo: `${site()}/auth/confirm?next=/admin/set-password` });
  await audit(null, "auth.password_reset_requested", "auth", email);
  return { ok: true, notice: "If that address belongs to an admin account, a reset link has been sent." };
}
export async function setPassword(_p: Msg, fd: FormData): Promise<Msg> {
  const pw = String(fd.get("password") ?? ""); const pw2 = String(fd.get("confirm") ?? "");
  if (pw !== pw2) return { error: "The two passwords do not match." };
  if (!strongPw(pw)) return { error: "Use at least 12 characters with upper-case, lower-case and a number." };
  const sb = await supabaseServer(); const { data: u } = await sb.auth.getUser();
  if (!u.user) return { error: "Your link has expired. Request a new one." };
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) return { error: "The password could not be set. Choose a different one." };
  await audit({ id: u.user.id, email: u.user.email }, "auth.password_changed", "auth", u.user.id);
  await alertOwner("Password changed", u.user.email ?? "");
  redirect("/admin");
}

// ---------- one-time bootstrap ----------
export async function bootstrap(_p: Msg, fd: FormData): Promise<Msg> {
  const expected = process.env.ADMIN_BOOTSTRAP_SECRET; const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").toLowerCase();
  if (!adminConfigured() || !expected || !email) return { error: "Bootstrap is not enabled." };
  if (!(await allow("bootstrap", 5, 60))) return { error: "Too many attempts." };
  const given = Buffer.from(String(fd.get("secret") ?? "")); const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) { await audit(null, "bootstrap.bad_secret"); return { error: "Incorrect secret." }; }
  const db = supabaseAdmin();
  const { count } = await db.from("user_role_assignments").select("id", { count: "exact", head: true }).eq("role", "super_admin");
  if ((count ?? 0) > 0) return { error: "Bootstrap is closed: a Super Administrator already exists. Remove ADMIN_BOOTSTRAP_SECRET from the environment." };
  const { data, error } = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${site()}/auth/confirm?next=/admin/set-password` });
  let uid = data?.user?.id;
  if (error || !uid) {
    const list = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
    uid = list.data?.users.find((u) => (u.email ?? "").toLowerCase() === email)?.id;
    if (!uid) return { error: "Could not create the invitation. Check Supabase Auth email settings." };
    await (await supabaseServer()).auth.resetPasswordForEmail(email, { redirectTo: `${site()}/auth/confirm?next=/admin/set-password` });
  }
  await db.from("user_role_assignments").upsert({ user_id: uid, role: "super_admin", scope: "" }, { onConflict: "user_id,role,scope" });
  await audit({ id: uid, email }, "bootstrap.super_admin_created", "user", uid);
  return { ok: true, notice: `An email has been sent to ${email}. Open the link, set a strong password, then delete ADMIN_BOOTSTRAP_SECRET from your environment. The bootstrap page closes itself once a Super Administrator exists.` };
}

// ---------- emergency recovery (works without email; needs the one-time secret) ----------
// Sets the password of ADMIN_BOOTSTRAP_EMAIL directly through the service role, confirms the email, grants Super Administrator,
// then tests a real sign-in so that a project/key mismatch is reported precisely. Remove ADMIN_BOOTSTRAP_SECRET afterwards.
export async function recover(_p: Msg, fd: FormData): Promise<Msg> {
  const expected = process.env.ADMIN_BOOTSTRAP_SECRET; const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").toLowerCase();
  if (!adminConfigured() || !expected || !email) return { error: "Recovery is not enabled. Set ADMIN_BOOTSTRAP_SECRET and ADMIN_BOOTSTRAP_EMAIL in Vercel and redeploy." };
  if (!(await allow("recover", 5, 60))) return { error: "Too many attempts. Try again in an hour." };
  const given = Buffer.from(String(fd.get("secret") ?? "")); const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) { await audit(null, "recover.bad_secret"); return { error: "Incorrect secret." }; }
  const pw = String(fd.get("password") ?? ""); const pw2 = String(fd.get("confirm") ?? "");
  if (pw !== pw2) return { error: "The two passwords do not match." };
  if (!strongPw(pw)) return { error: "Use at least 12 characters with upper-case, lower-case and a number." };
  const db = supabaseAdmin(); const host = (() => { try { return new URL(SUPABASE_URL).host; } catch { return "(invalid URL)"; } })();
  let uid: string | undefined; let created = false;
  const list = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const ki = keyInfo(SERVICE_KEY()); const kdesc = `Your service key is a ${ki.style}${ki.role ? " (role " + ki.role + ")" : ""}, ${ki.len} characters${ki.ref ? ", issued for project \"" + ki.ref + "\"" : ""}; the site URL is project \"${urlRef()}\".`;
  if (list.error) return { error: `${kdesc} Supabase said: ${list.error.message}. The SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL in Vercel must come from the same project.` };
  uid = list.data.users.find((u) => (u.email ?? "").toLowerCase() === email)?.id;
  if (uid) {
    const { error } = await db.auth.admin.updateUserById(uid, { password: pw, email_confirm: true, ban_duration: "none" });
    if (error) return { error: `Could not update the user: ${error.message}` };
  } else {
    const { data, error } = await db.auth.admin.createUser({ email, password: pw, email_confirm: true });
    if (error || !data.user) return { error: `Could not create the user: ${error?.message ?? "unknown"}` };
    uid = data.user.id; created = true;
  }
  const { error: re } = await db.from("user_role_assignments").upsert({ user_id: uid, role: "super_admin", scope: "" }, { onConflict: "user_id,role,scope" });
  if (re) return { error: `Password set, but the role could not be granted: ${re.message}. Run SQL parts 1 to 21 in the same Supabase project.` };
  // Real sign-in test with the public (anon) key, exactly as the login page does.
  const probe = createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false, autoRefreshToken: false } });
  const t = await probe.auth.signInWithPassword({ email, password: pw });
  await audit({ id: uid, email }, "recover.password_set", "user", uid, { created, signInTest: t.error ? "failed" : "ok" });
  await alertOwner("Admin password reset through recovery", email);
  if (t.error) return { error: `Password and role were set in project ${host}, but the sign-in test failed: ${t.error.message}. NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel is probably from a different project than NEXT_PUBLIC_SUPABASE_URL. Copy both again from Supabase > Project Settings > API, redeploy, then retry.` };
  return { ok: true, notice: `Done for ${email} in project ${host}${created ? " (user was created)" : ""}. Sign-in test passed. Go to /admin/login and sign in with the password you just set. Then delete ADMIN_BOOTSTRAP_SECRET in Vercel.` };
}

// ---------- deployment health check (needs the one-time secret; reveals no secrets) ----------
export async function healthCheck(_p: Msg, fd: FormData): Promise<Msg> {
  const expected = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!expected) return { error: "Health check is off. It needs ADMIN_BOOTSTRAP_SECRET in Vercel." };
  if (!(await allow("health", 10, 60))) return { error: "Too many attempts." };
  const given = Buffer.from(String(fd.get("secret") ?? "")); const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return { error: "Incorrect secret." };
  const out: string[] = []; const ok = (b: boolean) => (b ? "OK" : "PROBLEM");
  let host = "(not set)"; try { host = new URL(SUPABASE_URL).host; } catch {}
  out.push(`Supabase project this site uses: ${host}`);
  out.push(`Env: anon key ${ok(!!SUPABASE_ANON)}, service role ${ok(!!SERVICE_KEY())}, site URL ${process.env.NEXT_PUBLIC_SITE_URL || "NOT SET"}`);
  const role = (k?: string) => { if (!k) return "not set"; if (k.startsWith("sb_secret_")) return "service_role (new-style secret key)"; if (k.startsWith("sb_publishable_")) return "anon (new-style publishable key)"; try { return JSON.parse(Buffer.from(k.split(".")[1], "base64url").toString()).role ?? "unknown"; } catch { return "unreadable"; } };
  const sr = role(SERVICE_KEY()); const an = role(SUPABASE_ANON);
  out.push(`SUPABASE_SERVICE_ROLE_KEY is a: ${sr} ${sr.startsWith("service_role") ? "(correct)" : "<<< WRONG: it must be the service_role secret key, not the anon key"}`);
  out.push(`NEXT_PUBLIC_SUPABASE_ANON_KEY is a: ${an} ${an.startsWith("anon") ? "(correct)" : "<<< WRONG: it must be the anon/publishable key"}`);
  { const a = keyInfo(SERVICE_KEY()); const b = keyInfo(SUPABASE_ANON);
    out.push(`Service key: ${a.style}, role ${a.role ?? "?"}, ${a.len} chars, project ref ${a.ref ?? "n/a"}`);
    out.push(`Anon key: ${b.style}, role ${b.role ?? "?"}, ${b.len} chars, project ref ${b.ref ?? "n/a"}`);
    out.push(`URL project ref: ${urlRef()}`);
    if (a.ref && a.ref !== urlRef()) out.push("PROBLEM: the service key belongs to a different project than the URL.");
    if (b.ref && b.ref !== urlRef()) out.push("PROBLEM: the anon key belongs to a different project than the URL."); }
  if (adminConfigured()) {
    const db = supabaseAdmin();
    for (const t of ["payments", "membership_plans", "subscribers", "courses", "programme_applications", "user_role_assignments"]) {
      const { count, error } = await db.from(t).select("id", { count: "exact", head: true });
      out.push(`Table ${t}: ${error ? "PROBLEM - " + error.message : "OK (" + (count ?? 0) + " rows)"}`);
    }
    const { count: act } = await db.from("membership_plans").select("id", { count: "exact", head: true }).eq("active", true);
    out.push(`Active membership plans (admin view): ${act ?? "?"}`);
    const pub = createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false } });
    const pp = await pub.from("membership_plans").select("slug").eq("active", true);
    out.push(`Plans visible to the public site: ${pp.error ? "PROBLEM - " + pp.error.message : pp.data?.length ?? 0}`);
  }
  const kid = process.env.RAZORPAY_KEY_ID; const ksec = process.env.RAZORPAY_KEY_SECRET;
  out.push(`Razorpay key id: ${kid ? (kid.startsWith("rzp_live_") ? "LIVE mode" : kid.startsWith("rzp_test_") ? "TEST mode" : "unrecognised format") : "NOT SET"}; secret ${ksec ? "set" : "NOT SET"}; webhook secret ${process.env.RAZORPAY_WEBHOOK_SECRET ? "set" : "NOT SET"}`);
  if (kid && ksec) {
    try { const r = await fetch("https://api.razorpay.com/v1/orders?count=1", { headers: { Authorization: "Basic " + Buffer.from(`${kid}:${ksec}`).toString("base64") } }); out.push(`Razorpay key check: ${r.ok ? "OK" : "PROBLEM - HTTP " + r.status + " (key id and secret do not match, or wrong mode)"}`); } catch { out.push("Razorpay key check: PROBLEM - could not reach Razorpay"); }
  }
  return { ok: true, notice: out.join("\n") };
}

// ---------- generic content records ----------
function coerce(type: string, v: FormDataEntryValue | null): unknown {
  const s = typeof v === "string" ? v.trim() : "";
  switch (type) {
    case "checkbox": return v === "on";
    case "number": return s === "" ? null : Number(s);
    case "list": return s ? s.split(",").map((x) => x.trim()).filter(Boolean) : [];
    case "json": return s ? JSON.parse(s) : null;
    case "datetime": return s ? new Date(s).toISOString() : null;
    case "date": return s || null;
    default: return s === "" ? null : s;
  }
}
export async function saveRecord(_p: Msg, fd: FormData): Promise<Msg> {
  const def = byKey(String(fd.get("_resource") ?? "")); if (!def) return { error: "Unknown resource." };
  const s = await requireStaff(def.resource, "write");
  const id = String(fd.get("_id") ?? "");
  const row: Record<string, unknown> = {};
  try { for (const f of def.fields) { const v = coerce(f.type, fd.get(f.name)); if (f.type === "json" && v === null) { row[f.name] = f.name === "body" || f.name === "details" || f.name === "questions" ? [] : f.name === "correction_history" || f.name === "source_links" ? [] : null; continue; } row[f.name] = v; if (f.required && (v === null || v === "")) return { error: `${f.label} is required.` }; } }
  catch { return { error: "One of the JSON fields is not valid JSON." }; }
  const status = String(row.status ?? "");
  if (def.publishStatuses?.includes(status) && !can(s.roles, def.resource, "approve")) return { error: `Your role cannot set status “${status}”. Ask an approver.` };
  if (def.key === "publications" && status === "published") { row.approved_by = s.id; if (!row.published_at) row.published_at = new Date().toISOString().slice(0, 10); }
  if (def.key === "news" && status === "published") { row.approved_by = s.id; if (!row.published_at) row.published_at = new Date().toISOString().slice(0, 10); }
  if (def.key === "people" && row.approved && row.visibility === "public" && !row.consent) return { error: "A public, approved profile requires written consent." };
  const db = supabaseAdmin();
  let rid = id;
  if (id) {
    if (def.versions) {
      const { data: cur } = await db.from(def.table).select("*").eq("id", id).single();
      if (cur) {
        const t = def.key === "pages" ? "page_versions" : "publication_versions"; const fk = def.key === "pages" ? "page_id" : "publication_id";
        const { count } = await db.from(t).select("id", { count: "exact", head: true }).eq(fk, id);
        await db.from(t).insert({ [fk]: id, version: (count ?? 0) + 1, snapshot: cur, created_by: s.id });
        if (def.key === "publications") row.version = ((cur as any).version ?? 1) + 1;
      }
    }
    const { error } = await db.from(def.table).update(row).eq("id", id); if (error) return { error: error.message };
  } else {
    if (def.slugFrom) row.slug = slugify(String(row[def.slugFrom] ?? ""));
    if (def.key === "publications" || def.key === "pages") row.created_by = s.id;
    const { data, error } = await db.from(def.table).insert(row).select("id").single(); if (error) return { error: /duplicate|unique/i.test(error.message) ? "That title is already used. Choose another." : error.message };
    rid = data.id;
  }
  for (const c of def.child ?? []) {
    const raw = String(fd.get(`_child_${c.table}`) ?? "");
    const items = raw.split("\n").map((l, i) => c.parse(l.trim(), i)).filter(Boolean) as Record<string, unknown>[];
    await db.from(c.table).delete().eq(c.fk, rid);
    if (items.length) { const { error } = await db.from(c.table).insert(items.map((x) => ({ ...x, [c.fk]: rid }))); if (error) return { error: `${c.label}: ${error.message}` }; }
  }
  await audit(s, `${def.key}.${id ? "update" : "create"}`, def.table, rid, { status: row.status });
  if (def.key === "publications" && status === "published" && id) await audit(s, "publication.approved", def.table, rid);
  for (const p of def.revalidate ?? []) revalidatePath(p);
  redirect(`/admin/content/${def.key}?saved=1`);
}
export async function addCorrection(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("publications", "approve");
  const id = String(fd.get("publication_id")); const notice = String(fd.get("notice") ?? "").trim(); const kind = String(fd.get("kind") ?? "correction");
  if (notice.length < 10) return { error: "Describe the correction (at least 10 characters)." };
  const db = supabaseAdmin();
  await db.from("corrections").insert({ publication_id: id, notice, kind, created_by: s.id });
  await db.from("publications").update({ correction_notice: notice, ...(kind === "retraction" ? { status: "retracted" } : {}) }).eq("id", id);
  await audit(s, `publication.${kind}`, "publications", id, { notice }); revalidatePath("/publications");
  return { ok: true, notice: "Correction published." };
}

// ---------- applications ----------
export async function changeStatus(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("applications", "write");
  const id = String(fd.get("id")); const to = String(fd.get("to")); const reason = String(fd.get("reason") ?? "");
  const db = supabaseAdmin();
  const { data: app } = await db.from("programme_applications").select("*").eq("id", id).single(); if (!app) return { error: "Not found." };
  const t = checkTransition(app.status, to, reason); if (!t.ok) return { error: t.error };
  if (["Approved", "Declined"].includes(to) && !can(s.roles, "applications", "approve")) return { error: "Your role cannot record a decision." };
  await db.from("programme_applications").update({ status: to, ...(["Approved", "Declined"].includes(to) ? { decision_reason: reason } : {}) }).eq("id", id);
  await db.from("application_status_history").insert({ application_id: id, from_status: app.status, to_status: to, actor: s.email, reason: reason || null });
  await audit(s, ["Approved", "Declined"].includes(to) ? "application.decision" : "application.status", "programme_applications", id, { from: app.status, to, reason });
  const code = to === "Clarification Requested" ? "clarification_requested" : "status_changed";
  const st = await sendTemplate(code, app.applicant_email, { name: app.applicant_name, reference: app.reference, status: to, reason }, app.reference);
  revalidatePath(`/admin/applications/${id}`);
  return { ok: true, notice: `Status set to ${to}. Applicant email: ${st === "sent" ? "sent" : st === "not_configured" ? "not sent (email not configured)" : "failed"}.` };
}
export async function saveNotes(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("applications", "write"); const id = String(fd.get("id"));
  await supabaseAdmin().from("programme_applications").update({ internal_notes: String(fd.get("notes") ?? "").slice(0, 5000) }).eq("id", id);
  await audit(s, "application.notes", "programme_applications", id); return { ok: true, notice: "Notes saved." };
}
export async function assignReviewer(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("applications", "write"); const id = String(fd.get("id")); const rid = String(fd.get("reviewer"));
  const db = supabaseAdmin();
  const { data: ok } = await db.from("user_role_assignments").select("id").eq("user_id", rid).eq("role", "reviewer").limit(1);
  if (!ok?.length) return { error: "That user does not have the Reviewer role." };
  const { error } = await db.from("application_reviews").upsert({ application_id: id, reviewer_id: rid, assigned_by: s.id }, { onConflict: "application_id,reviewer_id" });
  if (error) return { error: error.message };
  await audit(s, "application.reviewer_assigned", "programme_applications", id, { reviewer: rid });
  const { data: u } = await db.auth.admin.getUserById(rid);
  if (u.user?.email) await sendTemplate("reviewer_invitation", u.user.email, { name: u.user.email, subject: `application ${id.slice(0, 8)}`, due: "to be agreed" });
  revalidatePath(`/admin/applications/${id}`); return { ok: true, notice: "Reviewer assigned and invited. They must declare any conflict before reviewing." };
}
export async function documentLink(path: string, appId: string): Promise<string | null> {
  const s = await requireStaff("applications", "read");
  const db = supabaseAdmin();
  const { data: doc } = await db.from("application_documents").select("id").eq("path", path).eq("application_id", appId).maybeSingle(); if (!doc) return null;
  const { data } = await db.storage.from("submissions").createSignedUrl(path, 120);
  await audit(s, "application.document_viewed", "application_documents", doc.id); return data?.signedUrl ?? null;
}

// ---------- users and roles ----------
export async function grantRole(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("users", "write");
  const email = String(fd.get("email") ?? "").trim().toLowerCase(); const role = String(fd.get("role"));
  if (!(ROLES as readonly string[]).includes(role)) return { error: "Unknown role." };
  const db = supabaseAdmin();
  const list = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
  let uid = list.data?.users.find((u) => (u.email ?? "").toLowerCase() === email)?.id;
  if (!uid) { const inv = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${site()}/auth/confirm?next=/admin/set-password` }); uid = inv.data?.user?.id; if (!uid) return { error: "Could not invite that address." }; }
  await db.from("user_role_assignments").upsert({ user_id: uid, role, scope: String(fd.get("scope") ?? ""), granted_by: s.id }, { onConflict: "user_id,role,scope" });
  await audit(s, "role.granted", "user", uid, { role, email }); await alertOwner(`Role ${role} granted`, email);
  revalidatePath("/admin/users"); return { ok: true, notice: `${role} granted to ${email}. An invitation was sent if the account is new.` };
}
export async function revokeRole(fd: FormData) {
  const s = await requireStaff("users", "write"); const id = String(fd.get("id"));
  const db = supabaseAdmin(); const { data: r } = await db.from("user_role_assignments").select("*").eq("id", id).single(); if (!r) return;
  if (r.role === "super_admin") { const { count } = await db.from("user_role_assignments").select("id", { count: "exact", head: true }).eq("role", "super_admin"); if ((count ?? 0) <= 1) redirect("/admin/users?error=last"); }
  await db.from("user_role_assignments").delete().eq("id", id);
  await audit(s, "role.revoked", "user", r.user_id, { role: r.role }); await alertOwner(`Role ${r.role} revoked`, r.user_id);
  revalidatePath("/admin/users"); redirect("/admin/users");
}
export async function disableUser(fd: FormData) {
  const s = await requireStaff("users", "write"); const uid = String(fd.get("user_id"));
  if (uid === s.id) redirect("/admin/users?error=self");
  const db = supabaseAdmin(); await db.auth.admin.updateUserById(uid, { ban_duration: "876000h" });
  await db.from("user_role_assignments").delete().eq("user_id", uid);
  await db.auth.admin.signOut(uid, "global").catch(() => {});
  await audit(s, "user.disabled", "user", uid); await alertOwner("Account disabled", uid); redirect("/admin/users");
}

// ---------- settings ----------
export async function saveTemplate(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("settings", "write");
  const code = String(fd.get("code")); const subject = String(fd.get("subject") ?? "").trim(); const body = String(fd.get("body") ?? "").trim();
  if (!subject || !body) return { error: "Subject and body are required." };
  await supabaseAdmin().from("email_templates").upsert({ code, subject, body }, { onConflict: "code" });
  await audit(s, "settings.email_template", "email_templates", code); return { ok: true, notice: "Template saved." };
}
export async function testEmail(_p: Msg): Promise<Msg> {
  const s = await requireStaff("settings", "write");
  const st = await sendEmail(s.email, "ISTS Institute test email", "This confirms your email sender is configured."); await audit(s, "settings.test_email", "email", st);
  return st === "sent" ? { ok: true, notice: `Test email sent to ${s.email}.` } : { error: st === "not_configured" ? "RESEND_API_KEY or EMAIL_FROM is not set." : "The email provider rejected the message. Check the API key and that the sender domain is verified." };
}
