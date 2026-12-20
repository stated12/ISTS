import Link from "next/link";
import { PageHeader, Section, Card, Button, Notice } from "@/components/ui";
import { INVESTOR_OFFERS, INVESTOR_DISCLAIMER, WATCHLIST, INVESTOR_FAQ } from "@/lib/content/investors";
import { COURSES } from "@/lib/content/courses";
import { getListings } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Investors", description: "Independent, evidence-based intelligence for investors in defence, security and dual-use technology: a technology watchlist, diligence framework, courses and briefings." };
export default async function Investors() {
  const listings = await getListings();
  return (<>
    <PageHeader eyebrow="Investors" title="Independent intelligence for strategic-technology investors" lead="Frontier defence, security and dual-use technologies are reshaping markets and risk. We help investors ask better questions: what is real, how ready it is, who the buyer is, and what the legal and ethical limits are." />
    <Section>
      <h2 className="text-3xl">How can we help you?</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card href="/collaborate/investor-briefing?interest=invest&from=/investors"><h3 className="text-lg">I want to invest</h3><p className="mt-2 text-sm text-slate">Explore a technology theme or opportunity. We reply with scope and next steps.</p></Card>
        <Card href="/collaborate/investor-briefing?interest=advice&from=/investors"><h3 className="text-lg">I need independent advice</h3><p className="mt-2 text-sm text-slate">Ask for an evidence-based briefing on a sector, risk or policy question.</p></Card>
        <Card href="/collaborate/technology-submission?role=company&from=/investors"><h3 className="text-lg">I have a technology</h3><p className="mt-2 text-sm text-slate">Submit a publicly documented technology for a foundational review.</p></Card>
      </div>
      <p className="mt-4 text-sm text-slate">We ask for a phone number so the right person can call you back. It is used only to respond to your enquiry.</p>
    </Section>
    <Section tone="white">
      <div className="flex flex-wrap gap-3"><Button href="/investors/watchlist">Explore the watchlist</Button><Button href="/collaborate/investor-briefing?from=/investors" variant="ghost">Request a briefing</Button><Button href="/collaborate/technology-submission?role=company&from=/investors" variant="ghost">Submit a technology</Button></div>
      <div className="mt-8"><Notice tone="warn">{INVESTOR_DISCLAIMER}</Notice></div>
    </Section>
    <Section>
      <h2 className="text-3xl">What we offer</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{INVESTOR_OFFERS.map((o) => <Card key={o.title} href={o.href}><h3 className="text-lg">{o.title}</h3><p className="mt-2 text-sm text-slate">{o.body}</p></Card>)}</div>
    </Section>
    <Section tone="white">
      <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Technology watchlist</h2><Link href="/investors/watchlist">All {WATCHLIST.length} themes</Link></div>
      <p className="mt-2 max-w-3xl text-sm text-slate">Themes, not companies. Each page covers readiness, market signals, risks, governance and diligence questions, at policy and market level only.</p>
      <div className="mt-6 flex flex-wrap gap-2">{WATCHLIST.map((w) => <Link key={w.slug} href={`/investors/watchlist/${w.slug}`} className="rounded-full border border-line bg-ivory px-4 py-2 text-sm no-underline hover:border-navy-2">{w.title}</Link>)}</div>
    </Section>
    <Section>
      <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Technology submissions</h2><Link href="/investors/submissions">View and submit</Link></div>
      <p className="mt-2 max-w-3xl text-sm text-slate">{listings.length ? `${listings.length} reviewed submission${listings.length === 1 ? "" : "s"} listed with the submitter's consent.` : "No reviewed submissions are listed yet. Companies and researchers can submit a publicly documented technology; listings appear only after review and written consent."}</p>
    </Section>
    <Section tone="white">
      <div className="flex items-end justify-between gap-4"><h2 className="text-3xl">Investor courses</h2><Link href="/training#investors">All courses</Link></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{COURSES.filter((c) => c.track === "Investors").slice(0, 6).map((c) => <Card key={c.slug} href={`/training/${c.slug}`}><h3 className="text-lg">{c.title}</h3><p className="mt-2 text-sm text-slate">{c.summary}</p></Card>)}</div>
    </Section>
    <Section>
      <h2 className="text-3xl">Questions investors ask</h2>
      <div className="mt-6 space-y-5">{INVESTOR_FAQ.map(([q, a]) => <div key={q}><h3 className="text-lg">{q}</h3><p className="mt-1 text-slate">{a}</p></div>)}</div>
    </Section>
  </>);
}
