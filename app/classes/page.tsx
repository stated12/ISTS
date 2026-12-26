import Link from "next/link";
import { PageHeader, Section, Button, Card, Badge, Notice } from "@/components/ui";
import { AdvisorCard } from "@/components/AdvisorCard";
import { getAdvisors } from "@/lib/data";
import { MBA_WEEKS } from "@/lib/content/courses";
export const revalidate = 300;
export const metadata = { title: "Classroom programmes: admissions open", description: "Classes begin 12 January 2027 in Delhi, Gurgaon, Noida and Ahmedabad. Lectures by senior veterans and experts. Apply now." };
const CITIES = [
  { c: "Delhi", d: "Central and South Delhi batches" }, { c: "Gurgaon", d: "Delhi NCR, Haryana" },
  { c: "Noida", d: "Delhi NCR, Uttar Pradesh" }, { c: "Ahmedabad", d: "Gujarat" },
];
const TRACKS = [
  { t: "Defence MBA Starter Programme", b: "The 12-week programme taught in the classroom: economics, strategy, procurement, industry, logistics, innovation, leadership, law, finance, business development, risk and a capstone.", q: "mba" },
  { t: "Strategic Learning Programmes", b: "Short structured programmes on national security, technology and strategy for professionals and institutions.", q: "learning" },
  { t: "Courses and certifications", b: "Our free online courses with in-person guidance, discussion and assessment support.", q: "courses" },
  { t: "Young Strategic Thinkers Fellowship", b: "For young people who want to build a career in strategy, security and technology. Details are shared with applicants.", q: "fellowship" },
];
export default async function Classes() {
  const adv = await getAdvisors();
  return (<><PageHeader eyebrow="Admissions open · Classes begin 12 January 2027" title="Classroom programmes in Delhi, Gurgaon, Noida and Ahmedabad" lead="Learn defence, security and technology management in person, from senior veterans and practitioners. Building knowledge. Strengthening capabilities. Securing our future." />
    <Section tone="white"><div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-3"><Button href="/collaborate/admissions">Apply for admission</Button><Button href="/programmes/defence-mba" variant="ghost">See the 12-week curriculum</Button></div>
      <p className="mt-4 text-sm text-slate">Applications are open now. First classes: <strong>12 January 2027</strong>.</p>
      <h2 className="mt-10 text-3xl">Four cities</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{CITIES.map((x) => <Link key={x.c} href={`/collaborate/admissions?city=${x.c.toLowerCase()}`} className="rounded-xl border border-line bg-ivory p-4 hover:border-gold"><h3 className="text-xl">{x.c}</h3><p className="mt-1 text-sm text-slate">{x.d}</p><p className="mt-3 text-sm font-semibold text-navy">Apply for {x.c} →</p></Link>)}</div>
      <p className="mt-3 text-sm text-slate">Venue, batch timings and fees for each city are shared with applicants once your application is received.</p>
      <h2 className="mt-12 text-3xl">What you can study</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{TRACKS.map((x) => <Card key={x.t} href={`/collaborate/admissions?interest=${x.q}`}><h3 className="text-xl">{x.t}</h3><p className="mt-2 text-sm text-slate">{x.b}</p><p className="mt-3 text-sm font-semibold text-navy">Apply →</p></Card>)}</div>
      <h2 className="mt-12 text-3xl">Taught by senior leaders</h2>
      <p className="mt-2">Lectures and mentoring come from senior veterans, including generals of the Indian Army, and subject experts, led by the Education &amp; Capacity Building Council chaired by Lt Gen Anil Malik. The session-wise faculty plan for each city is shared with enrolled students.</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{adv.map((a) => <AdvisorCard key={a.slug} a={a} />)}</div>
      <h2 className="mt-12 text-3xl">The Defence MBA Starter curriculum</h2>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">{MBA_WEEKS.map((w) => <li key={w.slug} className="rounded border border-line p-3 text-sm"><span className="font-semibold text-navy">{w.title}</span></li>)}</ol>
      <h2 className="mt-12 text-3xl">How admission works</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5"><li>Fill the short application form. It takes about three minutes.</li><li>We contact you on the phone or WhatsApp number you give, to confirm your batch, city, venue, timings and fees.</li><li>Complete enrolment and join the first class on 12 January 2027.</li></ol>
      <div className="mt-8"><Button href="/collaborate/admissions">Apply for admission</Button></div>
      <div className="mt-10"><Notice tone="info">Classroom programmes are educational. Certificates record completion and are not university degrees or government accreditation. No payment is taken on this website. Seats, fees and venues are confirmed to applicants directly.</Notice></div>
    </div></Section></>);
}
