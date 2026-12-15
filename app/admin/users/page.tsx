import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ROLES, ROLE_LABEL } from "@/lib/rbac";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { grantRole, revokeRole, disableUser } from "../actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Users & access" };
export default async function Users({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireStaff("users"); const { error } = await searchParams; const db = supabaseAdmin();
  const { data: rows } = await db.from("user_role_assignments").select("*").order("created_at");
  const emails: Record<string, string> = {}; const ids: string[] = [...new Set<string>((rows ?? []).map((r: { user_id: string }) => r.user_id))];
  for (const id of ids) { const { data } = await db.auth.admin.getUserById(id); emails[id] = data.user?.email ?? id; }
  return (
    <div className="space-y-8"><h1 className="text-3xl">Users &amp; access</h1>
      {error && <p role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{error === "last" ? "You cannot remove the last Super Administrator." : "You cannot disable your own account."}</p>}
      <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Assignments</h2><div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate"><tr><th className="p-2">User</th><th className="p-2">Role</th><th className="p-2">Scope</th><th className="p-2" /></tr></thead>
        <tbody>{(rows ?? []).map((r) => <tr key={r.id} className="border-t border-line"><td className="p-2">{emails[r.user_id]}</td><td className="p-2">{ROLE_LABEL[r.role as keyof typeof ROLE_LABEL] ?? r.role}</td><td className="p-2">{r.scope || "all"}</td>
          <td className="flex gap-3 p-2"><form action={revokeRole}><input type="hidden" name="id" value={r.id} /><button className="underline">Revoke</button></form><form action={disableUser}><input type="hidden" name="user_id" value={r.user_id} /><button className="text-danger underline">Disable account</button></form></td></tr>)}</tbody></table></div></section>
      <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Grant a role</h2><p className="text-sm text-slate">New addresses receive an invitation email and set their own password.</p>
        <ActionForm action={grantRole} label="Grant role" className="mt-3 space-y-3"><input name="email" type="email" required placeholder="email@institute-domain" aria-label="Email" className={inputCls} />
          <select name="role" aria-label="Role" className={inputCls}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select><input name="scope" placeholder="Scope, e.g. a division slug (optional)" aria-label="Scope" className={inputCls} /></ActionForm></section></div>
  );
}
