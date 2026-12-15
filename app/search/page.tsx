import Link from "next/link";
import { PageHeader, Section, Empty } from "@/components/ui";
import { getDivisions, getPublications, getTechs, getProgrammes, getPeople, getNews, getEvents } from "@/lib/data";
export const metadata = { title: "Search" };
type Hit = { kind: string; title: string; href: string; text: string };
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string }> }) {
  const { q = "", kind = "" } = await searchParams;
  const n = q.trim().toLowerCase();
  let hits: Hit[] = [];
  if (n.length >= 2) {
    const [d, p, t, g, pe, ne, ev] = await Promise.all([getDivisions(), getPublications(), getTechs(), getProgrammes(), getPeople(), getNews(), getEvents()]);
    hits = [
      ...d.map((x) => ({ kind: "Research", title: x.name, href: `/research/${x.slug}`, text: `${x.summary} ${x.description}` })),
      ...p.map((x) => ({ kind: "Publications", title: x.title, href: `/publications/${x.slug}`, text: `${x.abstract} ${x.keywords.join(" ")}` })),
      ...t.map((x) => ({ kind: "Observatory", title: x.title, href: `/observatory/${x.slug}`, text: `${x.summary} ${x.civilian}` })),
      ...g.map((x) => ({ kind: "Programmes", title: x.name, href: `/programmes/${x.slug}`, text: `${x.summary} ${x.description}` })),
      ...pe.map((x) => ({ kind: "Experts", title: x.name, href: `/people`, text: `${x.designation ?? ""} ${x.expertise ?? ""} ${x.bio ?? ""}` })),
      ...ne.map((x) => ({ kind: "News", title: x.title, href: `/news/${x.slug}`, text: `${x.summary ?? ""} ${x.body}` })),
      ...ev.map((x) => ({ kind: "Events", title: x.title, href: `/events/${x.slug}`, text: x.purpose })),
    ].filter((h) => (!kind || h.kind === kind) && `${h.title} ${h.text}`.toLowerCase().includes(n));
  }
  const kinds = ["Research", "Publications", "Observatory", "Programmes", "Experts", "News", "Events"];
  return (<><PageHeader eyebrow="Search" title="Search the Institute" lead="Searches research divisions, publications, Observatory profiles, programmes, experts, news and events." />
    <Section tone="white">
      <form role="search" className="flex flex-wrap gap-3"><label className="sr-only" htmlFor="q">Search</label><input id="q" name="q" defaultValue={q} className="min-w-0 flex-1 rounded-md border border-slate/50 bg-white px-3 py-2.5" placeholder="e.g. quantum, oversight, resilience" />
        <select name="kind" defaultValue={kind} aria-label="Filter by type" className="rounded-md border border-slate/50 bg-white px-3 py-2.5"><option value="">All types</option>{kinds.map((k) => <option key={k}>{k}</option>)}</select><button className="min-h-11 rounded-md bg-navy px-5 font-semibold text-ivory">Search</button></form>
      <div className="mt-6" aria-live="polite">
        {n.length < 2 ? <p className="text-slate">Enter at least two characters.</p> : hits.length ? <ul className="space-y-4">{hits.map((h) => <li key={h.href + h.title} className="rounded-lg border border-line bg-paper p-4"><p className="text-xs font-semibold uppercase tracking-wide text-gold-ink">{h.kind}</p><Link href={h.href} className="font-serif text-xl">{h.title}</Link><p className="mt-1 line-clamp-2 text-sm text-slate">{h.text.slice(0, 220)}</p></li>)}</ul>
          : <Empty title="No results" body={`Nothing matched “${q}”. Check the spelling or try a broader term.`} />}
      </div></Section></>);
}
