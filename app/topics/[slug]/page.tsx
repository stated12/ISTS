import { notFound } from "next/navigation";
import { PageHeader, Section, Card } from "@/components/ui";
import { TOPICS } from "@/lib/content/topics";
import { getDivisions, getPublications, getTechs } from "@/lib/data";
export const revalidate = 300;
export function generateStaticParams() { return TOPICS.map((t) => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const t = TOPICS.find((x) => x.slug === slug); return t ? { title: `${t.title}: topic hub`, description: t.summary } : {}; }
export default async function Topic({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = TOPICS.find((x) => x.slug === slug); if (!t) notFound();
  const [divs, pubs, techs] = await Promise.all([getDivisions(), getPublications(), getTechs()]);
  const kw = t.keywords.map((k) => k.toLowerCase());
  const rp = pubs.filter((p) => t.divisions.includes(p.division) || p.keywords.some((k) => kw.includes(k.toLowerCase())));
  const rt = techs.filter((x) => t.techs.includes(x.slug)); const rd = divs.filter((d) => t.divisions.includes(d.slug));
  return (<><PageHeader eyebrow="Topic hub" title={t.title} lead={t.summary} />
    <Section tone="white"><div className="grid gap-8 lg:grid-cols-3">
      <div><h2 className="text-xl">Divisions</h2><div className="mt-3 space-y-3">{rd.map((d) => <Card key={d.slug} href={`/research/${d.slug}`}>{d.name}</Card>)}</div></div>
      <div><h2 className="text-xl">Observatory profiles</h2><div className="mt-3 space-y-3">{rt.length ? rt.map((x) => <Card key={x.slug} href={`/observatory/${x.slug}`}>{x.title}</Card>) : <p className="text-sm text-slate">No profile yet.</p>}</div></div>
      <div><h2 className="text-xl">Publications</h2><div className="mt-3 space-y-3">{rp.length ? rp.map((p) => <Card key={p.slug} href={`/publications/${p.slug}`}>{p.title}</Card>) : <p className="text-sm text-slate">No publication yet.</p>}</div></div></div></Section></>);
}
