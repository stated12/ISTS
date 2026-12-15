import { notFound } from "next/navigation";
import { PageHeader, Section, Notice, Badge } from "@/components/ui";
import { EventRegister } from "@/components/EventRegister";
import { getEvent } from "@/lib/data";
export const revalidate = 120;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const e = await getEvent((await params).slug); return e ? { title: e.title, description: e.purpose } : {}; }
export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getEvent((await params).slug); if (!e) notFound();
  const when = new Date(e.startsAt).toLocaleString("en-IN", { dateStyle: "full", timeStyle: "short", timeZone: e.timezone }) + ` (${e.timezone})`;
  const open = e.status === "published" && new Date(e.startsAt).getTime() > Date.now();
  const ld = { "@context": "https://schema.org", "@type": "Event", name: e.title, startDate: e.startsAt, endDate: e.endsAt ?? undefined, description: e.purpose, eventStatus: e.status === "cancelled" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled" };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <PageHeader eyebrow="Event" title={e.title} lead={e.purpose}><div className="mt-4 flex gap-2"><Badge tone="gold">{e.status}</Badge></div></PageHeader>
    <Section tone="white"><div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="prose-ists">{e.status === "cancelled" && <Notice tone="error">This event has been cancelled.</Notice>}
        <h2>When and where</h2><p>{when}</p><p>{e.venue ? `Venue: ${e.venue}` : ""}{e.onlineLink ? ` Online: ${e.onlineLink}` : ""}</p>
        {e.agenda && <><h2>Agenda</h2><p style={{ whiteSpace: "pre-line" }}>{e.agenda}</p></>}
        {e.speakers.length > 0 && <><h2>Speakers (confirmed, with consent)</h2><ul>{e.speakers.map((s) => <li key={s.name}>{s.name}{s.affiliation ? `, ${s.affiliation}` : ""}</li>)}</ul></>}
        {e.accessibility && <><h2>Accessibility</h2><p>{e.accessibility}</p></>}
        {e.cancellation && <><h2>Cancellation</h2><p>{e.cancellation}</p></>}
        {e.registrationTerms && <><h2>Registration terms</h2><p>{e.registrationTerms}</p></>}
        {e.resources.length > 0 && <><h2>Post-event resources</h2><ul>{e.resources.map((r) => <li key={r.title}>{r.url ? <a href={r.url}>{r.title}</a> : r.title}</li>)}</ul></>}
      </div>
      <aside>{open ? <div className="rounded-lg border border-line bg-ivory p-5"><h2 className="text-xl">Register</h2><div className="mt-4"><EventRegister slug={e.slug} privacy={e.privacy ?? ""} /></div></div> : <Notice>Registration is closed.</Notice>}</aside></div></Section></>);
}
