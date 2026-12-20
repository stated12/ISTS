"use server";
import { headers } from "next/headers";
import { FORMS, validate, MAX_FILE_BYTES, ALLOWED_FILE_TYPES } from "@/lib/forms";
import { newReference } from "@/lib/ids";
import { NOTICE_VERSION } from "@/lib/content/legal";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { sendTemplate } from "@/lib/email";
import { allow } from "@/lib/ratelimit";

export type FormState = { ok: boolean; message?: string; reference?: string; errors?: Record<string, string>; values?: Record<string, string> };

export async function submitForm(_prev: FormState, fd: FormData): Promise<FormState> {
  const slug = String(fd.get("_form") ?? "");
  const form = FORMS[slug];
  if (!form) return { ok: false, message: "Unknown form." };
  if (String(fd.get("company_url") ?? "") !== "") return { ok: true, message: "Thank you." }; // honeypot: silently drop bots
  const raw: Record<string, unknown> = {};
  fd.forEach((v, k) => { if (typeof v === "string") raw[k] = v; });
  const v = validate(form, raw);
  const src = String(raw._source ?? ""); if (/^\/[\w\-/#?=&.]{0,120}$/.test(src)) v.clean._source = src;
  if (!v.ok) return { ok: false, errors: v.errors, values: v.clean, message: "Please correct the highlighted fields." };

  if (!adminConfigured()) return { ok: false, values: v.clean, message: "Submissions are not available right now because the server is not fully configured. Nothing was saved. Please email us instead or try again later." };
  if (!(await allow(`form:${slug}`, 6, 60))) return { ok: false, values: v.clean, message: "Too many submissions from your network. Please try again in an hour." };

  // Optional PDF attachment
  const file = fd.get("attachment");
  let upload: { buf: Buffer; name: string; size: number } | null = null;
  if (form.allowFile && file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) return { ok: false, values: v.clean, errors: { attachment: "File must be 5 MB or smaller." } };
    if (!ALLOWED_FILE_TYPES.includes(file.type)) return { ok: false, values: v.clean, errors: { attachment: "Only PDF files are accepted." } };
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.subarray(0, 5).toString("latin1") !== "%PDF-") return { ok: false, values: v.clean, errors: { attachment: "That file is not a valid PDF." } };
    upload = { buf, name: file.name.replace(/[^\w.\- ]/g, "_").slice(0, 120), size: file.size };
  }

  const db = supabaseAdmin();
  const name = v.clean.full_name; const email = v.clean.email;
  const org = v.clean.organisation ?? v.clean.affiliation ?? v.clean.institution ?? v.clean.outlet ?? null;
  let reference = ""; let appId = "";
  for (let i = 0; i < 4; i++) {
    reference = newReference();
    const { data, error } = await db.from("programme_applications").insert({ reference, kind: form.kind, applicant_name: name, applicant_email: email, organisation: org, data: v.clean, status: "Submitted", consent_notice_version: NOTICE_VERSION }).select("id").single();
    if (!error && data) { appId = data.id; break; }
    if (error && !/duplicate|unique/i.test(error.message)) return { ok: false, values: v.clean, message: "We could not save your submission. Nothing was recorded. Please try again later." };
  }
  if (!appId) return { ok: false, values: v.clean, message: "We could not save your submission. Please try again." };

  if (upload) {
    const path = `${appId}/${Date.now()}-${upload.name}`;
    const up = await db.storage.from("submissions").upload(path, upload.buf, { contentType: "application/pdf", upsert: false });
    if (up.error) { await db.from("programme_applications").delete().eq("id", appId); return { ok: false, values: v.clean, message: "The attachment could not be stored, so the submission was not recorded. Please try again or submit without a file." }; }
    await db.from("application_documents").insert({ application_id: appId, path, original_name: upload.name, size_bytes: upload.size, content_type: "application/pdf" });
  }
  await db.from("application_status_history").insert({ application_id: appId, from_status: null, to_status: "Submitted", actor: "applicant", reason: "Submitted via website" });
  await db.from("consent_records").insert({ subject_email: email, purpose: form.title, notice_version: NOTICE_VERSION, reference });
  await db.from("admin_notifications").insert({ kind: "application", message: `New ${form.title}: ${reference}` });

  const status = await sendTemplate("application_received", email, { kind: form.title.toLowerCase(), reference, name }, reference);
  await db.from("programme_applications").update({ ack_email_status: status }).eq("id", appId);
  const mail = status === "sent" ? "A confirmation has been emailed to you." : "We could not email a confirmation, so please keep this reference.";
  return { ok: true, reference, message: `Thank you. Your reference is ${reference}. ${mail}` };
}

export async function registerEvent(_prev: FormState, fd: FormData): Promise<FormState> {
  if (String(fd.get("company_url") ?? "") !== "") return { ok: true, message: "Thank you." };
  const slug = String(fd.get("event") ?? ""); const name = String(fd.get("name") ?? "").trim(); const email = String(fd.get("email") ?? "").trim();
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Name is required."; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Enter a valid email address.";
  if (fd.get("consent") !== "on") errors.consent = "You must accept the privacy notice.";
  if (Object.keys(errors).length) return { ok: false, errors, message: "Please correct the highlighted fields." };
  if (!adminConfigured()) return { ok: false, message: "Registration is not available right now. Nothing was saved." };
  if (!(await allow("event-reg", 10, 60))) return { ok: false, message: "Too many attempts. Please try again later." };
  const db = supabaseAdmin();
  const { data: ev } = await db.from("events").select("id,title,starts_at,timezone,venue,online_link,capacity,status").eq("slug", slug).maybeSingle();
  if (!ev || ev.status !== "published") return { ok: false, message: "This event is not open for registration." };
  if (ev.capacity) { const { count } = await db.from("event_registrations").select("id", { count: "exact", head: true }).eq("event_id", ev.id).eq("status", "registered"); if ((count ?? 0) >= ev.capacity) return { ok: false, message: "This event is full." }; }
  const reference = newReference();
  const { error } = await db.from("event_registrations").insert({ event_id: ev.id, reference, name: name.slice(0, 120), email: email.slice(0, 200), organisation: String(fd.get("organisation") ?? "").slice(0, 160) || null, access_needs: String(fd.get("access_needs") ?? "").slice(0, 500) || null, consent_notice_version: NOTICE_VERSION });
  if (error) return { ok: false, message: /duplicate|unique/i.test(error.message) ? "This email is already registered for the event." : "We could not save your registration. Nothing was recorded." };
  await db.from("consent_records").insert({ subject_email: email, purpose: `Event registration: ${ev.title}`, notice_version: NOTICE_VERSION, reference });
  const when = new Date(ev.starts_at).toLocaleString("en-IN", { dateStyle: "full", timeStyle: "short", timeZone: ev.timezone }) + ` (${ev.timezone})`;
  const st = await sendTemplate("event_registration", email, { name, event: ev.title, when, where: ev.venue || ev.online_link || "See the event page", reference }, reference);
  return { ok: true, reference, message: `You are registered. Your reference is ${reference}. ${st === "sent" ? "A confirmation has been emailed." : "We could not email a confirmation, so please keep this reference."}` };
}
