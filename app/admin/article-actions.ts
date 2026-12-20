"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { requireStaff } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/ratelimit";
import { can, ROLES } from "@/lib/rbac";
import { sendEmail } from "@/lib/email";
import { autoExcerpt, safeImage } from "@/lib/markdown";
import { checkSource, parseMeta } from "@/lib/external";
import { mainHtml, jsonLdBody, htmlToMarkdown, looksPaywalled } from "@/lib/htmlmd";
import { TEAM } from "@/lib/content/team";
import { cleanSocial, SOCIALS, type Social, applyIntent, articleSlug, parseTags, canDeleteArticle, canEditArticle, sniffImage, IMAGE_TYPES, type Intent, type ArticleStatus } from "@/lib/article-rules";

export type AMsg = { ok?: boolean; error?: string; notice?: string; id?: string };
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const INTENTS: Intent[] = ["save", "submit", "publish", "changes", "reject", "unpublish"];
const reval = (slug?: string) => { revalidatePath("/articles"); revalidatePath("/"); revalidatePath("/sitemap.xml"); if (slug) revalidatePath(`/articles/${slug}`); };
const editorEmails = async () => { const db = supabaseAdmin(); const { data } = await db.from("user_role_assignments").select("user_id").in("role", ["super_admin", "managing_editor"]); const out: string[] = []; for (const u of [...new Set((data ?? []).map((r: { user_id: string }) => r.user_id))]) { const { data: x } = await db.auth.admin.getUserById(u); if (x.user?.email) out.push(x.user.email); } return out; };
const authorEmail = async (id: string | null) => { if (!id) return null; const { data } = await supabaseAdmin().auth.admin.getUserById(id); return data.user?.email ?? null; };

