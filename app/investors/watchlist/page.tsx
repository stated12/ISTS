import { PageHeader, Section, Card, Notice } from "@/components/ui";
import { WATCHLIST, INVESTOR_DISCLAIMER } from "@/lib/content/investors";
export const metadata = { title: "Technology watchlist", description: "Thirteen frontier defence and security technology themes with an investor lens: readiness, signals, risks and governance." };
export default function Watchlist() {
  return (<><PageHeader eyebrow="Investors" title="Frontier technology watchlist" lead="Thirteen themes, including future defence capabilities, covered at market, policy and governance level. No design or performance details are published." />
    <Section tone="white"><Notice tone="warn">{INVESTOR_DISCLAIMER}</Notice>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{WATCHLIST.map((w) => <Card key={w.slug} href={`/investors/watchlist/${w.slug}`}><p className="text-xs font-semibold uppercase tracking-wide text-gold-ink">{w.category}</p><h2 className="mt-1 text-lg">{w.title}</h2><p className="mt-2 text-sm text-slate">{w.summary}</p></Card>)}</div></Section></>);
}
