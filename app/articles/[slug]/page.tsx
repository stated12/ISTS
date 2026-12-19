import { notFound } from "next/navigation";
import Link from "next/link";
import { Section, Container, fmtDate, AuthorBox } from "@/components/ui";
import { getArticleBySlug } from "@/lib/data";
import { renderMarkdown, readingMinutes } from "@/lib/markdown";
import { ShareBar } from "@/components/ShareBar";
import { ViewBeacon } from "@/components/ViewBeacon";
export const revalidate = 120;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const a = await getArticleBySlug((await params).slug); if (!a) return {}; return { title: a.title, description: a.excerpt ?? undefined, authors: [{ name: a.author_name }], alternates: { canonical: `/articles/${a.slug}` }, openGraph: { title: a.title, description: a.excerpt ?? undefined, type: "article", url: `/articles/${a.slug}`, publishedTime: a.published_at ?? undefined, authors: [a.author_name], images: a.cover_url ? [a.cover_url] : undefined }, twitter: { card: a.cover_url ? "summary_large_image" : "summary", title: a.title, description: a.excerpt ?? undefined, images: a.cover_url ? [a.cover_url] : undefined } }; }
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticleBySlug((await params).slug); if (!a) notFound();
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, ""); const url = `${base}/articles/${a.slug}`;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.excerpt, image: a.cover_url ?? undefined, datePublished: a.published_at, author: { "@type": "Person", name: a.author_name, url: a.author_slug ? `${base}/articles/author/${a.author_slug}` : undefined, sameAs: Object.values(a.author_links ?? {}) }, publisher: { "@type": "Organization", name: "ISTS Institute" }, mainEntityOfPage: url, ...(a.source_url ? { isBasedOn: a.source_url, sameAs: a.source_url } : {}) };
  return (<>
    <ViewBeacon slug={a.slug} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <Section tone="white"><Container><article className="mx-auto max-w-3xl">
      <p className="text-sm"><Link href="/articles">← All articles</Link></p>
      <h1 className="mt-3 text-4xl leading-tight">{a.title}</h1>{a.subtitle && <p className="mt-2 text-xl text-slate">{a.subtitle}</p>}
      <p className="mt-4 flex items-center gap-2 text-sm text-slate">{a.author_photo_url && <img src={a.author_photo_url} alt="" className="h-8 w-8 rounded-full object-cover" />}<span>By {a.author_slug ? <Link href={`/articles/author/${a.author_slug}`}><strong>{a.author_name}</strong></Link> : <strong>{a.author_name}</strong>} · {fmtDate(a.published_at)} · {readingMinutes(a.body)} min read</span></p>
      {a.cover_url && <img src={a.cover_url} alt={a.cover_alt ?? ""} className="mt-6 w-full rounded-lg" />}
      {a.source_url && <p className="mt-6 rounded-lg border-l-4 border-gold bg-ivory p-4 text-sm">Originally published on <strong>{a.source_name ?? "another site"}</strong>. <a href={a.source_url} target="_blank" rel="noopener noreferrer" className="font-semibold">View the original →</a></p>}
      <div className="prose-ists article-body mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(a.body) }} />
      {a.source_url && a.body.length < 1500 && <p className="mt-6"><a href={a.source_url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-md bg-navy px-5 py-3 font-semibold text-ivory no-underline">Read the full article on {a.source_name ?? "the original site"}</a></p>}
      {a.tags.length > 0 && <p className="mt-8 flex flex-wrap gap-2 text-sm">{a.tags.map((t) => <Link key={t} href={`/articles?tag=${encodeURIComponent(t)}`} className="rounded-full border border-line px-3 py-1 no-underline">{t}</Link>)}</p>}
      <div className="mt-8"><AuthorBox name={a.author_name} bio={a.author_bio} photo={a.author_photo_url} slug={a.author_slug} links={a.author_links} /></div>
      <div className="mt-6"><ShareBar title={a.title} url={url} /></div>
      <p className="mt-6 text-xs text-slate">Articles reflect the views of their authors, not an official position of ISTS Institute, and are not legal or investment advice. Spotted an error? Write to us through the contact page.</p>
    </article></Container></Section></>);
}
