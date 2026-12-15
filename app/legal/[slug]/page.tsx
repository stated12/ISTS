import { notFound } from "next/navigation";
import { PageHeader, Section } from "@/components/ui";
import { LEGAL, NOTICE_VERSION } from "@/lib/content/legal";
export function generateStaticParams() { return LEGAL.map((l) => ({ slug: l.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const l = LEGAL.find((x) => x.slug === slug); return l ? { title: l.title, description: l.summary } : {}; }
export default async function Legal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const l = LEGAL.find((x) => x.slug === slug); if (!l) notFound();
  return (<><PageHeader eyebrow="Policy" title={l.title} lead={l.summary} /><Section tone="white"><div className="prose-ists">{l.sections.map((s) => <div key={s.h}><h2>{s.h}</h2>{s.p.map((p, i) => <p key={i}>{p}</p>)}</div>)}<p className="text-sm text-slate">Notice version {NOTICE_VERSION}.</p></div></Section></>);
}
