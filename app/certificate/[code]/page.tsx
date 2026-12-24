import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { CERT_PATTERN } from "@/lib/quiz";
import { PrintButton } from "@/components/PrintButton";
export const dynamic = "force-dynamic";
export const metadata = { title: "Certificate of Completion", robots: { index: false, follow: false } };
const SIGNATORIES = [
  { name: "Avdhesh Kumbhar", role: "Founder, ISTS Institute" },
  { name: "Lt Gen Shokin Chauhan, PVSM, AVSM, YSM, SM, VSM, PhD", role: "Advisory Council, ISTS Institute" },
];
export default async function Certificate({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params; if (!CERT_PATTERN.test(code) || !adminConfigured()) notFound();
  const { data: c } = await supabaseAdmin().from("certificates").select("code,learner_name,course_title,course_slug,score,total,issued_at,revoked").eq("code", code).maybeSingle();
  if (!c || c.revoked) notFound();
  const sign = process.env.CERT_SECOND_SIGNATORY === "off" ? SIGNATORIES.slice(0, 1) : SIGNATORIES;
  const date = new Date(c.issued_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="mx-auto max-w-4xl px-3 py-6">
      <style>{`@media print { header, footer, .no-print { display: none !important; } body { background: #fff; } @page { size: A4 landscape; margin: 8mm; } .cert { box-shadow: none !important; } }`}</style>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3"><PrintButton /><span className="text-sm text-slate">Verification code: <strong>{c.code}</strong></span></div>
      <section className="cert rounded-sm border-[10px] border-double border-gold bg-white p-6 text-center shadow-lg sm:p-12" aria-label="Certificate of completion">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-shield.png" alt="ISTS Institute" width={90} className="mx-auto h-auto" />
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold-ink">India Strategic Technology &amp; Security Institute</p>
        <h1 className="mt-4 text-3xl text-navy sm:text-5xl">Certificate of Completion</h1>
        <div className="tricolour mx-auto mt-4 h-1 w-40" />
        <p className="mt-6 text-sm text-slate">This certifies that</p>
        <p className="mt-2 break-words text-3xl font-semibold text-navy sm:text-4xl">{c.learner_name}</p>
        <p className="mt-4 text-sm text-slate">{c.course_slug === "defence-mba-starter" ? "has completed all twelve weeks of the" : "has completed the course"}</p>
        <p className="mt-2 text-xl font-semibold text-navy sm:text-2xl">{c.course_title}</p>
        <p className="mt-3 text-sm">{c.course_slug === "defence-mba-starter" ? `and passed all ${c.total} weekly assessments.` : `and passed the final assessment with a score of ${c.score} of ${c.total}.`}</p>
        <p className="mt-2 text-sm text-slate">Issued on {date}</p>
        <div className="mt-10 grid gap-8 sm:grid-cols-2">{sign.map((s) => (
          <div key={s.name}><div className="mx-auto h-px w-56 bg-navy" /><p className="mt-2 font-semibold text-navy">{s.name}</p><p className="text-xs text-slate">{s.role}</p></div>))}</div>
        <p className="mt-8 text-[11px] leading-relaxed text-slate">This certificate records completion of an educational ISTS Institute course or programme. It is not an academic degree, a professional qualification, or a government or regulatory accreditation. Verify at /verify/{c.code}</p>
      </section>
    </div>
  );
}
