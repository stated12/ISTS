import { PageHeader, Section, Card, Badge } from "@/components/ui";
import { getProgrammes } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Programmes", description: "Flagship research and capacity-building programmes of the Institute." };
export default async function Programmes() {
  const list = await getProgrammes();
  return (<><PageHeader eyebrow="Programmes" title="Programmes" lead="All programmes are proposed. Eligibility, dates and any funding are published only once confirmed." />
    <Section tone="white"><div className="grid gap-4 sm:grid-cols-2">{list.map((p) => <Card key={p.slug} href={`/programmes/${p.slug}`}><Badge tone="gold">Proposed</Badge><h2 className="mt-2 text-xl">{p.name}</h2><p className="mt-2 text-slate">{p.summary}</p></Card>)}</div></Section></>);
}
