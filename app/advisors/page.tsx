import Link from "next/link";
import { Section, Container, Button } from "@/components/ui";
import { AdvisorCard } from "@/components/AdvisorCard";
import { getAdvisors, getAuthorSlugsWithArticles } from "@/lib/data";
import { isUpcoming, effectiveLabel, fullName } from "@/lib/content/advisors";
export const revalidate = 300;
export const metadata = { title: "Strategic Advisors", description: "The distinguished leaders who counsel ISTS Think Tank on strategic research, policy dialogue and responsible technology for a safer, stronger India." };
export default async function Advisors() {
  const [list, withArticles] = await Promise.all([getAdvisors(), getAuthorSlugsWithArticles()]);
  const announced = list.filter((a) => a.announcement_url);
  const ld = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Person", name: fullName(a), jobTitle: a.designation ?? "Strategic Advisor", image: a.photo_url, url: `/advisors/${a.slug}` } })) };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <section className="relative overflow-hidden bg-[#0b1a33] text-ivory"><div className="tricolour" aria-hidden="true" />
      <Container className="py-14 text-center sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#e6c46a]">ISTS Think Tank</p>
        <h1 className="mt-3 font-serif text-4xl text-ivory sm:text-6xl">Our Strategic Advisors</h1>
        <div className="mx-auto mt-5 h-0.5 w-28 bg-gradient-to-r from-transparent via-[#e6c46a] to-transparent" aria-hidden="true" />
        <p className="mx-auto mt-6 max-w-3xl font-serif text-xl italic leading-relaxed text-ivory/90">We are honoured to be guided by distinguished leaders whose experience in defence, security and public service strengthens our mission of strategic research, policy dialogue and responsible technology, for a safer, stronger and more resilient India.</p>
      </Container></section>
    <Section tone="white">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => <AdvisorCard key={a.slug} a={a} hasArticles={withArticles.has(a.slug)} />)}</div>
      <p className="mx-auto mt-8 max-w-3xl text-center text-xs text-slate">Strategic Advisors lend their experience and counsel in a personal capacity. Views expressed in their articles and statements are their own and do not represent any organisation they are or have been associated with.</p>
    </Section>
    {announced.length > 0 && <Section>
      <h2 className="text-center font-serif text-3xl">Appointment announcements</h2>
      <p className="mx-auto mt-2 max-w-2xl text-center text-slate">With gratitude and pride, the Institute welcomes its newest Strategic Advisors.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">{announced.map((a) => <figure key={a.slug} className="overflow-hidden rounded-xl border border-line bg-paper shadow-sm">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.announcement_url!} alt={`Appointment announcement: ${fullName(a)} as Strategic Advisor, ISTS Think Tank${a.effective_from ? `, effective ${effectiveLabel(a.effective_from)}` : ""}`} width={1000} height={1000} loading="lazy" className="h-auto w-full" /><figcaption className="p-4 text-center text-sm"><strong>{a.name}</strong>{a.effective_from && <><br /><span className="text-slate">{isUpcoming(a) ? "Effective from" : "Since"} {effectiveLabel(a.effective_from)}</span></>}</figcaption></figure>)}</div>
    </Section>}
    <Section tone="white"><div className="text-center"><h2 className="font-serif text-2xl">Read our advisors&apos; writing</h2><p className="mt-2 text-slate">Analysis and commentary on security, technology and policy.</p><div className="mt-4 flex flex-wrap justify-center gap-3"><Button href="/articles">Articles</Button><Button href="/about/governance" variant="ghost">Governance</Button></div></div></Section>
  </>);
}
