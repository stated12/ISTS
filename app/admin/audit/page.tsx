import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Audit log" };
export default async function Audit({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireStaff("audit"); const { q = "" } = await searchParams;
  let query = supabaseAdmin().from("audit_logs").select("*").order("at", { ascending: false }).limit(300);
  if (q) query = query.ilike("action", `%${q.replace(/[%,]/g, "")}%`);
  const { data } = await query;
  return (<div><h1 className="text-3xl">Audit log</h1><p className="text-sm text-slate">Append-only. Records sign-ins, role changes, publication approvals, application decisions and sensitive admin actions.</p>
    <form className="mt-3" role="search"><input name="q" defaultValue={q} placeholder="Filter by action, e.g. auth. or role." aria-label="Filter" className="rounded-md border border-slate/50 bg-white px-3 py-2" /></form>
    <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-paper"><table className="w-full text-left text-xs"><thead className="bg-ivory uppercase text-slate"><tr><th className="p-2">When</th><th className="p-2">Who</th><th className="p-2">Action</th><th className="p-2">Resource</th><th className="p-2">IP</th></tr></thead>
      <tbody>{(data ?? []).map((l) => <tr key={l.id} className="border-t border-line"><td className="p-2 whitespace-nowrap">{new Date(l.at).toLocaleString("en-IN")}</td><td className="p-2">{l.actor_email ?? "system"}</td><td className="p-2">{l.action}</td><td className="p-2">{l.resource} {l.resource_id}</td><td className="p-2">{l.ip}</td></tr>)}</tbody></table>{!(data ?? []).length && <p className="p-6 text-center text-slate">No entries.</p>}</div></div>);
}
