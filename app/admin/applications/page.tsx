import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { STATUSES } from "@/lib/status";
import { FORM_LIST } from "@/lib/forms";
export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };
export default async function Apps({ searchParams }: { searchParams: Promise<{ status?: string; kind?: string; q?: string }> }) {
  const s = await requireStaff("applications"); const { status = "", kind = "", q = "" } = await searchParams;
  let query = supabaseAdmin().from("programme_applications").select("id,reference,kind,applicant_name,organisation,status,created_at,ack_email_status").order("created_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status); if (kind) query = query.eq("kind", kind);
  if (q) query = query.or(`reference.ilike.%${q.replace(/[%,()]/g, "")}%,applicant_name.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data } = await query;
  // Reviewers only see assigned applications.
  let rows = data ?? [];
  if (s.roles.every((r) => r === "reviewer")) { const { data: mine } = await supabaseAdmin().from("application_reviews").select("application_id").eq("reviewer_id", s.id); const ids = new Set((mine ?? []).map((m) => m.application_id)); rows = rows.filter((r) => ids.has(r.id)); }
  return (
    <div><h1 className="text-3xl">Applications</h1>
      <form className="mt-4 flex flex-wrap gap-3" role="search"><input name="q" defaultValue={q} placeholder="Reference or name" className="rounded-md border border-slate/50 bg-white px-3 py-2" aria-label="Search" />
        <select name="status" defaultValue={status} aria-label="Status" className="rounded-md border border-slate/50 bg-white px-3 py-2"><option value="">All statuses</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
        <select name="kind" defaultValue={kind} aria-label="Type" className="rounded-md border border-slate/50 bg-white px-3 py-2"><option value="">All types</option>{FORM_LIST.map((f) => <option key={f.kind} value={f.kind}>{f.title}</option>)}</select><button className="min-h-10 rounded-md bg-navy px-4 text-ivory">Filter</button></form>
      <ul className="mt-4 space-y-3">{rows.map((r) => (
        <li key={r.id}><Link href={`/admin/applications/${r.id}`} className="block rounded-lg border border-line bg-paper p-4 no-underline hover:border-navy-2">
          <span className="flex flex-wrap items-center justify-between gap-2"><strong className="text-navy">{r.reference}</strong><span className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold">{r.status}</span></span>
          <span className="mt-1 block text-lg font-semibold text-ink">{r.applicant_name}{r.organisation ? `, ${r.organisation}` : ""}</span>
          <span className="mt-1 block text-sm text-slate">{r.kind} · {new Date(r.created_at).toLocaleDateString("en-IN")} · Open →</span>
        </Link></li>))}</ul>
      {!rows.length && <p className="mt-4 rounded-lg border border-line bg-paper p-6 text-center text-slate">No applications match.</p>}</div>
  );
}
