import { notFound } from "next/navigation";
import { PageHeader, Section, Badge, Notice, RefList, fmtDate, Button } from "@/components/ui";
import { getPublication, getPublications } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return (await getPublications()).map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const p = await getPublication((await params).slug); return p ? { title: p.title, description: p.abstract.slice(0, 160) } : {}; }
export default async function Pub({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublication((await params).slug); if (!p) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.abstract.slice(0, 200), datePublished: p.publishedAt || undefined, author: p.authors.map((a) => ({ "@type": "Person", name: a })), publisher: { "@type": "Organization", name: "ISTS Institute" } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHeader eyebrow={p.type.replace(/-/g, " ")} title={p.title} lead={p.subtitle}>
        <div className="mt-4 flex flex-wrap gap-2"><Badge tone="gold">Version {p.version}</Badge><Badge>{fmtDate(p.publishedAt)}</Badge></div>
      </PageHeader>
      <Section tone="white">
        <article className="prose-ists">
          {p.correction && <Notice tone="warn">Correction notice: {p.correction}</Notice>}
          <h2>Abstract</h2><p>{p.abstract}</p>
          {p.body.map((s) => <div key={s.h}><h2>{s.h}</h2>{s.p.map((x, i) => <p key={i}>{x}</p>)}</div>)}
          <h2>Authors</h2><p>{p.authors.join("; ") || "Not recorded"}</p>
          <h2>Disclosures and review status</h2><p>{p.disclosures}</p>
          <p className="text-sm text-slate">Last reviewed {fmtDate(p.lastReviewed)}. To report an error or request a right of reply, use the contact page.</p>
        </article>
        <RefList refs={p.refs} />
        <div className="mt-8 flex flex-wrap gap-3">{p.pdf && <Button href={p.pdf}>Download PDF</Button>}<Button href="/publications" variant="ghost">All publications</Button><Button href="/contact" variant="ghost">Request a correction</Button></div>
      </Section>
    </>
  );
}
