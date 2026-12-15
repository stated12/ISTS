import { PageHeader, Section, Notice } from "@/components/ui";
export const metadata = { title: "Research methods" };
export default function Methods() {
  return (<><PageHeader eyebrow="Research" title="Research methods" lead="How the Institute gathers evidence, states uncertainty and keeps its work safe to publish." />
    <Section tone="white"><div className="prose-ists">
      <h2>Public sources only</h2><p>Research draws on public documents, published studies, official statements, open data and lawfully shared expert input. We do not solicit or use classified, export-controlled or unlawfully obtained information.</p>
      <h2>Transparent sourcing</h2><p>Claims are tied to traceable sources, which are listed with each publication and profile. Where a source cannot be verified we say so, and we do not invent citations.</p>
      <h2>Stating uncertainty</h2><p>Foresight work uses scenarios, ranges and explicit assumptions. Confidence levels and gaps in the evidence are stated alongside conclusions.</p>
      <h2>Review</h2><p>Substantive research receives documented editorial review. Technical claims receive qualified review. Reviewers declare conflicts of interest before starting.</p>
      <h2>Fact, analysis, opinion</h2><p>Publications label the difference between established fact, analysis, opinion, scenario and recommendation.</p>
      <h2>Safeguards</h2><p>Outputs are screened for dual-use risk. We do not publish weapon construction, targeting, evasion, tactical or offensive cyber guidance. See <a href="/legal/research-ethics">Research Ethics and Safeguards</a>.</p>
      <h2>AI assistance</h2><p>Where AI tools are materially used, the publication says so and a named human remains accountable for the content.</p>
    </div><Notice>Methods are described at a high level and will be expanded as the first projects are approved.</Notice></Section></>);
}
