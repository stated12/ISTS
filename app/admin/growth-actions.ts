"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import type { Msg } from "./actions";

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

// Reviewer submits their own review. Only the assigned reviewer's own row can be changed, and a conflict must be declared first.
export async function submitReview(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("applications", "read"); const appId = String(fd.get("id"));
  const conflict = String(fd.get("conflict")); const rec = String(fd.get("recommendation") ?? ""); const notes = String(fd.get("notes") ?? "").slice(0, 4000);
  const conflictNotes = String(fd.get("conflict_notes") ?? "").slice(0, 1000);
  if (!["none", "declared"].includes(conflict)) return { error: "Declare whether you have a conflict of interest." };
  if (conflict === "declared") {
    if (!conflictNotes.trim()) return { error: "Describe the conflict." };
    const { error } = await supabaseAdmin().from("application_reviews").update({ conflict_declared: true, conflict_notes: conflictNotes, status: "conflict_declared" }).eq("application_id", appId).eq("reviewer_id", s.id);
    if (error) return { error: error.message };
    await audit(s, "review.conflict_declared", "programme_applications", appId); revalidatePath(`/admin/applications/${appId}`);
    return { ok: true, notice: "Conflict recorded. The programme team will reassign this application." };
  }
  if (!["advance", "hold", "decline"].includes(rec)) return { error: "Choose a recommendation." };
  if (!notes.trim()) return { error: "Add your reasoning." };
  const { data, error } = await supabaseAdmin().from("application_reviews").update({ conflict_declared: false, recommendation: rec, notes, status: "submitted" }).eq("application_id", appId).eq("reviewer_id", s.id).select("id");
  if (error) return { error: error.message };
  if (!data?.length) return { error: "This application is not assigned to you." };
  await audit(s, "review.submitted", "programme_applications", appId, { recommendation: rec }); revalidatePath(`/admin/applications/${appId}`);
  return { ok: true, notice: "Review submitted. It is advisory; staff make the decision." };
}

export async function checkIn(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("events", "write"); const eventId = String(fd.get("event")); const ref = String(fd.get("ref") ?? "").trim().toUpperCase();
  if (!ref) return { error: "Enter the registration reference." };
  const db = supabaseAdmin();
  const { data: reg } = await db.from("event_registrations").select("id,name,status").eq("event_id", eventId).eq("reference", ref).maybeSingle();
  if (!reg) return { error: `No registration ${ref} for this event.` };
  if (reg.status !== "registered") return { error: `${reg.name} is ${reg.status}, not registered.` };
  const { data: ex } = await db.from("event_attendance").select("id,attended").eq("registration_id", reg.id).maybeSingle();
  if (ex?.attended) return { error: `${reg.name} is already checked in.` };
  const { error } = ex ? await db.from("event_attendance").update({ attended: true, marked_by: s.id }).eq("id", ex.id) : await db.from("event_attendance").insert({ registration_id: reg.id, attended: true, marked_by: s.id });
  if (error) return { error: error.message };
  await audit(s, "event.check_in", "event_registrations", reg.id);
  revalidatePath(`/admin/events/${eventId}/checkin`); return { ok: true, notice: `Checked in: ${reg.name}` };
}

export async function sendCampaign(_p: Msg, fd: FormData): Promise<Msg> {
  const s = await requireStaff("news", "write"); const subject = String(fd.get("subject") ?? "").trim().slice(0, 200); const body = String(fd.get("body") ?? "").trim().slice(0, 20000);
  if (!subject || !body) return { error: "Subject and body are required." };
  if (fd.get("confirm") !== "on") return { error: "Tick the box to confirm you want to send to all active subscribers." };
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return { error: "Email is not configured (RESEND_API_KEY and EMAIL_FROM). Nothing was sent." };
  const db = supabaseAdmin(); const { data: subs } = await db.from("subscribers").select("email,token").eq("status", "active");
  let sent = 0; let failed = 0;
  for (const u of subs ?? []) {
    const r = await sendEmail(u.email, subject, `${body}\n\n--\nUnsubscribe: ${site()}/newsletter/unsubscribe?token=${u.token}\nISTS Institute`);
    if (r === "sent") sent++; else failed++;
  }
  await db.from("newsletter_campaigns").insert({ subject, body, sent_by: s.id, recipients: sent, failed });
  await audit(s, "newsletter.sent", "newsletter_campaigns", undefined, { sent, failed });
  revalidatePath("/admin/subscribers"); return { ok: true, notice: `Sent to ${sent}. Failed: ${failed}.` };
}
