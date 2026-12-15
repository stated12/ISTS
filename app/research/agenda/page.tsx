import { PageHeader, Section, Card, Notice } from "@/components/ui";
import { getDivisions } from "@/lib/data";
export const metadata = { title: "Research agenda" };
export default async function Agenda() {
  const divs = await getDivisions();
  return (<><PageHeader eyebrow="Research" title="Research agenda" lead="The questions each division intends to address. This is a proposed agenda and will be revised after expert review." />
    <Section tone="white"><Notice tone="warn">Proposed agenda. It is not a commitment to deliver any specific output on a stated date.</Notice>
      <div className="mt-6 space-y-6">{divs.map((d) => <Card key={d.slug}><h2 className="text-xl"><a href={`/research/${d.slug}`}>{d.name}</a></h2><ul className="mt-3 list-disc space-y-1 pl-5 text-slate">{d.questions.map((q) => <li key={q}>{q}</li>)}</ul></Card>)}</div></Section></>);
}
