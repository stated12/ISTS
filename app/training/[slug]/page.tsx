import { notFound } from "next/navigation";
import { QUIZ_SIZE } from "@/lib/quiz";
import { PageHeader, Section, Button, Notice } from "@/components/ui";
import { renderMarkdown } from "@/lib/markdown";
import { ALL_COURSES as COURSES } from "@/lib/content/courses";
import { getCourse } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return COURSES.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const b = COURSES.find((c) => c.slug === slug); if (b) return { title: b.title, description: b.summary }; const c = await getCourse(slug); return c ? { title: c.title, description: c.summary } : {}; }
export default async function Course({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const b = COURSES.find((c) => c.slug === slug);
  if (b) return (<><PageHeader eyebrow={`Training · ${b.audience}`} title={b.title} lead={b.summary} />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <p className="text-sm font-semibold text-gold-ink">{b.level} · about {b.minutes} min reading and quiz{b.exercises.length ? " · plus optional practice tasks" : ""} · Free certificate</p>
      {b.global && <p className="mt-1 text-sm text-slate">Learn from the world: this course compares approaches in India and other countries.</p>}
      {b.outcomes.length > 0 && <div className="mt-6 rounded-lg border border-line bg-ivory p-4"><h2 className="text-lg">What you will be able to do</h2><ul className="mt-2 list-disc space-y-1 pl-5">{b.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></div>}
      <h2 className="mt-8 text-2xl">Lessons</h2>
      <ol className="mt-4 space-y-8">{b.lessons.map((l, i) => <li key={i}><h3 className="text-xl">{i + 1}. {l.title}</h3><div className="prose-ists article-body mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(l.body) }} /></li>)}</ol>
      {b.global && <section className="mt-10 rounded-xl border border-[#b8913a]/50 bg-[#fbf6e8] p-5"><p className="text-xs font-bold uppercase tracking-widest text-gold-ink">The world view</p><h2 className="mt-1 text-2xl">{b.global.title}</h2><div className="prose-ists article-body mt-3" dangerouslySetInnerHTML={{ __html: renderMarkdown(b.global.body) }} /></section>}
      {b.exercises.length > 0 && <section className="mt-10"><h2 className="text-2xl">Practice tasks (optional)</h2><ol className="mt-3 list-decimal space-y-3 pl-5">{b.exercises.map((e) => <li key={e}>{e}</li>)}</ol></section>}
      {b.further.length > 0 && <section className="mt-8"><h2 className="text-xl">Go further</h2><p className="text-sm text-slate">Search for these topics and institutions in reliable sources:</p><ul className="mt-2 list-disc space-y-1 pl-5">{b.further.map((e) => <li key={e}>{e}</li>)}</ul></section>}
      <hr className="my-10 border-line" />
      <section className="rounded-xl border border-navy/30 bg-ivory p-5">
        <h2 className="text-2xl">Final assessment</h2>
        <p className="mt-2 text-sm">When you have studied all the lessons, take the assessment on its own page. Each attempt draws {Math.min(QUIZ_SIZE, b.questions.length)} questions at random from a bank of {b.questions.length}, so you cannot memorise or copy a previous attempt. Score at least 80% for a free certificate. You can retry.</p>
        <div className="mt-4"><Button href={`/training/${b.slug}/quiz`}>Start the assessment</Button></div>
      </section>
      <div className="mt-8"><Notice tone="info">Educational material only. Not legal, investment or professional advice. Certificates are not degrees or accreditation. <a href="/training">All courses</a></Notice></div>
    </div></Section></>);
  const c = await getCourse(slug); if (!c) notFound();
  return (<><PageHeader eyebrow="Training" title={c.title} lead={c.summary} />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <dl className="grid gap-3 sm:grid-cols-2 text-sm">{[["Audience", c.audience], ["Duration", c.duration], ["Format", c.format], ["Fees", c.priceNote]].filter(([, v]) => v).map(([k, v]) => <div key={k as string}><dt className="font-semibold text-gold-ink">{k}</dt><dd>{v}</dd></div>)}</dl>
      {c.description && <p className="mt-6 whitespace-pre-line">{c.description}</p>}
      {c.modules.length > 0 && <><h2 className="mt-8 text-2xl">Modules</h2><ol className="mt-3 space-y-3">{c.modules.map((m, i) => <li key={i}><strong>{m.title}</strong>{m.body && <p className="text-sm text-slate">{m.body}</p>}</li>)}</ol></>}
      <div className="mt-8"><Button href="/collaborate/course-interest">Register interest</Button></div>
    </div></Section></>);
}
