import { notFound } from "next/navigation";
import { PageHeader, Section, Badge, Notice, RefList, fmtDate, Button } from "@/components/ui";
import { getTech, getTechs } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return (await getTechs()).map((t) => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const t = await getTech((await params).slug); return t ? { title: t.title, description: t.summary } : {}; }
export default async function Tech({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTech((await params).slug); if (!t) notFound();
  const rows: [string, string][] = [["Civilian use cases", t.civilian], ["Security and resilience relevance (high level)", t.relevance], ["Indian ecosystem context", t.indiaContext], ["Policy and safety considerations", t.policy], ["Known limitations", t.limitations]];
  return (
    <>
      <PageHeader eyebrow="Technology Observatory" title={t.title} lead={t.summary}><div className="mt-4 flex flex-wrap gap-2"><Badge tone="navy">{t.category}</Badge><Badge tone="gold">Maturity: {t.maturity}</Badge></div></PageHeader>
      <Section tone="white">
        <Notice tone="warn">{t.disclaimer}</Notice>
        <div className="prose-ists mt-6">
          {rows.filter(([, v]) => v).map(([h, v]) => <div key={h}><h2>{h}</h2><p>{v}</p></div>)}
          <h2>Research questions</h2><ul>{t.questions.map((q) => <li key={q}>{q}</li>)}</ul>
          <h2>Editorial record</h2>
          <ul><li>Author: {t.author}</li><li>Reviewer: {t.reviewer}</li><li>Last reviewed: {fmtDate(t.lastReviewed) || t.lastReviewed}</li><li>Status: Published (introductory)</li><li>Correction history: {t.corrections.length ? t.corrections.join("; ") : "None recorded"}</li></ul>
        </div>
        <RefList refs={t.refs} />
        <div className="mt-8 flex flex-wrap gap-3"><Button href="/observatory" variant="ghost">All profiles</Button><Button href="/contact">Report an error or request a correction</Button></div>
      </Section>
    </>
  );
}
