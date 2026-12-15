import { PageHeader, Section, Card } from "@/components/ui";
export const metadata = { title: "Join us" };
export default function Join() {
  const items = [["Careers and internships", "/collaborate/careers", "Express interest. No vacancies are advertised yet."], ["Fellowships", "/collaborate/fellowship", "Register interest in the Young Strategic Thinkers Fellowship."], ["Reviewer applications", "/collaborate/reviewer", "Apply to review publications, with a conflict declaration."], ["Register as a researcher", "/collaborate/researcher", "Join the researcher network."]];
  return (<><PageHeader eyebrow="Join us" title="Join the Institute" lead="Opportunities open as the Institute is constituted. Registering interest creates a tracked record, not a job offer or a fellowship." />
    <Section tone="white"><div className="grid gap-4 sm:grid-cols-2">{items.map(([t, h, d]) => <Card key={h} href={h}><h2 className="text-lg">{t}</h2><p className="mt-2 text-sm text-slate">{d}</p></Card>)}</div></Section></>);
}
