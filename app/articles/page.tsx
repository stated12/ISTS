import Link from "next/link";
import { PageHeader, Section, Card, Button, Empty, fmtDate } from "@/components/ui";
import { getArticleList } from "@/lib/data";
export const revalidate = 120;
export const metadata = { title: "Articles", description: "Analysis and commentary on security, technology and policy from ISTS Institute and invited contributors." };
export default async function Articles({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams; const all = await getArticleList(); const tags = [...new Set(all.flatMap((a) => a.tags))].sort(); const list = tag ? all.filter((a) => a.tags.includes(tag)) : all;
  return (<><PageHeader eyebrow="Articles" title="Analysis and commentary" lead="Articles by our team and invited contributors. Each one is reviewed by our editors. Views expressed are the authors' own." />
    <Section tone="white">
      <div className="mb-6 flex flex-wrap items-center gap-2"><Link href="/articles" className={`rounded-full border px-3 py-1 text-sm no-underline ${!tag ? "border-navy bg-navy text-ivory" : "border-line"}`}>All</Link>{tags.map((t) => <Link key={t} href={`/articles?tag=${encodeURIComponent(t)}`} className={`rounded-full border px-3 py-1 text-sm no-underline ${tag === t ? "border-navy bg-navy text-ivory" : "border-line"}`}>{t}</Link>)}<span className="ml-auto"><Button href="/articles/write-for-us" variant="ghost">Write for us</Button></span></div>
      {list.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => <Card key={a.slug} href={`/articles/${a.slug}`}>{a.cover_url && <img src={a.cover_url} alt={a.cover_alt ?? ""} loading="lazy" className="mb-3 h-40 w-full rounded object-cover" />}<h2 className="text-lg">{a.title}</h2>{a.subtitle && <p className="text-sm text-slate">{a.subtitle}</p>}<p className="mt-2 text-sm text-slate">{a.excerpt}</p><p className="mt-3 text-xs text-slate">{a.author_name} · {fmtDate(a.published_at)}</p></Card>)}</div>
        : <Empty title="No articles published yet" body="Articles will appear here once our editors publish them." action={<Button href="/articles/write-for-us">Write for us</Button>} />}
    </Section></>);
}
