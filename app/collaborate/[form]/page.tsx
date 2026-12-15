import { notFound } from "next/navigation";
import { PageHeader, Section, Notice } from "@/components/ui";
import { ApplyForm } from "@/components/ApplyForm";
import { FORMS, FORM_LIST } from "@/lib/forms";
import { CONSENT_TEXT } from "@/lib/content/legal";
export function generateStaticParams() { return FORM_LIST.map((f) => ({ form: f.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ form: string }> }) { const f = FORMS[(await params).form]; return f ? { title: f.title, description: f.purpose } : {}; }
export default async function FormPage({ params }: { params: Promise<{ form: string }> }) {
  const f = FORMS[(await params).form]; if (!f) notFound();
  return (<><PageHeader eyebrow="Collaborate" title={f.title} lead={f.purpose} />
    <Section tone="white"><div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div>{f.warning && <div className="mb-5"><Notice tone="warn">{f.warning}</Notice></div>}<ApplyForm form={f} consent={CONSENT_TEXT} /></div>
      <aside className="space-y-4 text-sm"><div className="rounded-lg border border-line bg-ivory p-4"><h2 className="text-lg">Before you apply</h2><p className="mt-2"><strong>Eligibility:</strong> {f.eligibility}</p><p className="mt-2"><strong>Process:</strong> submitted, completeness review, review, then a decision. You receive a reference number and email updates.</p><p className="mt-2"><strong>Retention:</strong> {f.retention}</p><p className="mt-2"><strong>Questions or appeals:</strong> use the <a href="/contact">contact page</a> and quote your reference.</p></div></aside></div></Section></>);
}
