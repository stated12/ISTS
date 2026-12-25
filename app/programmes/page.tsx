import { PageHeader, Section, Card, Badge } from "@/components/ui";
import { COURSES, MBA_WEEKS } from "@/lib/content/courses";
import { getProgrammes } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Programmes", description: "Flagship research and capacity-building programmes of the Institute." };
export default async function Programmes() {
  const list = await getProgrammes();
  return (<><PageHeader eyebrow="Programmes" title="Programmes" lead="All programmes are proposed. Eligibility, dates and any funding are published only once confirmed." />
    <Section tone="white"><h2 className="text-2xl">Learn with us: free</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Card href="/programmes/defence-mba"><Badge tone="gold">Free · 12 weeks</Badge><h3 className="mt-2 text-xl">Defence MBA Starter Programme</h3><p className="mt-2 text-slate">{MBA_WEEKS.length} weekly modules on defence economics, strategy, procurement, industry, logistics, innovation, leadership, law, finance, business development, risk and a capstone. Weekly and programme certificates.</p></Card><Card href="/training"><Badge tone="gold">Free · {COURSES.length} courses</Badge><h3 className="mt-2 text-xl">Courses and certificates</h3><p className="mt-2 text-slate">Students, investors and general readers: India and world comparisons, assessments and a free certificate for each course.</p></Card></div><h2 className="mt-10 text-2xl">Research and dialogue programmes</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{list.map((p) => <Card key={p.slug} href={`/programmes/${p.slug}`}><Badge tone="gold">Proposed</Badge><h2 className="mt-2 text-xl">{p.name}</h2><p className="mt-2 text-slate">{p.summary}</p></Card>)}</div></Section></>);
}
