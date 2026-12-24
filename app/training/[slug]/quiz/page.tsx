import { notFound } from "next/navigation";
import { PageHeader, Section, Notice } from "@/components/ui";
import { QuizForm } from "@/components/QuizForm";
import { ALL_COURSES as COURSES } from "@/lib/content/courses";
import { pickQuestions } from "@/lib/quiz";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const b = COURSES.find((c) => c.slug === slug); return b ? { title: `Assessment: ${b.title}`, robots: { index: false } } : {}; }
export default async function Quiz({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const b = COURSES.find((c) => c.slug === slug); if (!b) notFound();
  const items = pickQuestions(b.questions.length).map((id) => ({ id, q: b.questions[id] }));
  return (<><PageHeader eyebrow="Final assessment" title={b.title} lead={`${items.length} questions drawn at random from a bank of ${b.questions.length}. Pass mark 80%.`} />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <Notice tone="info">Answer from your own understanding. Questions are scenario-based and are different on every attempt. <a href={`/training/${b.slug}`}>Back to the lessons</a></Notice>
      <div className="mt-6"><QuizForm slug={b.slug} items={items} /></div>
    </div></Section></>);
}
