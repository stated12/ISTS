import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Strategic Advisors" };
export default async function AdvisorsAdmin() {
  await requireStaff("people"); const { data, error } = await supabaseAdmin().from("advisors").select("id,name,designation,status,sort_order,effective_from").order("sort_order");
  return (<div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">Strategic Advisors</h1><Link href="/admin/advisors/new" className="rounded-md bg-navy px-4 py-2.5 font-semibold text-ivory no-underline">Add an advisor</Link></div>
    <p className="text-sm text-slate">Published advisors appear on the Advisors page and the homepage, and in the author list when you add or write articles.</p>
    {error && <p role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">Run SQL part 28 to enable this page.</p>}
    <div className="overflow-x-auto rounded-lg border border-line bg-paper"><table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate"><tr><th className="p-3">Name</th><th className="p-3">Designation</th><th className="p-3">Status</th><th className="p-3">Effective</th></tr></thead>
      <tbody>{(data ?? []).map((a: any) => <tr key={a.id} className="border-t border-line"><td className="p-3"><Link href={`/admin/advisors/${a.id}`} className="font-semibold">{a.name}</Link></td><td className="p-3">{a.designation}</td><td className="p-3">{a.status}</td><td className="p-3">{a.effective_from ?? "–"}</td></tr>)}</tbody></table></div></div>);
}
