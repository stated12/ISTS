import { notFound } from "next/navigation";
import { PageHeader, Section, Notice, Button } from "@/components/ui";
import { getProgramme, getProgrammes } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return (await getProgrammes()).map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const p = await getProgramme((await params).slug); return p ? { title: p.name, description: p.summary } : {}; }
export default async function Programme({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProgramme((await params).slug); if (!p) notFound();
  return (<><PageHeader eyebrow="Programme" title={p.name} lead={p.summary} />
    <Section tone="white"><Notice tone="warn">{p.status}</Notice>
      <div className="prose-ists mt-6"><h2>About</h2><p>{p.description}</p>{p.details.map((d) => <div key={d.h}><h2>{d.h}</h2><ul>{d.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
      <div className="mt-8 flex flex-wrap gap-3"><Button href={p.cta.href}>{p.cta.label}</Button><Button href="/programmes" variant="ghost">All programmes</Button></div></Section></>);
}
