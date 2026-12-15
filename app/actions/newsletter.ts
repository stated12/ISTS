"use server";
import { randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { allow } from "@/lib/ratelimit";
import { sendEmail } from "@/lib/email";
import { NOTICE_VERSION } from "@/lib/content/legal";

export type NlState = { ok?: boolean; message?: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

export async function subscribe(_p: NlState, fd: FormData): Promise<NlState> {
  if (String(fd.get("company_url") ?? "") !== "") return { ok: true, message: "Check your email to confirm." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase(); const name = String(fd.get("name") ?? "").trim().slice(0, 120) || null;
  if (!EMAIL.test(email)) return { message: "Enter a valid email address." };
  if (fd.get("consent") !== "on") return { message: "Please tick the consent box." };
  if (!adminConfigured()) return { message: "Subscriptions are not available right now. Nothing was saved." };
  if (!(await allow("newsletter", 5, 60))) return { message: "Too many attempts. Try again later." };
  const db = supabaseAdmin();
  const { data: ex } = await db.from("subscribers").select("id,status,token").eq("email", email).maybeSingle();
  if (ex?.status === "active") return { ok: true, message: "You are already subscribed." };
  const token = ex?.token ?? randomBytes(24).toString("hex");
  if (ex) await db.from("subscribers").update({ status: "pending", name, consent_notice_version: NOTICE_VERSION, unsubscribed_at: null }).eq("id", ex.id);
  else { const { error } = await db.from("subscribers").insert({ email, name, token, status: "pending", consent_notice_version: NOTICE_VERSION }); if (error) return { message: "Could not save your subscription. Please try again." }; }
  await db.from("consent_records").insert({ subject_email: email, purpose: "Newsletter", notice_version: NOTICE_VERSION, reference: null });
  const s = await sendEmail(email, "Confirm your ISTS Institute newsletter subscription", `Please confirm your subscription by opening this link:\n\n${site()}/newsletter/confirm?token=${token}\n\nIf you did not ask for this, ignore this email and nothing will be sent.\n\nISTS Institute`);
  if (s !== "sent") return { message: "We saved your request but could not send the confirmation email. Please try again later." };
  return { ok: true, message: "Almost done. We emailed you a link; open it to confirm." };
}
