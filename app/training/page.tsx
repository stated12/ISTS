import { PageHeader, Section, Card, Empty, Button } from "@/components/ui";
import { getCourses } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Training", description: "Short courses and workshops on strategic technology and security policy." };
export default async function Training() {
  const courses = await getCourses();
  return (<><PageHeader eyebrow="Training" title="Courses and workshops" lead="Only courses that are actually scheduled are listed. Register interest to hear when new ones open." />
    <Section tone="white">{courses.length ? <div className="grid gap-4 sm:grid-cols-2">{courses.map((c) => <Card key={c.slug} href={`/training/${c.slug}`}><h2 className="text-lg">{c.title}</h2><p className="mt-2 text-sm text-slate">{c.summary}</p>{c.duration && <p className="mt-2 text-xs font-semibold text-gold-ink">{c.duration}</p>}</Card>)}</div>
      : <Empty title="No courses are open yet" body="Training will be announced here once content and instructors are confirmed." action={<Button href="/collaborate/course-interest">Register interest</Button>} />}
    {courses.length > 0 && <div className="mt-8"><Button href="/collaborate/course-interest" variant="ghost">Register interest in other topics</Button></div>}</Section></>);
}
