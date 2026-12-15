import { PageHeader, Section, Button } from "@/components/ui";
import { PRINCIPLES, SITE } from "@/lib/content/site";
export const metadata = { title: "About the Institute", description: "An independent, research-led institution examining technologies, policies and partnerships shaping defence, internal security and national resilience." };
export default function About() {
  return (
    <>
      <PageHeader eyebrow="About" title="An independent, research-led institution." lead={SITE.positioning} />
      <Section tone="white">
        <div className="prose-ists">
          <h2>Independence and public trust</h2><p>{SITE.trust}</p>
          <p>{SITE.notAgency}</p>
          <h2>Operating principles</h2><ul>{PRINCIPLES.map((p) => <li key={p}>{p}</li>)}</ul>
          <p className="text-sm text-slate">{SITE.nameStatus}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><Button href="/about/mission-vision">Mission &amp; vision</Button><Button href="/about/governance" variant="ghost">Governance</Button><Button href="/legal/research-ethics" variant="ghost">Research ethics</Button></div>
      </Section>
    </>
  );
}
