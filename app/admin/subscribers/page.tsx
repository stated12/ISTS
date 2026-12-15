import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { sendCampaign } from "../growth-actions";
export const dynamic = "force-dynamic";
export default async function Subs() {
  await requireStaff("news", "write"); const db = supabaseAdmin();
  const [{ data: subs }, { data: camps }] = await Promise.all([db.from("subscribers").select("email,name,status,created_at").order("created_at", { ascending: false }).limit(300), db.from("newsletter_campaigns").select("subject,recipients,failed,created_at").order("created_at", { ascending: false }).limit(20)]);
  const n = (st: string) => (subs ?? []).filter((x) => x.status === st).length;
  return (<div className="space-y-8"><h1 className="text-3xl">Newsletter</h1>
    <p className="text-sm">Active {n("active")} · Pending {n("pending")} · Unsubscribed {n("unsubscribed")} · <a href="/admin/subscribers/export" className="underline">Export CSV (active)</a></p>
    <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Send a campaign</h2><p className="text-sm text-slate">Goes only to confirmed subscribers, each with their own unsubscribe link. Plain text.</p>
      <ActionForm action={sendCampaign} label="Send now"><div><label htmlFor="subject" className="text-sm font-semibold">Subject</label><input id="subject" name="subject" required className={inputCls} /></div>
        <div><label htmlFor="body" className="text-sm font-semibold">Body</label><textarea id="body" name="body" rows={10} required className={inputCls} /></div>
        <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" className="h-5 w-5" /> Send to all active subscribers</label></ActionForm></section>
    <section><h2 className="text-xl">Past campaigns</h2><ul className="mt-2 text-sm">{(camps ?? []).map((c, i) => <li key={i}>{new Date(c.created_at).toLocaleDateString("en-IN")}: {c.subject} ({c.recipients} sent, {c.failed} failed)</li>)}{!camps?.length && <li>None yet.</li>}</ul></section>
    <section><h2 className="text-xl">Subscribers</h2><ul className="mt-2 text-sm">{(subs ?? []).map((x, i) => <li key={i}>{x.email} · {x.status}</li>)}</ul></section></div>);
}
