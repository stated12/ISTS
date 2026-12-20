import { notFound } from "next/navigation";
import Link from "next/link";
import { Section, Container, Card, fmtDate } from "@/components/ui";
import { getAdvisor, getAdvisors, getAuthorArticles } from "@/lib/data";
import { fullName, isUpcoming, effectiveLabel } from "@/lib/content/advisors";
export const revalidate = 300;
export async function generateStaticParams() { return (await getAdvisors()).map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const a = await getAdvisor((await params).slug); return a ? { title: `${a.name}: Strategic Advisor`, description: a.bio ?? undefined, openGraph: { images: a.photo_url ? [a.photo_url] : undefined } } : {}; }
export default async function Advisor({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug; const a = await getAdvisor(slug); if (!a) notFound();
  const work = await getAuthorArticles(slug); const up = isUpcoming(a);
  const ld = { "@context": "https://schema.org", "@type": "Person", name: fullName(a), jobTitle: a.designation ?? "Strategic Advisor", description: a.bio ?? undefined, image: a.photo_url ?? undefined, affiliation: { "@type": "Organization", name: "ISTS Think Tank" }, sameAs: a.linkedin ? [a.linkedin] : undefined };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <section className="bg-[#0b1a33] text-ivory"><div className="tricolour" aria-hidden="true" /><Container className="grid items-center gap-8 py-12 sm:grid-cols-[260px_1fr]">
      {a.photo_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.photo_url} alt={`Portrait of ${a.name}`} width={260} height={325} className="mx-auto w-56 rounded-xl object-cover ring-4 ring-[#e6c46a] sm:w-full" />}
      <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#e6c46a]"><Link href="/advisors" className="text-[#e6c46a] no-underline">Strategic Advisors</Link></p>
        <h1 className="mt-2 font-serif text-4xl text-ivory sm:text-5xl">{a.name}</h1>{a.honours && <p className="mt-1 text-lg font-semibold text-[#e6c46a]">{a.honours}</p>}
        {a.designation && <p className="mt-3 text-lg text-ivory/90">{a.designation}</p>}
        {a.effective_from && <p className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#b8913a] to-[#e6c46a] px-4 py-1.5 text-sm font-bold text-[#0b1a33]">{up ? "Joining" : "Strategic Advisor since"} {effectiveLabel(a.effective_from)}</p>}
        {a.linkedin && <p className="mt-4"><a href={a.linkedin} target="_blank" rel="noopener noreferrer nofollow me" className="text-[#e6c46a]">LinkedIn profile</a></p>}</div></Container></section>
    <Section tone="white"><div className="mx-auto max-w-3xl">
      {a.bio && <p className="font-serif text-xl leading-relaxed">{a.bio}</p>}
      {a.focus.length > 0 && <div className="mt-6"><h2 className="text-lg">Areas of counsel</h2><p className="mt-2 flex flex-wrap gap-2">{a.focus.map((f) => <span key={f} className="rounded-full border border-[#b8913a]/60 bg-[#fbf6e8] px-3 py-1 text-sm">{f}</span>)}</p></div>}
      {a.announcement_url && <figure className="mt-8 overflow-hidden rounded-xl border border-line">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.announcement_url} alt={`Appointment announcement for ${fullName(a)}`} width={1000} height={1000} loading="lazy" className="h-auto w-full" /></figure>}
      {work && <div className="mt-10"><h2 className="text-2xl">Articles by {a.name}</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{work.articles.map((x) => <Card key={x.slug} href={`/articles/${x.slug}`}><h3 className="text-lg">{x.title}</h3><p className="mt-2 text-sm text-slate">{x.excerpt}</p><p className="mt-2 text-xs text-slate">{fmtDate(x.published_at)}</p></Card>)}</div></div>}
      <p className="mt-10 text-xs text-slate">Strategic Advisors lend their experience and counsel in a personal capacity. Views expressed are their own.</p>
      <p className="mt-4"><Link href="/advisors">← All Strategic Advisors</Link></p>
    </div></Section></>);
}
