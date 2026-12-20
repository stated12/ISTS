import { PageHeader, Section, Card, Button, Notice, Empty } from "@/components/ui";
import { getListings } from "@/lib/data";
import { INVESTOR_DISCLAIMER } from "@/lib/content/investors";
export const revalidate = 300;
export const metadata = { title: "Technology submissions", description: "Reviewed technology submissions listed with the submitter's consent, and how to submit." };
export default async function Submissions() {
  const list = await getListings();
  return (<><PageHeader eyebrow="Investors" title="Technology submissions" lead="Companies and researchers submit a publicly documented technology. After a completeness check and a foundational review, a summary may be listed here, only with the submitter's written consent." />
    <Section tone="white">
      <div className="mb-8 flex flex-wrap gap-3"><Button href="/collaborate/technology-submission?role=company&from=/investors/submissions">Submit a technology</Button><Button href="/investors/diligence" variant="ghost">Diligence framework</Button></div>
      {list.length ? <div className="grid gap-4 sm:grid-cols-2">{list.map((l) => <Card key={l.slug}><p className="text-xs font-semibold uppercase tracking-wide text-gold-ink">{l.sector}{l.stage ? ` · ${l.stage}` : ""}</p><h2 className="mt-1 text-lg">{l.title}</h2>{l.organisation && <p className="text-sm font-semibold">{l.organisation}</p>}<p className="mt-2 text-sm text-slate">{l.summary}</p>{l.seeking && <p className="mt-2 text-sm"><strong>Seeking:</strong> {l.seeking}</p>}</Card>)}</div>
        : <Empty title="No reviewed submissions are listed yet" body="We do not list unreviewed or unconsented entries and we do not invent examples. Submit a technology to begin the review." action={<Button href="/collaborate/technology-submission?role=company&from=/investors/submissions">Submit a technology</Button>} />}
      <div className="mt-10 space-y-3 text-sm text-slate"><h2 className="text-xl text-ink">How it works</h2><ol className="list-decimal space-y-1 pl-5"><li>You submit a publicly documented technology with a short summary.</li><li>We check completeness and send an acknowledgement.</li><li>A foundational evidence review is done. It is not a certification or procurement endorsement.</li><li>If you agree in writing, a public summary is listed here. Investors then contact us, and any introduction happens only if both sides agree.</li></ol></div>
      <div className="mt-8"><Notice tone="warn">{INVESTOR_DISCLAIMER} Do not submit classified, export-controlled or confidential material.</Notice></div>
    </Section></>);
}
