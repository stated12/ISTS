import { PageHeader, Section, Button, Notice } from "@/components/ui";
import { DILIGENCE, INVESTOR_DISCLAIMER } from "@/lib/content/investors";
export const metadata = { title: "Diligence framework", description: "A twelve-point checklist for examining deep-tech, defence and dual-use investment opportunities." };
export default function Diligence() {
  return (<><PageHeader eyebrow="Investors" title="Diligence framework" lead="Twelve questions to ask before backing a defence, security or dual-use technology company." />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <ol className="space-y-5">{DILIGENCE.map(([t, b], i) => <li key={t}><h2 className="text-xl">{i + 1}. {t}</h2><p className="mt-1 text-slate">{b}</p></li>)}</ol>
      <div className="mt-8 flex flex-wrap gap-3"><Button href="/training/deeptech-due-diligence">Course: due diligence</Button><Button href="/collaborate/investor-briefing" variant="ghost">Request a briefing</Button></div>
      <div className="mt-8"><Notice tone="warn">{INVESTOR_DISCLAIMER}</Notice></div>
    </div></Section></>);
}
