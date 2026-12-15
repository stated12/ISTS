import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { byKey } from "@/lib/admin/resources";
import { can } from "@/lib/rbac";
export const dynamic = "force-dynamic";
export default async function List({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { resource } = await params; const def = byKey(resource); if (!def) notFound();
  const s = await requireStaff(def.resource); const { saved } = await searchParams;
  const { data, error } = await supabaseAdmin().from(def.table).select("*").order("created_at", { ascending: false }).limit(300);
  return (
    <div><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{def.label}</h1>{can(s.roles, def.resource, "write") && <Link href={`/admin/content/${def.key}/new`} className="rounded-md bg-navy px-4 py-2 font-semibold text-ivory no-underline">New</Link>}</div>
      {saved && <p role="status" className="mt-3 rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">Saved.</p>}{error && <p role="alert" className="mt-3 text-danger">{error.message}</p>}
      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-paper"><table className="w-full text-left text-sm"><thead className="bg-ivory text-xs uppercase text-slate"><tr>{def.cols.map((c) => <th key={c} className="p-3">{c.replace(/_/g, " ")}</th>)}</tr></thead>
        <tbody>{(data ?? []).map((r: any, i: number) => <tr key={r.id} className="border-t border-line">{def.cols.map((c, j) => <td key={c} className="p-3">{j === 0 ? <><Link href={`/admin/content/${def.key}/${r.id}`}>{String(r[c] ?? "(untitled)")}</Link>{def.key === "events" && <> · <Link href={`/admin/events/${r.id}/checkin`}>Check-in</Link></>}</> : String(r[c] ?? "")}</td>)}</tr>)}</tbody></table>
        {!(data ?? []).length && <p className="p-6 text-center text-slate">Nothing here yet.</p>}</div></div>
  );
}
