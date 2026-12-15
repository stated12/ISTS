import { PageHeader, Section, Card, Badge, Empty, fmtDate } from "@/components/ui";
import { getNews } from "@/lib/data";
export const revalidate = 120;
export const metadata = { title: "News & Insights" };
export default async function News() {
  const list = await getNews();
  return (<><PageHeader eyebrow="News & Insights" title="News & Insights" lead="Institute announcements, research releases, events, fellowship updates, partnerships and media statements. Each item carries an author, date, sources and a correction channel." />
    <Section tone="white">{list.length ? <div className="grid gap-4 sm:grid-cols-2">{list.map((n) => <Card key={n.slug} href={`/news/${n.slug}`}>{n.category && <Badge>{n.category.replace(/-/g, " ")}</Badge>}<h2 className="mt-2 text-xl">{n.title}</h2><p className="mt-2 text-sm text-slate">{n.summary}</p><p className="mt-3 text-xs text-slate">{n.author}, {fmtDate(n.publishedAt)}</p></Card>)}</div>
      : <Empty title="No announcements yet" body="The Institute has not published a news item. Claims about partnerships, sponsorship or participation are published only once documented and approved." />}
      <p className="mt-8 text-sm">Media enquiries: <a href="/collaborate/media">media form</a>. Press resources will be listed here when approved.</p></Section></>);
}
