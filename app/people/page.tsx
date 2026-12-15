import { PageHeader, Section, Card, Notice, Button } from "@/components/ui";
import { getPeople } from "@/lib/data";
import { BODIES, PEOPLE_CATEGORIES, ANNOUNCE } from "@/lib/content/governance";
export const revalidate = 300;
export const metadata = { title: "People", description: "Governing council, advisory council, research council, fellows, visiting scholars and contributors." };
export default async function People() {
  const people = await getPeople();
  return (
    <>
      <PageHeader eyebrow="People" title="The people of the Institute" lead="A person is listed only with written consent and a verified designation and affiliation." />
      <Section tone="white">
        <Notice tone="warn">Appointments are being finalised. Where no one is listed, the role description is shown with the status &ldquo;{ANNOUNCE}&rdquo;. No names or titles are implied.</Notice>
        {PEOPLE_CATEGORIES.map((c) => {
          const here = people.filter((p) => p.category === c);
          const body = BODIES.find((b) => b.name === c);
          return (
            <div key={c} className="mt-10">
              <h2 className="text-2xl">{c}</h2>
              {body && <p className="mt-1 text-slate">{body.role}</p>}
              {here.length ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{here.map((p) => <Card key={p.id}><h3 className="text-lg">{p.name}</h3>{p.designation && <p className="text-sm font-semibold text-gold-ink">{p.designation}</p>}{p.affiliation && <p className="text-sm text-slate">{p.affiliation}</p>}{p.bio && <p className="mt-2 text-sm">{p.bio}</p>}{p.expertise && <p className="mt-2 text-xs text-slate">Expertise: {p.expertise}</p>}</Card>)}</div>
              ) : <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-gold-ink">{ANNOUNCE}</p>}
            </div>
          );
        })}
        <div className="mt-10 flex flex-wrap gap-3"><Button href="/collaborate/researcher">Register as a researcher</Button><Button href="/join" variant="ghost">Join us</Button></div>
      </Section>
    </>
  );
}
