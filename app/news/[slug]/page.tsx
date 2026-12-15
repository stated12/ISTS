import { notFound } from "next/navigation";
import { PageHeader, Section, fmtDate } from "@/components/ui";
import { getNewsItem } from "@/lib/data";
export const revalidate = 120;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const n = await getNewsItem((await params).slug); return n ? { title: n.title, description: n.summary ?? undefined } : {}; }
export default async function Item({ params }: { params: Promise<{ slug: string }> }) {
  const n = await getNewsItem((await params).slug); if (!n) notFound();
  return (<><PageHeader eyebrow={n.category?.replace(/-/g, " ") ?? "News"} title={n.title} lead={n.summary ?? undefined} />
    <Section tone="white"><article className="prose-ists"><p className="text-sm text-slate">{n.author}, {fmtDate(n.publishedAt)}</p>{n.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
      {n.sources.length > 0 && <><h2>Sources</h2><ul>{n.sources.map((s) => <li key={s}><a href={s} rel="noopener noreferrer">{s}</a></li>)}</ul></>}
      <p className="text-sm text-slate">Correction channel: {n.correctionChannel}</p></article></Section></>);
}