export async function saveArticle(_p: AMsg, fd: FormData): Promise<AMsg> {
  const s = await requireStaff("articles", "write"); const editor = can(s.roles, "articles", "approve");
  const intent = String(fd.get("intent") ?? "save") as Intent; if (!INTENTS.includes(intent)) return { error: "Unknown action." };
  if (!(await allow(`article-save-${s.id}`, 60, 10))) return { error: "Too many saves. Wait a few minutes." };
  const id = String(fd.get("id") ?? ""); const db = supabaseAdmin();
  let cur: any = null;
  if (id) { const { data } = await db.from("articles").select("*").eq("id", id).maybeSingle(); if (!data) return { error: "Article not found." }; cur = data; }
  const owner = !cur || cur.author_id === s.id;
  if (cur && !editor && !owner) return { error: "You can only edit your own articles." };
  const t = applyIntent(intent, cur ? (cur.status as ArticleStatus) : null, editor, owner); if (!t.ok) return { error: t.error };
  const title = String(fd.get("title") ?? "").trim().slice(0, 200); const body = String(fd.get("body") ?? "").slice(0, 80000);
  const note = String(fd.get("review_note") ?? "").trim().slice(0, 2000);
  if (!title) return { error: "Add a title." };
  if ((intent === "submit" || intent === "publish") && body.trim().length < 300) return { error: "The article body is too short (minimum 300 characters)." };
  if ((intent === "changes" || intent === "reject") && !note) return { error: "Write a note for the author." };
  const author_name = String(fd.get("author_name") ?? "").trim().slice(0, 120); if (!author_name) return { error: "Add the author's name." };
  const cover = String(fd.get("cover_url") ?? "").trim(); const coverOk = cover ? safeImage(cover) : null; if (cover && !coverOk) return { error: "The cover image must be an uploaded picture or an https address." };
  const row: Record<string, unknown> = { title, subtitle: String(fd.get("subtitle") ?? "").trim().slice(0, 300) || null, body, excerpt: String(fd.get("excerpt") ?? "").trim().slice(0, 400) || autoExcerpt(body),
    cover_url: coverOk, cover_alt: String(fd.get("cover_alt") ?? "").trim().slice(0, 200) || null, author_name, author_bio: String(fd.get("author_bio") ?? "").trim().slice(0, 600) || null,
    tags: parseTags(String(fd.get("tags") ?? "")), status: t.status };
  if (editor && fd.has("source_url")) { const su = String(fd.get("source_url") ?? "").trim(); if (su) { const c = checkSource(su); if (!c.ok) return { error: c.error }; row.source_url = c.url; row.source_name = String(fd.get("source_name") ?? "").trim().slice(0, 80) || c.host.replace(/^www\./, ""); } else { row.source_url = null; row.source_name = null; } }
  if (intent === "changes" || intent === "reject") row.review_note = note; else if (intent === "submit" || intent === "publish") row.review_note = null;
  if (intent === "submit") row.submitted_at = new Date().toISOString();
  if (intent === "publish") { row.published_by = s.id; if (!cur?.published_at) row.published_at = new Date().toISOString(); }
  const key = editor ? String(fd.get("author_key") ?? "") : "";
  if (key && key !== "keep") {
    if (key === "me") { row.author_id = s.id; }
    else { const { data: ad } = await db.from("advisors").select("slug,name,designation,photo_url,linkedin").eq("slug", key).maybeSingle(); if (!ad) return { error: "Unknown author." };
      row.author_id = null; row.author_name = ad.name; row.author_slug = ad.slug; row.author_photo_url = ad.photo_url; row.author_links = ad.linkedin ? { linkedin: ad.linkedin } : {}; if (!row.author_bio) row.author_bio = ad.designation; }
  }
  const skipProfile = (key && key !== "keep" && key !== "me") || (cur && !cur.author_id && key !== "me");
  const { data: prof } = skipProfile ? { data: null } : await db.from("author_profiles").select("slug,photo_url,bio,linkedin,x,instagram,facebook,website").eq("user_id", key === "me" ? s.id : cur?.author_id ?? s.id).maybeSingle();
  if (prof) { row.author_slug = prof.slug; row.author_photo_url = prof.photo_url; row.author_links = Object.fromEntries(["linkedin", "x", "instagram", "facebook", "website"].filter((k) => (prof as any)[k]).map((k) => [k, (prof as any)[k]])); if (!row.author_bio) row.author_bio = prof.bio; }
  let rid = id; let slug: string = cur?.slug ?? "";
  if (cur) { const { error } = await db.from("articles").update(row).eq("id", id); if (error) return { error: error.message }; }
  else {
    if (!("author_id" in row)) row.author_id = s.id; slug = articleSlug(title);
    for (let n = 0; n < 4; n++) {
      const { data, error } = await db.from("articles").insert({ ...row, slug }).select("id").single();
      if (!error) { rid = data.id; break; }
      if (/duplicate|unique/i.test(error.message)) { slug = `${articleSlug(title).slice(0, 70)}-${randomBytes(2).toString("hex")}`; continue; }
      return { error: error.message };
    }
    if (!rid) return { error: "Could not create the article. Try a different title." };
  }
  await audit(s, `article.${intent}`, "articles", rid, { status: t.status, title });
  const link = `${site()}/admin/articles/${rid}`;
  try {
    if (intent === "submit") for (const e of await editorEmails()) await sendEmail(e, `Article for review: ${title}`, `${author_name} submitted "${title}" for review.\n\nReview and publish: ${link}`);
    const ae = await authorEmail(cur?.author_id ?? s.id);
    if (ae && intent === "publish" && ae !== s.email) await sendEmail(ae, `Your article is published: ${title}`, `Your article "${title}" is now live:\n${site()}/articles/${slug}\n\nThank you for writing for ISTS Institute.`);
    if (ae && (intent === "changes" || intent === "reject") && ae !== s.email) await sendEmail(ae, `${intent === "changes" ? "Changes requested" : "Update"} on your article: ${title}`, `${note}\n\n${intent === "changes" ? `Edit and resubmit: ${link}` : "Thank you for your contribution."}`);
  } catch {}
  reval(slug);
  if (intent === "save") return { ok: true, id: rid, notice: "Saved." };
  redirect(`/admin/articles?done=${intent}`);
}

export async function deleteArticle(fd: FormData) {
  const s = await requireStaff("articles", "write"); const editor = can(s.roles, "articles", "approve"); const id = String(fd.get("id") ?? "");
  const db = supabaseAdmin(); const { data: a } = await db.from("articles").select("id,slug,author_id,status,title").eq("id", id).maybeSingle(); if (!a) redirect("/admin/articles");
  if (!canDeleteArticle(editor, a.author_id === s.id, a.status)) redirect("/admin/articles?error=delete");
  await db.from("articles").delete().eq("id", id); await audit(s, "article.delete", "articles", id, { title: a.title }); reval(a.slug); redirect("/admin/articles?done=delete");
}

