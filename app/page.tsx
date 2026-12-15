import Link from "next/link";
import { Button, Card, Container, Section, Badge, fmtDate } from "@/components/ui";
import { HOME_INTRO, HOME_PANELS, SITE } from "@/lib/content/site";
import { getDivisions, getPublications, getTechs, getProgramme } from "@/lib/data";
import { TOPICS } from "@/lib/content/topics";

export const revalidate = 300;
export const metadata = { title: { absolute: "ISTS Institute: Strategic Foresight • Security Innovation • Responsible Technology" }, description: "Independent research and collaboration at the intersection of future defence technologies, internal security, emerging technology and national resilience." };

export default async function Home() {
  const [divs, pubs, techs, prog] = await Promise.all([getDivisions(), getPublications(), getTechs(), getProgramme("dual-use-technology-translation-initiative")]);
  const flagship = await getProgramme("india-future-security-review");
  return (
    <>
      <section className="bg-navy text-ivory">
        <Container className="py-16 sm:py-24">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-gold">{SITE.descriptor}</p>
          <h1 className="max-w-4xl text-4xl text-ivory sm:text-6xl">Securing Tomorrow Through Strategic Thinking and Responsible Innovation.</h1>
          <p className="mt-6 max-w-3xl text-lg text-ivory/85 sm:text-xl">Independent research and collaboration at the intersection of future defence technologies, internal security, emerging technology and national resilience.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/research" variant="light">Explore Research</Button>
            <Link href="/observatory" className="inline-flex min-h-11 items-center rounded-md border border-ivory/60 px-5 text-sm font-semibold text-ivory no-underline hover:bg-white/10">Explore the Technology Observatory</Link>
            <Link href="/collaborate" className="inline-flex min-h-11 items-center rounded-md border border-ivory/60 px-5 text-sm font-semibold text-ivory no-underline hover:bg-white/10">Collaborate with the Institute</Link>
          </div>
        </Container>
      </section>
      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4 text-lg text-slate">{HOME_INTRO.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="grid gap-4 sm:grid-cols-2">{HOME_PANELS.map((p) => <Card key={p.title} href={p.href}><h2 className="text-lg">{p.title}</h2><p className="mt-2 text-sm text-slate">{p.body}</p></Card>)}</div>
        </div>
      </Section>
      <Section>
        <h2 className="text-3xl">Seven research divisions</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {divs.map((d) => <Card key={d.slug} href={`/research/${d.slug}`}><h3 className="text-lg">{d.name}</h3><p className="mt-2 text-sm text-slate">{d.summary}</p></Card>)}
        </div>
      </Section>
      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-2">
          {prog && <div><Badge tone="gold">Featured programme</Badge><h2 className="mt-3 text-2xl">{prog.name}</h2><p className="mt-3 text-slate">{prog.description}</p><div className="mt-5"><Button href={`/programmes/${prog.slug}`}>About the programme</Button></div></div>}
          {flagship && <div><Badge tone="gold">Featured publication (proposed)</Badge><h2 className="mt-3 text-2xl">India Future Security Review</h2><p className="mt-1 font-semibold text-navy">Inaugural proposed edition: India&apos;s Security Technology Landscape 2035</p><p className="mt-3 text-slate">The report will map major technology trends, institutional capabilities, policy questions, research gaps and responsible innovation priorities. It will rely on public sources, expert review and transparent methodology.</p><div className="mt-5"><Button href={`/programmes/${flagship.slug}`} variant="ghost">Read the plan</Button></div></div>}
        </div>
      </Section>
      <Section>
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Latest explainers</h2><Link href="/publications">All publications</Link></div>
        <p className="mt-2 text-sm text-slate">Introductory explainers drafted with AI assistance, pending independent peer review.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pubs.slice(0, 6).map((p) => <Card key={p.slug} href={`/publications/${p.slug}`}><Badge>Public explainer</Badge><h3 className="mt-2 text-lg">{p.title}</h3><p className="mt-2 line-clamp-3 text-sm text-slate">{p.abstract}</p><p className="mt-3 text-xs text-slate">{fmtDate(p.publishedAt)}</p></Card>)}
        </div>
      </Section>
      <Section tone="white">
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Technology Observatory</h2><Link href="/observatory">All {techs.length} profiles</Link></div>
        <div className="mt-6 flex flex-wrap gap-2">{techs.map((t) => <Link key={t.slug} href={`/observatory/${t.slug}`} className="rounded-full border border-line bg-ivory px-4 py-2 text-sm no-underline hover:border-navy-2">{t.title}</Link>)}</div>
        <h3 className="mt-10 text-xl">Topic hubs</h3>
        <div className="mt-3 flex flex-wrap gap-2">{TOPICS.map((t) => <Link key={t.slug} href={`/topics/${t.slug}`} className="rounded-full bg-navy px-4 py-2 text-sm text-ivory no-underline">{t.title}</Link>)}</div>
      </Section>
    </>
  );
}
