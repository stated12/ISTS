import Link from "next/link";
import { PageHeader, Section, Card, Badge, Notice, Empty, Button } from "@/components/ui";
import { getTechs } from "@/lib/data";
import { MATURITY, DISCLAIMER } from "@/lib/content/technologies";
export const revalidate = 300;
export const metadata = { title: "Technology Observatory", description: "Curated, editorially reviewed profiles of technologies relevant to resilience and security, with maturity caveats and sources." };
export default async function Observatory({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; maturity?: string }> }) {
  const { q = "", category = "", maturity = "" } = await searchParams;
  const all = await getTechs();
  const cats = [...new Set(all.map((t) => t.category))];
  const needle = q.trim().toLowerCase();
  const list = all.filter((t) => (!category || t.category === category) && (!maturity || t.maturity === maturity) && (!needle || `${t.title} ${t.summary} ${t.civilian}`.toLowerCase().includes(needle)));
  return (
    <>
      <PageHeader eyebrow="Technology Observatory" title="Technologies, assessed with care" lead="Each profile summarises civilian uses, security and resilience relevance, policy questions, limitations and sources. Maturity is never assigned without evidence." />
      <Section tone="white">
        <Notice tone="warn">{DISCLAIMER} All current profiles are introductory and awaiting independent review.</Notice>
        <form className="mt-6 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]" role="search" aria-label="Filter technologies">
          <label className="text-sm font-semibold">Search<input name="q" defaultValue={q} className="mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 font-normal" /></label>
          <label className="text-sm font-semibold">Category<select name="category" defaultValue={category} className="mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 font-normal"><option value="">All</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="text-sm font-semibold">Maturity<select name="maturity" defaultValue={maturity} className="mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 font-normal"><option value="">All</option>{MATURITY.map((c) => <option key={c}>{c}</option>)}</select></label>
          <button className="min-h-11 self-end rounded-md bg-navy px-5 font-semibold text-ivory">Apply</button>
        </form>
        <p className="mt-4 text-sm text-slate" aria-live="polite">{list.length} of {all.length} profiles shown.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {list.map((t) => (<Card key={t.slug} href={`/observatory/${t.slug}`}><div className="flex flex-wrap gap-2"><Badge tone="navy">{t.category}</Badge><Badge tone="gold">{t.maturity}</Badge></div><h2 className="mt-2 text-xl">{t.title}</h2><p className="mt-2 text-sm text-slate">{t.summary}</p></Card>))}
        </div>
        {!list.length && <Empty title="No profiles match" body="Try fewer filters or a different search term." action={<Link href="/observatory">Clear filters</Link>} />}
        <div className="mt-8 flex flex-wrap gap-3"><Button href="/collaborate/technology-submission">Submit a technology</Button><Button href="/observatory/methodology" variant="ghost">Assessment methodology</Button></div>
      </Section>
    </>
  );
}