export async function uploadArticleImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  const s = await requireStaff("articles", "write");
  if (!(await allow(`article-img-${s.id}`, 40, 30))) return { error: "Too many uploads. Wait a few minutes." };
  const f = fd.get("file"); if (!(f instanceof File) || !f.size) return { error: "Choose a picture." };
  if (f.size > 5 * 1024 * 1024) return { error: "Picture is larger than 5 MB." };
  const bytes = new Uint8Array(await f.arrayBuffer()); const mime = sniffImage(bytes); if (!mime) return { error: "Only JPG, PNG or WebP pictures are allowed." };
  const path = `${s.id}/${Date.now()}-${randomBytes(4).toString("hex")}.${IMAGE_TYPES[mime]}`; const db = supabaseAdmin();
  const { error } = await db.storage.from("article-images").upload(path, bytes, { contentType: mime, upsert: false, cacheControl: "31536000" });
  if (error) return { error: /bucket/i.test(error.message) ? "Image storage is not set up. Run SQL part 26." : error.message };
  await audit(s, "article.image_upload", "article-images", path);
  return { url: db.storage.from("article-images").getPublicUrl(path).data.publicUrl };
}
export async function deleteArticleImage(path: string): Promise<{ ok?: boolean; error?: string }> {
  const s = await requireStaff("articles", "write"); const editor = can(s.roles, "articles", "approve");
  if (!/^[0-9a-f-]{36}\/[\w.-]+$/.test(path)) return { error: "Invalid file." };
  if (!editor && !path.startsWith(`${s.id}/`)) return { error: "You can delete only your own pictures." };
  const { error } = await supabaseAdmin().storage.from("article-images").remove([path]); if (error) return { error: error.message };
  await audit(s, "article.image_delete", "article-images", path); return { ok: true };
}

