import { PageHeader, Section, Card, Badge, Empty, Button } from "@/components/ui";
import { getEvents } from "@/lib/data";
export const revalidate = 120;
export const metadata = { title: "Events" };
const when = (s: string, tz: string) => new Date(s).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: tz }) + ` (${tz})`;
export default async function Events() {
  const all = await getEvents(); const now = Date.now();
  const up = all.filter((e) => e.status === "published" && new Date(e.startsAt).getTime() >= now);
  const past = all.filter((e) => e.status === "completed" || (e.status === "published" && new Date(e.startsAt).getTime() < now));
  return (<><PageHeader eyebrow="Events" title="Events" lead="Participation, speakers and partners are listed only once documented and approved." />
    <Section tone="white">
      <h2 className="text-2xl">Upcoming</h2>
      {up.length ? <div className="mt-4 grid gap-4 sm:grid-cols-2">{up.map((e) => <Card key={e.slug} href={`/events/${e.slug}`}><Badge tone="gold">Upcoming</Badge><h3 className="mt-2 text-xl">{e.title}</h3><p className="mt-1 text-sm text-slate">{when(e.startsAt, e.timezone)}</p><p className="mt-2 text-sm">{e.purpose}</p></Card>)}</div>
        : <div className="mt-4"><Empty title="No events scheduled" body="The Institute has not yet announced an event. Future Security Dialogues will be listed here with agendas and registration once confirmed." action={<Button href="/collaborate/event-participation" variant="ghost">Offer to speak or take part</Button>} /></div>}
      <h2 className="mt-12 text-2xl">Past events, media and recordings</h2>
      {past.length ? <div className="mt-4 grid gap-4 sm:grid-cols-2">{past.map((e) => <Card key={e.slug} href={`/events/${e.slug}`}><h3 className="text-xl">{e.title}</h3><p className="text-sm text-slate">{when(e.startsAt, e.timezone)}</p></Card>)}</div> : <p className="mt-3 text-slate">No past events yet.</p>}
    </Section></>);
}
