import { notFound } from "next/navigation";
import { PageHeader, Section, Card, Notice, Button, Empty } from "@/components/ui";
import { SITE, PRINCIPLES } from "@/lib/content/site";
import { BODIES, ANNOUNCE } from "@/lib/content/governance";

const PAGES = ["mission-vision", "governance", "ethics-independence", "annual-reports"];
export function generateStaticParams() { return PAGES.map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return { title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) }; }

export default async function AboutSub({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!PAGES.includes(slug)) notFound();
  if (slug === "mission-vision") return (<><PageHeader eyebrow="About" title="Mission and vision" /><Section tone="white"><div className="prose-ists"><h2>Mission</h2><p>{SITE.mission}</p><h2>Vision</h2><p>{SITE.vision}</p><h2>Principles</h2><ul>{PRINCIPLES.map((p) => <li key={p}>{p}</li>)}</ul></div></Section></>);
  if (slug === "governance") return (
    <><PageHeader eyebrow="About" title="Governance" lead="The Institute is designed around role-based councils and committees. Names are published only after written consent and verification of designation and affiliation." />
      <Section tone="white"><Notice tone="warn">Governance bodies are being constituted. Status: {ANNOUNCE.toLowerCase()}. No appointments are implied by this page.</Notice>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">{BODIES.map((b) => <Card key={b.slug}><h2 className="text-lg">{b.name}</h2><p className="mt-2 text-sm text-slate">{b.role}</p><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-gold-ink">{ANNOUNCE}</p></Card>)}</div>
        <div className="mt-8"><Button href="/people" variant="ghost">People directory</Button></div></Section></>);
  if (slug === "ethics-independence") return (<><PageHeader eyebrow="About" title="Ethics and independence" lead="The limits the Institute places on its own work, and how it stays accountable." /><Section tone="white"><div className="prose-ists"><p>{SITE.trust}</p><ul><li>Funding, sponsorship, conflicts of interest and relevant affiliations are disclosed.</li><li>No classified, export-controlled, personal or unlawfully obtained material is solicited, stored or published.</li><li>Dual-use work is screened and declined where it would facilitate harm.</li><li>Errors are corrected visibly, and a right of reply is available.</li></ul><p>Read the full <a href="/legal/research-ethics">Research Ethics and Safeguards</a> and <a href="/legal/editorial-policy">Editorial Policy and Corrections</a>.</p></div></Section></>);
  return (<><PageHeader eyebrow="About" title="Annual reports" /><Section tone="white"><Empty title="No annual report yet" body="The Institute has not yet completed a reporting year. Annual reports, including financial statements and conflict-of-interest summaries, will be published here once available." /></Section></>);
}
