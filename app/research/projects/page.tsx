import { PageHeader, Section, Empty, Button } from "@/components/ui";
import { supabasePublic } from "@/lib/supabase/public";
export const revalidate = 300;
export const metadata = { title: "Research projects" };
export default async function Projects() {
  const db = supabasePublic(); let list: { id: string; title: string; summary: string | null; status: string }[] = [];
  if (db) { try { const { data } = await db.from("research_projects").select("id,title,summary,status").eq("visibility", "public"); list = data ?? []; } catch {} }
  return (<><PageHeader eyebrow="Research" title="Projects" lead="Projects appear here only after approval for public listing." />
    <Section tone="white">{list.length ? <ul className="space-y-4">{list.map((p) => <li key={p.id} className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">{p.title}</h2><p className="mt-1 text-sm text-slate">Status: {p.status}</p><p className="mt-2">{p.summary}</p></li>)}</ul>
      : <Empty title="No public projects yet" body="The Institute has not yet announced a research project. If you would like to propose one, register as a researcher or contact us." action={<Button href="/collaborate/researcher">Register as a researcher</Button>} />}</Section></>);
}
