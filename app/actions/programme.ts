"use server";
import { redirect } from "next/navigation";
import { MBA_WEEKS } from "@/lib/content/courses";
import { certCode } from "@/lib/quiz";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { allow } from "@/lib/ratelimit";
import { sendEmail } from "@/lib/email";
import { NOTICE_VERSION } from "@/lib/content/legal";

export const PROGRAMME_SLUG = "defence-mba-starter";
export const PROGRAMME_TITLE = "Defence MBA Starter Programme (12 weeks)";
export type ProgrammeState = { message?: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

// Issues the programme certificate only when the same email has passed all 12 weekly assessments.
export async function claimProgramme(_p: ProgrammeState, fd: FormData): Promise<ProgrammeState> {
  if (String(fd.get("company_url") ?? "") !== "") return { message: "Could not submit." };
  const name = String(fd.get("name") ?? "").trim().slice(0, 120); const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!name || !EMAIL.test(email)) return { message: "Enter your name and the email you used for the weekly certificates." };
  if (fd.get("consent") !== "on") return { message: "Tick the consent box to continue." };
  if (!adminConfigured()) return { message: "Certificates are not available right now." };
  if (!(await allow("programme-cert", 6, 60))) return { message: "Too many attempts. Try again later." };
  const db = supabaseAdmin(); const slugs = MBA_WEEKS.map((w) => w.slug);
  const { data, error } = await db.from("certificates").select("course_slug,revoked").eq("learner_email", email).in("course_slug", [...slugs, PROGRAMME_SLUG]);
  if (error) { console.error("programme lookup failed", error.code, error.message); return { message: "Could not check your progress. Try again shortly." }; }
  const done = new Set((data ?? []).filter((r) => !r.revoked).map((r) => r.course_slug));
  const missing = MBA_WEEKS.filter((w) => !done.has(w.slug)).map((w) => w.week);
  if (missing.length) return { message: `Weeks still to pass with this email: ${missing.join(", ")}. Pass each weekly assessment (80%) using the same email, then try again.` };
  let code = "";
  for (let tries = 0; tries < 5; tries++) {
    code = certCode();
    const { error: e } = await db.from("certificates").insert({ code, learner_name: name, learner_email: email, course_slug: PROGRAMME_SLUG, course_title: PROGRAMME_TITLE, score: slugs.length, total: slugs.length, consent_notice_version: NOTICE_VERSION });
    if (!e) break;
    if (!/duplicate|unique/i.test(e.message) || tries === 4) { console.error("programme certificate insert failed", e.code, e.message); return { message: "Could not save the certificate. Please try again." }; }
  }
  const status = await sendEmail(email, `Your ISTS Institute certificate: ${PROGRAMME_TITLE}`, `Dear ${name},\n\nCongratulations on completing all 12 weeks of the ${PROGRAMME_TITLE}.\n\nYour certificate: ${site()}/certificate/${code}\nVerification code: ${code}\n\nThis certificate records completion of an educational starter programme. It is not a degree, an MBA or an accreditation.\n\nISTS Institute`);
  if (status === "sent") return { message: "All 12 weeks passed. Your certificate link has been emailed to you." };
  if (status === "not_configured") redirect(`/certificate/${code}`);
  return { message: "All 12 weeks passed, but the email could not be sent. Submit again in a few minutes." };
}
