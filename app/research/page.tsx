import { PageHeader, Section, Card, Button } from "@/components/ui";
import { getDivisions } from "@/lib/data";
import { DivisionIcon } from "@/components/Icons";
export const revalidate = 300;
export const metadata = { title: "Research divisions", description: "Seven research divisions covering defence technology, internal security, cyber, AI, emerging technology, disaster resilience and strategic policy." };
export default async function Research() {
  const divs = await getDivisions();
  return (
    <>
      <PageHeader eyebrow="Research" title="Seven research divisions" lead="Public-domain, policy-oriented research. Each division maintains an annual agenda, explainers, expert commentary, policy questions, a curated source list and a list of research gaps." />
      <Section tone="white">
        <div className="grid gap-4 sm:grid-cols-2">{divs.map((d) => <Card key={d.slug} href={`/research/${d.slug}`}><span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-gold"><DivisionIcon slug={d.slug} /></span><h2 className="text-xl">{d.name}</h2><p className="mt-2 text-slate">{d.summary}</p></Card>)}</div>
        <div className="mt-8 flex flex-wrap gap-3"><Button href="/research/agenda">Research agenda</Button><Button href="/research/projects" variant="ghost">Projects</Button><Button href="/research/methods" variant="ghost">Research methods</Button></div>
      </Section>
    </>
  );
}
