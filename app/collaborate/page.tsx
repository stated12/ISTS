import { PageHeader, Section, Card, Notice } from "@/components/ui";
import { FORM_LIST } from "@/lib/forms";
export const metadata = { title: "Collaborate", description: "Ways to work with the Institute: universities, startups, industry, researchers, international partners and funders." };
export default function Collaborate() {
  return (<><PageHeader eyebrow="Collaborate" title="Work with the Institute" lead="Every route below is a real form. Each gets a unique reference, an acknowledgement email and a tracked status." />
    <Section tone="white"><Notice tone="warn">Do not send classified, export-controlled, personal, proprietary or confidential material. For sensitive questions use the <a href="/contact">contact page</a> and describe the question in general terms.</Notice>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{FORM_LIST.filter((f) => f.slug !== "contact").map((f) => <Card key={f.slug} href={`/collaborate/${f.slug}`}><h2 className="text-lg">{f.title}</h2><p className="mt-2 text-sm text-slate">{f.purpose}</p></Card>)}</div></Section></>);
}
