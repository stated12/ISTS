import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { allowedNext, type Status } from "@/lib/status";
import { can } from "@/lib/rbac";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { changeStatus, saveNotes, assignReviewer } from "../../actions";
import { DocLink } from "./DocLink";
import { submitReview } from "../../growth-actions";
export const dynamic = "force-dynamic";
export default async function App({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireStaff("applications"); const { id } = await params; const db = supabaseAdmin();
  const { data: a } = await db.from("programme_applications").select("*").eq("id", id).single(); if (!a) notFound();
  const [{ data: hist }, { data: docs }, { data: revs }, { data: reviewerRoles }] = await Promise.all([
    db.from("application_status_history").select("*").eq("application_id", id).order("created_at"), db.from("application_documents").select("*").eq("application_id", id),
    db.from("application_reviews").select("*").eq("application_id", id), db.from("user_role_assignments").select("user_id").eq("role", "reviewer")]);
  // A reviewer may only open an application assigned to them.
  if (s.roles.every((r) => r === "reviewer") && !(revs ?? []).some((r) => r.reviewer_id === s.id)) notFound();
  const names: Record<string, string> = {};
  for (const r of reviewerRoles ?? []) { const { data } = await db.auth.admin.getUserById(r.user_id); names[r.user_id] = data.user?.email ?? r.user_id; }
  const writable = can(s.roles, "applications", "write"); const next = allowedNext(a.status as Status);
  return (
    <div className="space-y-8"><div><p className="text-sm text-slate">{a.kind}</p><h1 className="text-3xl">{a.reference}</h1><p className="mt-1">Status: <strong>{a.status}</strong>. Acknowledgement email: {a.ack_email_status}.</p>
        <p className="mt-2 text-sm"><strong>{a.applicant_name}</strong>{a.organisation ? `, ${a.organisation}` : ""} · <a href={`mailto:${a.applicant_email}`}>{a.applicant_email}</a> · {(a.data as any)?.phone && <><a href={`tel:${String((a.data as any).phone).replace(/[^+\d]/g, "")}`}>{(a.data as any).phone}</a> · <a href={`https://wa.me/${String((a.data as any).phone).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a> · </>} Received {new Date(a.created_at).toLocaleString("en-IN")}</p>
        {((a.data as any)?.interest || (a.data as any)?._source) && <p className="mt-2 text-sm">{(a.data as any)?.interest && <><strong>Purpose:</strong> {(a.data as any).interest}</>}{(a.data as any)?._source && <> · <strong>Came from:</strong> {(a.data as any)._source}</>}</p>}</div>
      <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Submission</h2><dl className="mt-3 grid gap-3 sm:grid-cols-2">{Object.entries(a.data as Record<string, string>).map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase text-slate">{k.replace(/_/g, " ")}</dt><dd className="whitespace-pre-line">{v}</dd></div>)}</dl>
        {(docs ?? []).length > 0 && <div className="mt-4"><h3 className="text-lg">Attachments (private)</h3>{docs!.map((d) => <DocLink key={d.id} appId={id} path={d.path} name={d.original_name ?? "file"} />)}</div>}</section>
      {writable && next.length > 0 && <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Change status</h2><ActionForm action={changeStatus} label="Update status"><input type="hidden" name="id" value={id} />
        <div><label htmlFor="to" className="text-sm font-semibold">New status</label><select id="to" name="to" className={inputCls}>{next.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label htmlFor="reason" className="text-sm font-semibold">Reason (required for Clarification, Approved, Declined, Withdrawn, Closed; sent to the applicant)</label><textarea id="reason" name="reason" rows={3} className={inputCls} /></div></ActionForm></section>}
      {(revs ?? []).some((r) => r.reviewer_id === s.id) && <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Your review</h2><p className="text-sm text-slate">Declare any conflict first. Your review is advisory.</p>
        <ActionForm action={submitReview} label="Submit"><input type="hidden" name="id" value={id} />
          <div><label htmlFor="conflict" className="text-sm font-semibold">Conflict of interest</label><select id="conflict" name="conflict" className={inputCls}><option value="">Choose…</option><option value="none">I have no conflict</option><option value="declared">I have a conflict</option></select></div>
          <div><label htmlFor="conflict_notes" className="text-sm font-semibold">If conflicted, describe it</label><textarea id="conflict_notes" name="conflict_notes" rows={2} className={inputCls} /></div>
          <div><label htmlFor="recommendation" className="text-sm font-semibold">Recommendation</label><select id="recommendation" name="recommendation" className={inputCls}><option value="">Choose…</option><option value="advance">Advance</option><option value="hold">Hold / need more information</option><option value="decline">Decline</option></select></div>
          <div><label htmlFor="notes" className="text-sm font-semibold">Reasoning</label><textarea id="notes" name="notes" rows={5} className={inputCls} /></div></ActionForm></section>}
      {writable && <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Reviewers</h2><ul className="mt-2 text-sm">{(revs ?? []).map((r) => <li key={r.id}>{names[r.reviewer_id] ?? r.reviewer_id}: {r.status}{r.conflict_declared === null ? " (conflict not yet declared)" : r.conflict_declared ? " (conflict declared)" : " (no conflict)"}</li>)}{!(revs ?? []).length && <li className="text-slate">None assigned.</li>}</ul>
        <ActionForm action={assignReviewer} label="Assign reviewer" className="mt-3 space-y-3"><input type="hidden" name="id" value={id} /><select name="reviewer" aria-label="Reviewer" className={inputCls}>{Object.entries(names).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></ActionForm></section>}
      {writable && <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Internal notes (never sent to the applicant)</h2><ActionForm action={saveNotes} label="Save notes"><input type="hidden" name="id" value={id} /><textarea name="notes" rows={4} defaultValue={a.internal_notes ?? ""} className={inputCls} aria-label="Internal notes" /></ActionForm></section>}
      <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Decision log</h2><ol className="mt-2 space-y-2 text-sm">{(hist ?? []).map((h) => <li key={h.id}>{new Date(h.created_at).toLocaleString("en-IN")}: {h.from_status ?? "(new)"} to <strong>{h.to_status}</strong> by {h.actor}{h.reason ? `. Reason: ${h.reason}` : ""}</li>)}</ol></section></div>
  );
}
