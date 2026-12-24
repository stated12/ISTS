"use server";
import { redirect } from "next/navigation";
import { ALL_COURSES as COURSES } from "@/lib/content/courses";
import { ANSWERS } from "@/lib/content/course-answers";
import { gradeQuiz, certCode, validIds } from "@/lib/quiz";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { allow } from "@/lib/ratelimit";
import { sendEmail } from "@/lib/email";
import { NOTICE_VERSION } from "@/lib/content/legal";

export type QuizState = { message?: string; score?: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

export async function submitQuiz(_p: QuizState, fd: FormData): Promise<QuizState> {
  if (String(fd.get("company_url") ?? "") !== "") return { message: "Could not submit." };
  const slug = String(fd.get("slug") ?? ""); const course = COURSES.find((c) => c.slug === slug); const key = ANSWERS[slug];
  if (!course || !key) return { message: "Unknown course." };
  const ids = validIds(String(fd.get("ids") ?? ""), key.length);
  if (!ids) return { message: "This attempt has expired. Reload the assessment page to get a new set of questions." };
  const answers = ids.map((id) => { const v = fd.get(`a${id}`); return v === null || v === "" ? undefined : Number(v); });
  if (answers.some((a) => a === undefined)) return { message: "Answer every question before submitting." };
  const g = gradeQuiz(answers, ids.map((id) => key[id])); const score = `${g.correct} of ${g.total}`;
  if (!g.passed) return { message: `You scored ${score}. You need at least 80% to pass. Review the lessons and try again. A new attempt gives a different set of questions.`, score };
  const name = String(fd.get("name") ?? "").trim().slice(0, 120); const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!name || !EMAIL.test(email)) return { message: `You scored ${score} and passed. Enter your name and a valid email to receive your certificate.`, score };
  if (fd.get("consent") !== "on") return { message: `You scored ${score} and passed. Tick the consent box to receive your certificate.`, score };
  if (!adminConfigured()) return { message: "Certificates are not available right now. Nothing was saved.", score };
  if (!(await allow("quiz-cert", 10, 60))) return { message: "Too many attempts. Try again later.", score };
  const db = supabaseAdmin(); let code = "";
  for (let tries = 0; tries < 5; tries++) {
    code = certCode();
    const { error } = await db.from("certificates").insert({ code, learner_name: name, learner_email: email, course_slug: slug, course_title: course.title, score: g.correct, total: g.total, consent_notice_version: NOTICE_VERSION });
    if (!error) break;
    if (!/duplicate|unique/i.test(error.message) || tries === 4) { console.error("certificate insert failed", error.code, error.message); return { message: "You passed, but the certificate could not be saved. Please try again in a moment.", score }; }
  }
  await sendEmail(email, `Your ISTS Institute certificate: ${course.title}`, `Dear ${name},\n\nCongratulations on completing "${course.title}" (score ${score}).\n\nYour certificate: ${site()}/certificate/${code}\nVerification code: ${code}\n\nThis certificate records completion of an introductory course. It is not a degree or an accreditation.\n\nISTS Institute`);
  redirect(`/certificate/${code}`);
}
