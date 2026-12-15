import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Section, Card, RefList, Notice, Badge } from "@/components/ui";
import { getDivision, getDivisions, getProgrammes, getPublications } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return (await getDivisions()).map((d) => ({ slug: d.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const d = await getDivision((await params).slug); return d ? { title: d.name, description: d.summary } : {}; }

export default async function Division({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getDivision((await params).slug);
  if (!d) notFound();
  const [progs, pubs] = await Promise.all([getProgrammes(), getPublications()]);
  const mine = pubs.filter((p) => p.division === d.slug);
  return (
    <>
      <PageHeader eyebrow="Research division" title={d.name} lead={d.summary} />
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="prose-ists">
            <h2>About this division</h2><p>{d.description}</p>
            <h2>Research questions</h2><ul>{d.questions.map((q) => <li key={q}>{q}</li>)}</ul>
            <h2>Standard outputs</h2><p>{d.outputs}</p>
            <Notice>Research agendas and gap lists are being drafted. They will be published here once reviewed. No project in this division is represented as under way until it is listed on the projects page.</Notice>
            <RefList refs={d.reading} title="Starter reading" />
          </div>
          <aside className="space-y-6">
            <div><h2 className="text-xl">Related programmes</h2><div className="mt-3 space-y-3">{d.programmes.map((s) => { const p = progs.find((x) => x.slug === s); return p ? <Card key={s} href={`/programmes/${s}`}><p className="font-semibold text-navy">{p.name}</p></Card> : null; })}</div></div>
            <div><h2 className="text-xl">Explainers</h2><div className="mt-3 space-y-3">{mine.length ? mine.map((p) => <Card key={p.slug} href={`/publications/${p.slug}`}><Badge>Explainer</Badge><p className="mt-1 font-semibold text-navy">{p.title}</p></Card>) : <p className="text-sm text-slate">No explainers yet.</p>}</div></div>
            <p className="text-sm"><Link href="/collaborate/researcher">Register as a researcher</Link></p>
          </aside>
        </div>
      </Section>
    </>
  );
}
