import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Article analytics" };
const day = (d: Date) => d.toISOString().slice(0, 10);
export default async function Analytics({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await requireStaff("articles", "approve"); const sp = await searchParams; const days = [7, 30, 90].includes(Number(sp.d)) ? Number(sp.d) : 30; const db = supabaseAdmin();
  const since = day(new Date(Date.now() - (days - 1) * 86400000));
  const [{ data: arts }, { data: all }, { data: win }, { data: refs }] = await Promise.all([
    db.from("articles").select("id,title,slug,author_name,published_at").eq("status", "published"),
    db.from("article_views_daily").select("article_id,views,sessions"),
    db.from("article_views_daily").select("article_id,day,views,sessions").gte("day", since),
    db.from("article_referrers").select("host,views"),
  ]);
  const tot: Record<string, { v: number; s: number }> = {}; for (const r of all ?? []) { const t = (tot[r.article_id] ??= { v: 0, s: 0 }); t.v += r.views; t.s += r.sessions; }
  const per: Record<string, { v: number; s: number }> = {}; const byDay: Record<string, number> = {};
  for (const r of win ?? []) { const t = (per[r.article_id] ??= { v: 0, s: 0 }); t.v += r.views; t.s += r.sessions; byDay[r.day] = (byDay[r.day] ?? 0) + r.views; }
  const series = Array.from({ length: days }, (_, i) => { const k = day(new Date(Date.now() - (days - 1 - i) * 86400000)); return { k, v: byDay[k] ?? 0 }; });
  const max = Math.max(1, ...series.map((x) => x.v)); const sum = (o: Record<string, { v: number; s: number }>, f: "v" | "s") => Object.values(o).reduce((a, b) => a + b[f], 0);
  const hosts: Record<string, number> = {}; for (const r of refs ?? []) hosts[r.host] = (hosts[r.host] ?? 0) + r.views;
  const topHosts = Object.entries(hosts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const rows = (arts ?? []).map((a: any) => ({ ...a, w: per[a.id] ?? { v: 0, s: 0 }, t: tot[a.id] ?? { v: 0, s: 0 } })).sort((a, b) => b.w.v - a.w.v);
  const n = (x: number) => x.toLocaleString("en-IN");
  return (
    <div className="space-y-6"><p className="text-sm"><Link href="/admin/articles">← Articles</Link></p><h1 className="text-3xl">Article analytics</h1>
      <p className="flex gap-3 text-sm">{[7, 30, 90].map((d) => <Link key={d} href={`/admin/articles/analytics?d=${d}`} className={d === days ? "font-bold underline" : ""}>Last {d} days</Link>)}</p>
      <div className="grid gap-4 sm:grid-cols-4">{[[`Views (${days}d)`, sum(per, "v")], [`Visits (${days}d)`, sum(per, "s")], ["Views, all time", sum(tot, "v")], ["Published articles", (arts ?? []).length]].map(([l, v]) => <div key={String(l)} className="rounded-lg border border-line bg-paper p-4"><p className="text-xs uppercase text-slate">{l}</p><p className="mt-1 text-3xl font-bold text-navy">{n(Number(v))}</p></div>)}</div>
      <section className="rounded-lg border border-line bg-paper p-4"><h2 className="text-lg">Views per day</h2>
        <svg viewBox={`0 0 ${days * 10} 100`} className="mt-3 h-40 w-full" role="img" aria-label={`Daily views over the last ${days} days, peak ${max}`} preserveAspectRatio="none">{series.map((x, i) => <rect key={x.k} x={i * 10 + 1} y={100 - (x.v / max) * 96} width={8} height={(x.v / max) * 96} fill="#14284b"><title>{`${x.k}: ${x.v}`}</title></rect>)}</svg>
        <p className="mt-1 text-xs text-slate">Peak day: {n(max === 1 && !sum(per, "v") ? 0 : max)} views. Times are India (IST).</p></section>
      <section className="overflow-x-auto rounded-lg border border-line bg-paper"><table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate"><tr><th className="p-3">Article</th><th className="p-3">Author</th><th className="p-3">Views ({days}d)</th><th className="p-3">Visits ({days}d)</th><th className="p-3">Views, all time</th></tr></thead>
        <tbody>{rows.length ? rows.map((r) => <tr key={r.id} className="border-t border-line"><td className="p-3"><Link href={`/articles/${r.slug}`}>{r.title}</Link></td><td className="p-3">{r.author_name}</td><td className="p-3">{n(r.w.v)}</td><td className="p-3">{n(r.w.s)}</td><td className="p-3">{n(r.t.v)}</td></tr>) : <tr><td colSpan={5} className="p-4 text-slate">No published articles yet.</td></tr>}</tbody></table></section>
      <section className="rounded-lg border border-line bg-paper p-4"><h2 className="text-lg">Top sources (all time)</h2>{topHosts.length ? <ul className="mt-2 text-sm">{topHosts.map(([h, v]) => <li key={h} className="flex justify-between border-t border-line py-1.5"><span>{h}</span><span>{n(v)}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate">No outside referrers recorded yet (direct visits and WhatsApp/app opens often send none).</p>}
        <p className="mt-3 text-xs text-slate">Counts are anonymous daily totals. No IP addresses or cookies are stored. Bots and repeat loads in the same browser session are filtered, so figures are approximate.</p></section>
    </div>
  );
}
