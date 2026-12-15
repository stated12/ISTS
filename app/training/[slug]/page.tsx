import { notFound } from "next/navigation";
import { PageHeader, Section, Button } from "@/components/ui";
import { getCourse } from "@/lib/data";
export const revalidate = 300;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const c = await getCourse(slug); return c ? { title: c.title, description: c.summary } : {}; }
export default async function Course({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const c = await getCourse(slug); if (!c) notFound();
  return (<><PageHeader eyebrow="Training" title={c.title} lead={c.summary} />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <dl className="grid gap-3 sm:grid-cols-2 text-sm">{[["Audience", c.audience], ["Duration", c.duration], ["Format", c.format], ["Fees", c.priceNote]].filter(([, v]) => v).map(([k, v]) => <div key={k as string}><dt className="font-semibold text-gold-ink">{k}</dt><dd>{v}</dd></div>)}</dl>
      {c.description && <p className="mt-6 whitespace-pre-line">{c.description}</p>}
      {c.modules.length > 0 && <><h2 className="mt-8 text-2xl">Modules</h2><ol className="mt-3 space-y-3">{c.modules.map((m, i) => <li key={i}><strong>{m.title}</strong>{m.body && <p className="text-sm text-slate">{m.body}</p>}</li>)}</ol></>}
      <div className="mt-8"><Button href="/collaborate/course-interest">Register interest</Button></div>
    </div></Section></>);
}
