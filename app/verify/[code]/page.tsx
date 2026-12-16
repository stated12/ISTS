import { PageHeader, Section, Notice } from "@/components/ui";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { CERT_PATTERN } from "@/lib/quiz";
export const dynamic = "force-dynamic";
export const metadata = { title: "Verify a certificate", robots: { index: false } };
export default async function Verify({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params; const norm = code.toUpperCase();
  let c: { learner_name: string; course_title: string; score: number; total: number; issued_at: string; revoked: boolean } | null = null;
  if (CERT_PATTERN.test(norm) && adminConfigured()) { const r = await supabaseAdmin().from("certificates").select("learner_name,course_title,score,total,issued_at,revoked").eq("code", norm).maybeSingle(); c = r.data; }
  return (<><PageHeader title="Certificate verification" /><Section tone="white"><div className="mx-auto max-w-xl">
    {c && !c.revoked ? <Notice tone="ok"><strong>Valid.</strong> {c.learner_name} completed &ldquo;{c.course_title}&rdquo; with {c.score} of {c.total} on {new Date(c.issued_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}. Issued by ISTS Institute.</Notice>
      : <Notice tone="error">No valid certificate was found for code {norm.slice(0, 20)}. Check the code and try again.</Notice>}
    <p className="mt-4 text-sm text-slate">Certificates record completion of an introductory course only. They are not degrees or accreditation.</p>
  </div></Section></>);
}
