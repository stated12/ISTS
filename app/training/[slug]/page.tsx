import { notFound } from "next/navigation";
import { PageHeader, Section, Button, Notice } from "@/components/ui";
import { QuizForm } from "@/components/QuizForm";
import { COURSES } from "@/lib/content/courses";
import { getCourse } from "@/lib/data";
export const revalidate = 300;
export async function generateStaticParams() { return COURSES.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const b = COURSES.find((c) => c.slug === slug); if (b) return { title: b.title, description: b.summary }; const c = await getCourse(slug); return c ? { title: c.title, description: c.summary } : {}; }
export default async function Course({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const b = COURSES.find((c) => c.slug === slug);
  if (b) return (<><PageHeader eyebrow={`Training · ${b.audience}`} title={b.title} lead={b.summary} />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <p className="text-sm font-semibold text-gold-ink">{b.level} · about {b.hours} hr · Free</p>
      <h2 className="mt-6 text-2xl">Lessons</h2>
      <ol className="mt-4 space-y-6">{b.lessons.map((l, i) => <li key={i}><h3 className="text-lg">{i + 1}. {l.title}</h3><p className="mt-2">{l.body}</p></li>)}</ol>
      <hr className="my-10 border-line" />
      <h2 className="text-2xl">Quiz</h2>
      <p className="mt-1 text-sm text-slate">{b.questions.length} questions. Score at least 75% to receive a certificate of completion. You can retry.</p>
      <div className="mt-4"><QuizForm slug={b.slug} questions={b.questions} /></div>
      <div className="mt-8"><Notice tone="info">Introductory material only. Not legal, investment or professional advice. Certificates are not degrees or accreditation. <a href="/training">All courses</a></Notice></div>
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
