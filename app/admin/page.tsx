import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaff, getStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/rbac";
import { STATUSES } from "@/lib/status";
export const dynamic = "force-dynamic";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const who = await getStaff(); if (!who) redirect("/admin/login");
  if (!can(who.roles, "dashboard", "read")) redirect(can(who.roles, "articles", "read") ? "/admin/articles" : can(who.roles, "applications", "read") ? "/admin/applications" : "/admin/login");
  const s = await requireStaff("dashboard"); const { denied } = await searchParams;
  const db = supabaseAdmin();
  const [apps, pubs, ev, notes, logs] = await Promise.all([
    can(s.roles, "applications", "read") ? db.from("programme_applications").select("status") : Promise.resolve({ data: [] as { status: string }[] }),
    can(s.roles, "publications", "read") ? db.from("publications").select("status") : Promise.resolve({ data: [] as { status: string }[] }),
    can(s.roles, "events", "read") ? db.from("events").select("title,starts_at,slug").eq("status", "published").gte("starts_at", new Date().toISOString()).order("starts_at").limit(5) : Promise.resolve({ data: [] as { title: string; starts_at: string; slug: string }[] }),
    db.from("admin_notifications").select("kind,message,created_at").eq("read", false).order("created_at", { ascending: false }).limit(8),
    can(s.roles, "audit", "read") ? db.from("audit_logs").select("at,actor_email,action,resource").order("at", { ascending: false }).limit(8) : Promise.resolve({ data: [] as { at: string; actor_email: string; action: string; resource: string }[] }),
  ]);
  const count = (rows: { status: string }[] | null, st: string) => (rows ?? []).filter((r) => r.status === st).length;
  const pending = count(apps.data, "Submitted") + count(apps.data, "Completeness Review");
  const needApproval = count(pubs.data, "in_review") + count(pubs.data, "approved");
  return (
    <div className="space-y-8">
      <h1 className="text-3xl">Dashboard</h1>
      {denied && <p role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">Your role does not have access to that area.</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Applications awaiting action" value={pending} href="/admin/applications" /><Stat label="Publications awaiting approval" value={needApproval} href="/admin/content/publications" /><Stat label="Unread notifications" value={notes.data?.length ?? 0} />
      </div>
      {(apps.data?.length ?? 0) > 0 && <div><h2 className="text-xl">Submissions by status</h2><ul className="mt-2 grid gap-2 sm:grid-cols-3">{STATUSES.filter((x) => count(apps.data, x)).map((x) => <li key={x} className="rounded border border-line bg-paper px-3 py-2 text-sm">{x}: <strong>{count(apps.data, x)}</strong></li>)}</ul></div>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Upcoming events">{ev.data?.length ? ev.data.map((e: any) => <li key={e.slug}>{e.title}, {new Date(e.starts_at).toLocaleDateString("en-IN")}</li>) : <li className="text-slate">None scheduled.</li>}</Panel>
        <Panel title="Notifications">{notes.data?.length ? notes.data.map((n: any, i: number) => <li key={i}>{n.message}</li>) : <li className="text-slate">Nothing new.</li>}</Panel>
        {logs.data && <Panel title="Recent admin activity">{logs.data.length ? logs.data.map((l: any, i: number) => <li key={i}><span className="text-slate">{new Date(l.at).toLocaleString("en-IN")}</span> {l.actor_email ?? "system"} {l.action}</li>) : <li className="text-slate">No activity yet.</li>}</Panel>}
      </div>
    </div>
  );
}
function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = <><p className="text-3xl font-bold text-navy">{value}</p><p className="text-sm text-slate">{label}</p></>;
  return href ? <Link href={href} className="rounded-lg border border-line bg-paper p-4 no-underline">{body}</Link> : <div className="rounded-lg border border-line bg-paper p-4">{body}</div>;
}
function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-lg border border-line bg-paper p-4"><h2 className="text-lg">{title}</h2><ul className="mt-2 space-y-1 text-sm">{children}</ul></section>; }
