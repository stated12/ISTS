import { PageHeader, Section, Card, Notice, Button } from "@/components/ui";
import { getPeople, getAdvisors } from "@/lib/data";
import { AdvisorCard } from "@/components/AdvisorCard";
import { BODIES, PEOPLE_CATEGORIES, ANNOUNCE } from "@/lib/content/governance";
import { TEAM } from "@/lib/content/team";
export const revalidate = 300;
export const metadata = { title: "People", description: "Governing council, advisory council, research council, fellows, visiting scholars and contributors." };
export default async function People() {
  const people = await getPeople(); const advisors = await getAdvisors();
  return (
    <>
      <PageHeader eyebrow="People" title="The people of the Institute" lead="A person is listed only with written consent and a verified designation and affiliation." />
      <Section tone="white">
        <Notice tone="warn">Appointments are being finalised. Where no one is listed, the role description is shown with the status &ldquo;{ANNOUNCE}&rdquo;. No names or titles are implied.</Notice>
        {PEOPLE_CATEGORIES.map((c) => {
          const fromDb = people.filter((p) => p.category === c && !TEAM.some((t) => t.name.toLowerCase() === p.name.toLowerCase()));
          const team = TEAM.filter((t) => t.category === c);
          const body = BODIES.find((b) => b.name === c);
          return (
            <div key={c} className="mt-10">
              <h2 className="text-2xl">{c}</h2>
              {body && <p className="mt-1 text-slate">{body.role}</p>}
              {c === "Advisory Council" && advisors.length ? (<><div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{advisors.map((a) => <AdvisorCard key={a.slug} a={a} />)}</div><p className="mt-3"><a href="/advisors">Strategic Advisors page →</a></p></>) : team.length || fromDb.length ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{team.map((t) => <Card key={t.slug}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={t.photo} alt={t.alt} width={240} height={240} loading="lazy" className="mb-4 h-48 w-48 rounded-full object-cover ring-4 ring-[#f3e9cf]" /><h3 className="text-xl">{t.name}</h3>{t.designation && <p className="text-sm font-semibold text-gold-ink">{t.designation}</p>}<p className="text-sm font-semibold text-gold-ink">{t.category}</p><p className="mt-2 text-sm">{t.bio}</p></Card>)}{fromDb.map((p) => <Card key={p.id}><h3 className="text-lg">{p.name}</h3>{p.designation && <p className="text-sm font-semibold text-gold-ink">{p.designation}</p>}{p.affiliation && <p className="text-sm text-slate">{p.affiliation}</p>}{p.bio && <p className="mt-2 text-sm">{p.bio}</p>}{p.expertise && <p className="mt-2 text-xs text-slate">Expertise: {p.expertise}</p>}</Card>)}</div>
              ) : <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-gold-ink">{ANNOUNCE}</p>}
            </div>
          );
        })}
        <div className="mt-10 flex flex-wrap gap-3"><Button href="/collaborate/researcher">Register as a researcher</Button><Button href="/join" variant="ghost">Join us</Button></div>
      </Section>
    </>
  );
}
