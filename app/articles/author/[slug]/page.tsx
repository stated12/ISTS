import { notFound } from "next/navigation";
import Link from "next/link";
import { Section, Container, Card, AuthorBox, fmtDate } from "@/components/ui";
import { getAuthorArticles } from "@/lib/data";
export const revalidate = 300;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const a = await getAuthorArticles((await params).slug); return a ? { title: `${a.name}: articles`, description: a.bio ?? undefined } : {}; }
export default async function Author({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug; const a = await getAuthorArticles(slug); if (!a) notFound();
  return (<Section tone="white"><Container><p className="text-sm"><Link href="/articles">← All articles</Link></p><h1 className="mt-3 text-4xl">{a.name}</h1>
    <div className="mt-4 max-w-2xl"><AuthorBox name={a.name} bio={a.bio} photo={a.photo} links={a.links} /></div>
    <h2 className="mt-10 text-2xl">Articles ({a.articles.length})</h2>
    <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{a.articles.map((x) => <Card key={x.slug} href={`/articles/${x.slug}`}><h3 className="text-lg">{x.title}</h3><p className="mt-2 text-sm text-slate">{x.excerpt}</p><p className="mt-3 text-xs text-slate">{fmtDate(x.published_at)}</p></Card>)}</div></Container></Section>);
}