export async function inviteWriter(_p: AMsg, fd: FormData): Promise<AMsg> {
  const s = await requireStaff("articles", "approve");
  const email = String(fd.get("email") ?? "").trim().toLowerCase(); const name = String(fd.get("name") ?? "").trim().slice(0, 100);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!(await allow(`invite-writer-${s.id}`, 20, 60))) return { error: "Too many invitations. Try later." };
  const db = supabaseAdmin(); const list = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
  let uid = list.data?.users.find((u) => (u.email ?? "").toLowerCase() === email)?.id; let invited = false;
  if (!uid) { const inv = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${site()}/auth/confirm?next=/admin/set-password`, data: { name } }); uid = inv.data?.user?.id; invited = true; if (!uid) return { error: "Could not invite that address." }; }
  if (!(ROLES as readonly string[]).includes("contributor")) return { error: "Role missing." };
  const { error } = await db.from("user_role_assignments").upsert({ user_id: uid, role: "contributor", scope: "", granted_by: s.id }, { onConflict: "user_id,role,scope" });
  if (error) return { error: /violates foreign key/i.test(error.message) ? "Run SQL part 26 first (adds the Contributor role)." : error.message };
  await audit(s, "article.writer_invited", "user", uid, { email });
  if (!invited) await sendEmail(email, "You can now write articles for ISTS Institute", `You have been added as an article contributor${name ? `, ${name}` : ""}.\n\nSign in: ${site()}/admin/login\nWrite: ${site()}/admin/articles\n\nYour article is reviewed by our editors before it is published.`);
  return { ok: true, notice: invited ? `Invitation emailed to ${email}. They set a password, then write at /admin/articles.` : `${email} already had an account and is now a contributor.` };
}

// ---------- author profile ----------
export async function saveAuthorProfile(_p: AMsg, fd: FormData): Promise<AMsg> {
  const s = await requireStaff("articles", "write"); const db = supabaseAdmin();
  const name = String(fd.get("display_name") ?? "").trim().slice(0, 120); if (!name) return { error: "Add your name." };
  const bio = String(fd.get("bio") ?? "").trim().slice(0, 600) || null; const photoRaw = String(fd.get("photo_url") ?? "").trim(); const photo = photoRaw ? safeImage(photoRaw) : null;
  if (photoRaw && !photo) return { error: "Invalid picture." };
  const links: Record<string, string> = {}; const row: Record<string, unknown> = {};
  for (const k of SOCIALS) { const v = cleanSocial(k as Social, String(fd.get(k) ?? "")); if (v === null) return { error: `The ${k} link is not valid. Use the full profile address.` }; row[k] = v || null; if (v) links[k] = v; }
  const { data: ex } = await db.from("author_profiles").select("slug").eq("user_id", s.id).maybeSingle();
  const slug = ex?.slug ?? `${articleSlug(name).slice(0, 60)}-${s.id.slice(0, 4)}`;
  const { error } = await db.from("author_profiles").upsert({ user_id: s.id, slug, display_name: name, bio, photo_url: photo, ...row }, { onConflict: "user_id" });
  if (error) return { error: /author_profiles/.test(error.message) ? "Run SQL part 26 first." : error.message };
  await db.from("articles").update({ author_slug: slug, author_photo_url: photo, author_links: links, author_bio: bio }).eq("author_id", s.id);
  await audit(s, "article.profile_saved", "author_profiles", s.id); revalidatePath("/articles"); revalidatePath(`/articles/author/${slug}`);
  return { ok: true, notice: "Profile saved. It now appears on all your articles." };
}


async function copyImage(db: ReturnType<typeof supabaseAdmin>, url: string): Promise<string | null> {
  try { const r = await fetch(url, { signal: AbortSignal.timeout(9000) }); const buf = new Uint8Array(await r.arrayBuffer()); if (buf.length > 5 * 1024 * 1024) return null; const mime = sniffImage(buf); if (!mime) return null;
    const path = `imports/${Date.now()}-${randomBytes(4).toString("hex")}.${IMAGE_TYPES[mime]}`; const up = await db.storage.from("article-images").upload(path, buf, { contentType: mime, cacheControl: "31536000" }); return up.error ? null : db.storage.from("article-images").getPublicUrl(path).data.publicUrl; } catch { return null; }
}
/** Downloads the page, converts the article to Markdown and copies its pictures into our storage. */
async function readSource(url: string) {
  const r = await fetch(url, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (compatible; ISTSInstituteBot/1.0; +https://www.iststhinktank.org)", accept: "text/html" }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`The site answered ${r.status}.`);
  if (!checkSource(r.url).ok) throw new Error("The link redirected to a site that is not enabled.");
  const html = (await r.text()).slice(0, 2_500_000); const meta = parseMeta(html); const db = supabaseAdmin();
  const inner = mainHtml(html); let md = inner ? htmlToMarkdown(inner, r.url) : ""; const ld = jsonLdBody(html); if (ld && ld.length > md.length * 1.2) md = ld;
  const imgs = [...md.matchAll(/!\[([^\]]*)\]\((https:[^)\s]+)\)/g)]; let n = 0;
  for (const m of imgs) { if (n++ >= 12) { md = md.replace(m[0], ""); continue; } const local = await copyImage(db, m[2]); md = local ? md.replace(m[0], `![${m[1] || meta.title || ""}](${local})`) : md.replace(m[0], ""); }
  md = md.replace(/\n{3,}/g, "\n\n").trim().slice(0, 80000);
  return { meta, md, partial: !md || md.length < 600 || looksPaywalled(html, md) };
}
export async function refetchBody(fd: FormData) {
  const s = await requireStaff("articles", "approve"); const id = String(fd.get("id") ?? ""); const db = supabaseAdmin();
  const { data: a } = await db.from("articles").select("id,source_url,cover_url").eq("id", id).maybeSingle(); if (!a?.source_url) redirect("/admin/articles");
  const c = checkSource(a.source_url); if (!c.ok) redirect(`/admin/articles/${id}?fetch=bad`);
  try { const r = await readSource(c.url); await db.from("articles").update({ body: r.md, ...(r.meta.description ? { excerpt: r.meta.description.slice(0, 400) } : {}) }).eq("id", id); await audit(s, "article.refetch_body", "articles", id, { chars: r.md.length }); redirect(`/admin/articles/${id}?fetch=${r.partial ? "partial" : "ok"}`); }
  catch (e) { if (e instanceof Error && /NEXT_REDIRECT/.test(e.message)) throw e; if ((e as any)?.digest?.startsWith?.("NEXT_REDIRECT")) throw e; redirect(`/admin/articles/${id}?fetch=fail`); }
}

// ---------- add an article that lives on another site (e.g. Substack) ----------
export async function importExternal(_p: AMsg, fd: FormData): Promise<AMsg> {
  const s = await requireStaff("articles", "approve");
  if (!(await allow(`article-import-${s.id}`, 15, 30))) return { error: "Too many imports. Try later." };
  const c = checkSource(String(fd.get("url") ?? "")); if (!c.ok) return { error: c.error };
  let src: Awaited<ReturnType<typeof readSource>>; try { src = await readSource(c.url); } catch (e) { return { error: `${e instanceof Error ? e.message : "Could not read that page."} Fill the article in by hand instead.` }; }
  const m = src.meta; if (!m.title) return { error: "Could not find a title on that page." };
  const db = supabaseAdmin(); const who = String(fd.get("author") ?? "me");
  let author_id: string | null = null; let name = "", bio: string | null = null, photo: string | null = null, aslug: string | null = null; const links: Record<string, string> = {};
  if (who === "me") { author_id = s.id; const { data: p } = await db.from("author_profiles").select("*").eq("user_id", s.id).maybeSingle(); name = p?.display_name ?? s.email.split("@")[0]; bio = p?.bio ?? null; photo = p?.photo_url ?? null; aslug = p?.slug ?? null; for (const k of SOCIALS) if (p?.[k]) links[k] = p[k]; }
  else if (who === "custom") { name = String(fd.get("custom_name") ?? "").trim().slice(0, 120) || m.author || ""; if (!name) return { error: "Type the author's name." }; aslug = articleSlug(name).slice(0, 60); }
  else if (who === "founder") { const t = TEAM[0]; name = t.name; bio = t.designation ?? null; photo = t.photo; aslug = t.slug; }
  else { const { data: ad } = await db.from("advisors").select("slug,name,designation,photo_url,linkedin").eq("slug", who).maybeSingle(); if (!ad) return { error: "Unknown author." }; name = ad.name; bio = String(fd.get("author_bio") ?? "").trim().slice(0, 600) || ad.designation; photo = ad.photo_url; aslug = ad.slug; if (ad.linkedin) links.linkedin = ad.linkedin; }
  const li = cleanSocial("linkedin", String(fd.get("linkedin") ?? "")); if (li === null) return { error: "The LinkedIn link is not valid." }; if (li) links.linkedin = li;
  links.substack = new URL(c.url).origin;
  // Copy the cover picture into our own storage (no hot-linking, works under our security policy).
  let cover: string | null = null;
  if (m.image && /^https:\/\//i.test(m.image)) { try { const ir = await fetch(m.image, { signal: AbortSignal.timeout(9000) }); const buf = new Uint8Array(await ir.arrayBuffer()); const mime = buf.length < 5 * 1024 * 1024 ? sniffImage(buf) : null; if (mime) { const path = `imports/${Date.now()}-${randomBytes(4).toString("hex")}.${IMAGE_TYPES[mime]}`; const up = await db.storage.from("article-images").upload(path, buf, { contentType: mime, cacheControl: "31536000" }); if (!up.error) cover = db.storage.from("article-images").getPublicUrl(path).data.publicUrl; } } catch {} }
  const title = m.title.slice(0, 200); const desc = (m.description ?? "").slice(0, 400);
  let slug = articleSlug(title); const pub = m.published && !isNaN(Date.parse(m.published)) ? new Date(m.published).toISOString() : null;
  const base = { title, excerpt: desc || null, body: src.md || desc, cover_url: cover, cover_alt: title, author_id, author_name: name, author_bio: bio, author_slug: aslug, author_photo_url: photo, author_links: links,
    tags: [], status: "draft", published_at: pub, source_url: c.url, source_name: m.site || c.host.replace(/^www\./, "") };
  let rid = "";
  for (let n = 0; n < 4; n++) { const { data, error } = await db.from("articles").insert({ ...base, slug }).select("id").single(); if (!error) { rid = data.id; break; } if (/duplicate|unique/i.test(error.message)) { slug = `${articleSlug(title).slice(0, 70)}-${randomBytes(2).toString("hex")}`; continue; } return { error: /source_url/.test(error.message) ? "Run SQL part 27 first." : error.message }; }
  if (!rid) return { error: "Could not save the article." }; await audit(s, "article.import_external", "articles", rid, { url: c.url });
  redirect(`/admin/articles/${rid}?fetch=${src.partial ? "partial" : "ok"}`);
}
