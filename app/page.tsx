import Link from "next/link";
import { Button, Card, Container, Section, Badge, fmtDate } from "@/components/ui";
import { HOME_INTRO, HOME_PANELS, SITE } from "@/lib/content/site";
import { getDivisions, getPublications, getTechs, getProgramme } from "@/lib/data";
import { TOPICS } from "@/lib/content/topics";
import { DivisionIcon } from "@/components/Icons";
import { TEAM } from "@/lib/content/team";
import { getArticleList, getAdvisors, getAuthorSlugsWithArticles } from "@/lib/data";
import { AdvisorCard } from "@/components/AdvisorCard";
import { WATCHLIST, INVESTOR_OFFERS } from "@/lib/content/investors";

export const revalidate = 300;
export const metadata = { title: { absolute: "ISTS Institute: Strategic Foresight • Security Innovation • Responsible Technology" }, description: "Independent research and collaboration at the intersection of future defence technologies, internal security, emerging technology and national resilience." };

export default async function Home() {
  const [divs, pubs, techs, prog] = await Promise.all([getDivisions(), getPublications(), getTechs(), getProgramme("dual-use-technology-translation-initiative")]);
  const flagship = await getProgramme("india-future-security-review");
  const latest = (await getArticleList(3));
  const advisors = await getAdvisors(); const advWithArticles = await getAuthorSlugsWithArticles();
  const leaders = advisors.filter((a) => a.show_on_home_leadership); const showcase = advisors.filter((a) => !a.show_on_home_leadership);
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-[#12284a] to-navy-2 text-ivory">
        <div className="hero-glow pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 lg:block" aria-hidden="true" />
        <Container className="relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold sm:text-sm">{SITE.descriptor}</p>
            <h1 className="max-w-3xl text-4xl leading-tight !text-ivory sm:text-5xl lg:text-6xl">Securing Tomorrow Through Strategic Thinking and Responsible Innovation.</h1>
            <p className="mt-6 max-w-2xl text-lg text-ivory/90 sm:text-xl">Independent research and collaboration at the intersection of future defence technologies, internal security, emerging technology and national resilience.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button href="/research" variant="gold">Explore Research</Button>
              <Button href="/investors" variant="outline-light">For Investors</Button>
              <Button href="/observatory" variant="outline-light">Technology Observatory</Button>
              <Button href="/collaborate" variant="outline-light">Collaborate with us</Button>
            </div>
            <p className="mt-6 max-w-xl text-xs text-ivory/70">An independent research initiative. Not a government agency. No official affiliation is implied.</p>
          </div>
          <div className="order-first flex justify-center lg:order-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-shield-lg.webp" alt="ISTS Institute shield logo" width={300} height={367} className="h-auto w-44 drop-shadow-[0_10px_30px_rgba(184,145,58,0.35)] sm:w-56 lg:w-72" />
          </div>
        </Container>
        <div className="tricolour" aria-hidden="true" />
      </section>
      <section className="border-b border-line bg-paper" aria-label="At a glance">
        <Container className="grid grid-cols-2 gap-px py-0 text-center sm:grid-cols-4">
          {[[divs.length, "research divisions"], [techs.length, "technology profiles"], [pubs.length, "introductory explainers"], [7, "proposed programmes"]].map(([n, l]) => (
            <div key={String(l)} className="px-2 py-5"><p className="font-serif text-3xl font-bold text-navy">{n}</p><p className="text-xs uppercase tracking-wide text-slate">{l}</p></div>
          ))}
        </Container>
      </section>
      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4 text-lg text-slate">{HOME_INTRO.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="grid gap-4 sm:grid-cols-2">{HOME_PANELS.map((p) => <Card key={p.title} href={p.href}><h2 className="text-lg">{p.title}</h2><p className="mt-2 text-sm text-slate">{p.body}</p></Card>)}</div>
        </div>
      </Section>
      <section className="bg-navy py-8 text-ivory" aria-label="Admissions open"><Container><div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-widest text-[#e3c577]">Admissions open · Classes begin 12 January 2027</p><h2 className="mt-1 font-serif text-2xl sm:text-3xl">Classroom programmes in Delhi, Gurgaon, Noida and Ahmedabad</h2><p className="mt-1 text-sm text-ivory/85">Lectures by senior veterans and experts. Defence MBA Starter, strategic learning programmes, courses and the Young Strategic Thinkers Fellowship.</p></div><div className="flex shrink-0 flex-wrap gap-3"><Button href="/collaborate/admissions">Apply now</Button><Button href="/classes" variant="ghost">Details</Button></div></div></Container></section>
      <Section>
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Learn free: courses and the Defence MBA</h2><Link href="/training">All courses</Link></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Card href="/programmes/defence-mba"><Badge tone="gold">New · 12 weeks · Free</Badge><h3 className="mt-2 text-xl">Defence MBA Starter Programme</h3><p className="mt-2 text-sm text-slate">One module a week: economics, strategy, procurement, industry, logistics, innovation, leadership, law, finance, business development, risk and a capstone. Certificate for each week and for the programme.</p></Card>
          <Card href="/training"><Badge tone="gold">50 free courses</Badge><h3 className="mt-2 text-xl">Courses for students, investors and everyone</h3><p className="mt-2 text-sm text-slate">Security and technology explained with comparisons from India and the world. Take the assessment and get a free certificate.</p></Card>
        </div>
      </Section>
      {latest.length > 0 && <Section tone="white"><div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Latest articles</h2><Link href="/articles">All articles</Link></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">{latest.map((a) => <Card key={a.slug} href={`/articles/${a.slug}`}>{a.cover_url && <img src={a.cover_url} alt={a.cover_alt ?? ""} loading="lazy" className="mb-3 h-36 w-full rounded object-cover" />}<h3 className="text-lg">{a.title}</h3><p className="mt-2 text-sm text-slate">{a.excerpt}</p><p className="mt-2 text-xs text-slate">{a.author_name}</p></Card>)}</div></Section>}
      <Section tone="white">
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">For investors</h2><Link href="/investors">Investor hub</Link></div>
        <p className="mt-2 max-w-3xl text-slate">Independent, evidence-based intelligence on frontier defence, security and dual-use technology: where it stands, what could go wrong, and what to ask before you invest. Not investment advice.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{INVESTOR_OFFERS.slice(0, 3).map((o) => <Card key={o.title} href={o.href}><h3 className="text-lg">{o.title}</h3><p className="mt-2 text-sm text-slate">{o.body}</p></Card>)}</div>
        <div className="mt-6 flex flex-wrap gap-2">{WATCHLIST.map((w) => <Link key={w.slug} href={`/investors/watchlist/${w.slug}`} className="rounded-full border border-line bg-ivory px-4 py-2 text-sm no-underline hover:border-navy-2">{w.title}</Link>)}</div>
        <div className="mt-6"><Button href="/collaborate/investor-briefing?interest=invest&from=/">I want to invest</Button> <Button href="/collaborate/investor-briefing?interest=advice&from=/" variant="ghost">I need advice</Button> <Button href="/collaborate/technology-submission?role=company&from=/" variant="ghost">I have a technology</Button></div>
      </Section>
      <Section>
        <h2 className="text-3xl">Seven research divisions</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {divs.map((d) => <Card key={d.slug} href={`/research/${d.slug}`}><span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-gold"><DivisionIcon slug={d.slug} /></span><h3 className="text-lg">{d.name}</h3><p className="mt-2 text-sm text-slate">{d.summary}</p></Card>)}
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
      <Section>
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Leadership</h2><Link href="/advisors">Meet our Strategic Advisors →</Link></div>
        <div className="mx-auto mt-6 grid max-w-3xl gap-5 sm:grid-cols-2">
          {TEAM.map((t) => (
            <div key={t.slug} className="rounded-lg border border-line bg-paper p-5 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.photo} alt={t.alt} width={240} height={240} loading="lazy" className="mx-auto h-40 w-40 rounded-full object-cover ring-4 ring-[#f3e9cf]" />
              <h3 className="mt-4 text-xl">{t.name}</h3><p className="text-sm font-semibold text-gold-ink">{t.designation ?? t.category}</p>
            </div>
          ))}
          {leaders.map((a) => (
            <Link key={a.slug} href={`/advisors/${a.slug}`} className="rounded-lg border border-line bg-paper p-5 text-center no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.photo_url ?? ""} alt={`Portrait of ${a.name}`} width={240} height={240} loading="lazy" className="mx-auto h-40 w-40 rounded-full object-cover object-top ring-4 ring-[#f3e9cf]" />
              <h3 className="mt-4 text-xl">{a.name}</h3>{a.honours && <p className="text-xs font-semibold text-gold-ink">{a.honours}</p>}<p className="mt-1 text-sm text-slate">Strategic Advisor · {a.designation}</p>
            </Link>
          ))}
        </div>
      </Section>
      {showcase.length > 0 && <section aria-labelledby="adv-h" className="bg-[#0b1a33] py-14 text-ivory"><Container>
        <p className="text-center text-sm font-semibold uppercase tracking-[0.25em] text-[#e6c46a]">With gratitude and pride</p>
        <h2 id="adv-h" className="mt-2 text-center font-serif text-3xl text-ivory sm:text-4xl">Our Strategic Advisors</h2>
        <div className="mx-auto mt-4 h-0.5 w-24 bg-gradient-to-r from-transparent via-[#e6c46a] to-transparent" aria-hidden="true" />
        <p className="mx-auto mt-4 max-w-2xl text-center font-serif text-lg italic text-ivory/85">We are honoured to be guided by distinguished leaders in defence, security and public service.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{showcase.map((a) => <AdvisorCard key={a.slug} a={a} dark hasArticles={advWithArticles.has(a.slug)} />)}</div>
        <p className="mt-8 text-center"><Link href="/advisors" className="rounded-md border border-[#e6c46a] px-5 py-3 font-semibold text-[#e6c46a] no-underline">Meet all Strategic Advisors</Link></p>
      </Container></section>}
      <section aria-label="Closing banner" className="bg-navy text-ivory">
        <div className="tricolour" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/india-gate.jpg" alt="India Gate in warm evening light, framed by trees and the colours of the national flag" width={1199} height={168} className="h-32 w-full object-cover sm:h-48 lg:h-56" />
        <Container className="py-10 text-center">
          <p className="mx-auto max-w-3xl font-serif text-2xl text-ivory sm:text-3xl">A knowledge, research and innovation platform for India&apos;s defence, security and technological resilience.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row"><Button href="/collaborate" variant="gold">Work with the Institute</Button><Button href="/contact" variant="outline-light">Contact us</Button></div>
        </Container>
      </section>
    </>
  );
}
