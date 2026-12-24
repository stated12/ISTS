import { PageHeader, Section, Card, Button } from "@/components/ui";
import { COURSES } from "@/lib/content/courses";
import { getCourses } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Training", description: "Free courses on strategic technology and security, learning from India and the world, for students, investors and general readers, with a quiz and a verifiable certificate." };
const TRACKS: { key: "Students" | "Investors" | "Everyone"; title: string; blurb: string }[] = [
  { key: "Students", title: "For students", blurb: "Foundations and skills for people starting out." },
  { key: "Investors", title: "For investors and advisers", blurb: "Risk, diligence and governance in strategic technology. Education only, not investment advice." },
  { key: "Everyone", title: "For everyone", blurb: "Plain-language knowledge on national security and technology." },
];
export default async function Training() {
  const extra = (await getCourses()).filter((c) => !COURSES.some((b) => b.slug === c.slug));
  return (<><PageHeader eyebrow="Training" title="Courses and certificates" lead="Fifty free courses that compare how India and the rest of the world approach security and technology. Study the lessons, test yourself with a demanding quiz, and pass to receive a free certificate of completion that anyone can verify." />
    <Section tone="white"><div className="mb-8 rounded-xl border border-[#b8913a]/50 bg-[#fbf6e8] p-5"><p className="text-xs font-bold uppercase tracking-widest text-gold-ink">New · Free programme</p><h2 className="mt-1 text-2xl">Defence MBA Starter Programme: 12 weeks</h2><p className="mt-1 text-sm">One module a week on defence economics, strategy, procurement, industry, logistics, innovation, leadership, law, finance, business development, risk and a capstone, with a programme certificate.</p><div className="mt-3"><Button href="/programmes/defence-mba">See the 12 weeks</Button></div></div><p className="mb-8 max-w-3xl text-sm text-slate">Courses are educational learning material and are not legal, investment, professional or technical-certification advice. Certificates record completion of a course and a quiz. They are not degrees or accreditation.</p>
      {TRACKS.map((t) => { const list = COURSES.filter((c) => c.track === t.key); return (
        <div key={t.key} id={t.key.toLowerCase()} className="mb-12 scroll-mt-24"><h2 className="text-2xl">{t.title} <span className="text-base font-normal text-slate">({list.length})</span></h2><p className="mt-1 text-sm text-slate">{t.blurb}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <Card key={c.slug} href={`/training/${c.slug}`}><h3 className="text-lg">{c.title}</h3><p className="mt-2 text-sm text-slate">{c.summary}</p><p className="mt-3 text-xs font-semibold text-gold-ink">{c.level} · about {c.minutes} min · Free certificate</p></Card>)}</div></div>); })}
      {extra.length > 0 && <div className="mb-12"><h2 className="text-2xl">More courses</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{extra.map((c) => <Card key={c.slug} href={`/training/${c.slug}`}><h3 className="text-lg">{c.title}</h3><p className="mt-2 text-sm text-slate">{c.summary}</p></Card>)}</div></div>}
      <Button href="/collaborate/course-interest" variant="ghost">Suggest a course</Button>
    </Section></>);
}
