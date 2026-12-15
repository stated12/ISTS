import Link from "next/link";
import { PageHeader, Section, Card, Badge, Empty, fmtDate } from "@/components/ui";
import { getPublications, getDivisions } from "@/lib/data";
export const revalidate = 300;
export const metadata = { title: "Publications", description: "Research papers, policy briefs, working papers, strategic reports and expert perspectives." };
const TYPES: Record<string, string> = { "research-paper": "Research Paper", "policy-brief": "Policy Brief", "working-paper": "Working Paper", "strategic-report": "Strategic Report", "technology-assessment": "Technology Assessment", "annual-review": "Annual Review", "expert-perspective": "Expert Perspective", "event-proceedings": "Event Proceedings", "public-explainer": "Public Explainer" };
export default async function Publications({ searchParams }: { searchParams: Promise<{ type?: string; division?: string; q?: string }> }) {
  const { type = "", division = "", q = "" } = await searchParams;
  const [all, divs] = await Promise.all([getPublications(), getDivisions()]);
  const n = q.trim().toLowerCase();
  const list = all.filter((p) => (!type || p.type === type) && (!division || p.division === division) && (!n || `${p.title} ${p.abstract} ${p.keywords.join(" ")}`.toLowerCase().includes(n)));
  return (
    <>
      <PageHeader eyebrow="Publications" title="Publications library" lead="Every item states its type, authors, review status, disclosures and sources. Items marked as introductory explainers are foundational material pending independent peer review." />
      <Section tone="white">
        <form className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]" role="search" aria-label="Filter publications">
          <label className="text-sm font-semibold">Search<input name="q" defaultValue={q} className="mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 font-normal" /></label>
          <label className="text-sm font-semibold">Type<select name="type" defaultValue={type} className="mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 font-normal"><option value="">All</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="text-sm font-semibold">Division<select name="division" defaultValue={division} className="mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 font-normal"><option value="">All</option>{divs.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select></label>
          <button className="min-h-11 self-end rounded-md bg-navy px-5 font-semibold text-ivory">Apply</button>
        </form>
        <p className="mt-4 text-sm text-slate" aria-live="polite">{list.length} item{list.length === 1 ? "" : "s"}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{list.map((p) => <Card key={p.slug} href={`/publications/${p.slug}`}><div className="flex flex-wrap gap-2"><Badge tone="navy">{TYPES[p.type] ?? p.type}</Badge><Badge tone="gold">Pending peer review</Badge></div><h2 className="mt-2 text-xl">{p.title}</h2><p className="mt-2 line-clamp-3 text-sm text-slate">{p.abstract}</p><p className="mt-3 text-xs text-slate">{fmtDate(p.publishedAt)}</p></Card>)}</div>
        {!list.length && <Empty title="Nothing matches" body="Try different filters." action={<Link href="/publications">Clear filters</Link>} />}
      </Section>
    </>
  );
}
