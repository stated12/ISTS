import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader, Section, Button, Notice } from "@/components/ui";
import { WATCHLIST, INVESTOR_DISCLAIMER } from "@/lib/content/investors";
import { COURSES } from "@/lib/content/courses";
export async function generateStaticParams() { return WATCHLIST.map((w) => ({ slug: w.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const w = WATCHLIST.find((x) => x.slug === slug); return w ? { title: `${w.title}: investor lens`, description: w.summary } : {}; }
const List = ({ items }: { items: string[] }) => <ul className="mt-2 list-disc space-y-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export default async function Theme({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const w = WATCHLIST.find((x) => x.slug === slug); if (!w) notFound();
  const course = COURSES.find((c) => c.slug === w.course);
  return (<><PageHeader eyebrow={`Watchlist · ${w.category}`} title={w.title} lead={w.summary} />
    <Section tone="white"><div className="mx-auto max-w-3xl space-y-8">
      <div><h2 className="text-2xl">Investor lens</h2><p className="mt-2">{w.lens}</p></div>
      <div><h2 className="text-2xl">Readiness</h2><p className="mt-2">{w.readiness}</p></div>
      <div><h2 className="text-2xl">Market signals</h2><List items={w.signals} /></div>
      <div><h2 className="text-2xl">Risks</h2><List items={w.risks} /></div>
      <div><h2 className="text-2xl">Governance and limits</h2><p className="mt-2">{w.governance}</p></div>
      <div><h2 className="text-2xl">Diligence questions</h2><List items={w.diligence} /></div>
      {course && <div><h2 className="text-2xl">Learn more</h2><p className="mt-2">Free course: <Link href={`/training/${course.slug}`}>{course.title}</Link></p></div>}
      <div className="flex flex-wrap gap-3"><Button href={`/collaborate/investor-briefing?interest=advice&from=/investors/watchlist/${w.slug}`}>Request a briefing</Button><Button href={`/collaborate/technology-submission?role=company&from=/investors/watchlist/${w.slug}`} variant="ghost">Submit a technology</Button><Button href="/investors/watchlist" variant="ghost">All themes</Button></div>
      <Notice tone="warn">{INVESTOR_DISCLAIMER} Content is policy and market level and is not a technical or procurement recommendation.</Notice>
    </div></Section></>);
}
