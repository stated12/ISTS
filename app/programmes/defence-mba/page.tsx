import { PageHeader, Section, Notice, Button } from "@/components/ui";
import { ProgrammeClaim } from "@/components/ProgrammeClaim";
import { MBA_WEEKS } from "@/lib/content/courses";
export const metadata = { title: "Defence MBA Starter Programme: 12 weeks", description: "A free 12-week starter programme in defence and security management: economics, strategy, procurement, industry, logistics, innovation, leadership, law, finance, business development, risk and a capstone." };
export default function DefenceMba() {
  const hours = Math.round(MBA_WEEKS.reduce((n, w) => n + w.minutes, 0) / 60);
  return (<><PageHeader eyebrow="Programme · Free" title="Defence MBA Starter Programme" lead="Twelve weeks, one module a week, covering the management skills behind defence and security careers and businesses, with examples from India and around the world." />
    <Section tone="white"><div className="mx-auto max-w-3xl">
      <p className="text-sm font-semibold text-gold-ink">12 weeks · about {hours} hours of reading and assessments · weekly certificate · programme certificate</p>
      <p className="mt-4">Each week has seven or eight lessons, a world comparison, practice tasks and a final assessment on its own page. Each attempt draws 8 questions at random from a bank, and the pass mark is 80%. Pass all 12 weeks with the same email, then claim the programme certificate below. Week 12 is a capstone decision memo.</p>
      <div className="mt-4"><Notice tone="warn">This is an educational starter programme drafted with AI assistance and pending expert review. It is not an MBA, a degree or an accreditation, and it does not give legal, investment or professional advice.</Notice></div>
      <h2 className="mt-8 text-2xl">The 12 weeks</h2>
      <ol className="mt-4 space-y-3">{MBA_WEEKS.map((w) => (
        <li key={w.slug} className="rounded border border-line p-4"><h3 className="text-lg"><a className="underline" href={`/training/${w.slug}`}>{w.title}</a></h3><p className="mt-1 text-sm text-slate">{w.summary}</p><p className="mt-1 text-xs font-semibold text-gold-ink">About {w.minutes} min · {w.lessons.length} lessons</p></li>))}</ol>
      <div className="mt-6"><Button href={`/training/${MBA_WEEKS[0].slug}`}>Start Week 1</Button></div>
      <section className="mt-10 rounded-xl border border-navy/30 bg-ivory p-5"><h2 className="text-2xl">Claim your programme certificate</h2><p className="mt-2 text-sm">Available once you have passed all 12 weekly assessments with the same email address. The certificate link is sent to that email.</p><div className="mt-4"><ProgrammeClaim /></div></section>
    </div></Section></>);
}
