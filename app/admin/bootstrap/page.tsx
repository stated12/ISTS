import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { bootstrap } from "../actions";
import { adminConfigured } from "@/lib/supabase/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Bootstrap", robots: { index: false } };
export default async function Bootstrap() {
  let closed = false;
  if (!adminConfigured() || !process.env.ADMIN_BOOTSTRAP_SECRET) closed = true;
  else { const { count } = await supabaseAdmin().from("user_role_assignments").select("id", { count: "exact", head: true }).eq("role", "super_admin"); closed = (count ?? 0) > 0; }
  return (
    <div className="mx-auto max-w-md px-4 py-16"><h1 className="text-3xl">First-time setup</h1>
      {closed ? <p className="mt-4 rounded-md border-l-4 border-navy-2 bg-[#eaeff7] p-4 text-sm">Setup is closed. Either it has already been completed, or it is not enabled in this deployment.</p> : (
        <><p className="mt-2 text-sm text-slate">Enter the one-time secret from your deployment settings. An invitation will be sent to the configured administrator email, where you set your own password. No password is ever stored in code.</p>
          <div className="mt-6"><ActionForm action={bootstrap} label="Send invitation"><div><label htmlFor="secret" className="text-sm font-semibold">One-time secret</label><input id="secret" name="secret" type="password" required autoComplete="off" className={inputCls} /></div></ActionForm></div></>)}
    </div>
  );
}
