import { PageHeader, Section, Card, Notice, Button } from "@/components/ui";
import { getPeople } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Experts", description: "Subject experts who have consented to be listed, and how to request a speaker." };
export default async function Experts() {
  const people = (await getPeople()).filter((p) => p.expertise);
  return (<><PageHeader eyebrow="Experts" title="Expert directory" lead="Only people who have given written consent are listed, with verified affiliations." />
    <Section tone="white"><Notice tone="info">Listing does not imply endorsement by any government or institution. To request a speaker, use the form; we reply with options and nothing is promised until confirmed in writing.</Notice>
      <div className="mt-6"><Button href="/collaborate/speaker-request">Request a speaker</Button> <span className="ml-2"><Button href="/collaborate/researcher" variant="ghost">Join the directory</Button></span></div>
      {people.length > 0 ? <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{people.map((p) => <Card key={p.id}><h2 className="text-lg">{p.name}</h2><p className="text-sm text-slate">{[p.designation, p.affiliation].filter(Boolean).join(", ")}</p><p className="mt-2 text-sm">{p.expertise}</p></Card>)}</div>
        : <p className="mt-8 text-sm text-slate">No experts are listed yet. Entries appear here once consent and affiliation are verified.</p>}
    </Section></>);
}
