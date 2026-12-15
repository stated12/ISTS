import { PageHeader, Section, Notice } from "@/components/ui";
import { MATURITY } from "@/lib/content/technologies";
import { RefList } from "@/components/ui";
import { R } from "@/lib/content/refs";
export const metadata = { title: "Assessment methodology" };
export default function Method() {
  return (<><PageHeader eyebrow="Technology Observatory" title="Assessment methodology" lead="How profiles are written, how maturity is described and what an assessment is not." />
    <Section tone="white"><div className="prose-ists">
      <h2>What a profile contains</h2><p>Title, summary, category, civilian use cases, high-level security and resilience relevance, maturity band, Indian ecosystem context, policy and safety considerations, known limitations, source references, author and reviewer, last-reviewed date, status and correction history.</p>
      <h2>Maturity bands</h2><ul>{MATURITY.map((m) => <li key={m}>{m}</li>)}</ul>
      <p>A maturity band is a description of evidence, not a guarantee of performance. No band is assigned without evidence. Where evidence is insufficient the profile records &ldquo;Not independently assessed&rdquo;. Field-level overviews, such as those currently published, are not assessed because maturity varies between applications.</p>
      <h2>Evidence</h2><p>We record the environment tested, independent validation, limitations, reproducibility, safety considerations and the gap between demonstration and deployment.</p>
      <h2>What an assessment is not</h2><p>It is not a technical certification, a procurement recommendation, an endorsement or a security clearance. The Institute is not a certification body.</p>
      <h2>Corrections</h2><p>Errors are corrected with a visible notice. To report one, use the <a href="/contact">contact page</a>.</p></div>
      <Notice tone="warn">Foundational overview. Not a technical certification or procurement recommendation.</Notice>
      <RefList refs={[R.iso16290, R.nistAI, R.bis]} title="Method references" /></Section></>);
}
