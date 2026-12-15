import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { saveTemplate, testEmail } from "../actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };
export default async function Settings() {
  await requireStaff("settings");
  const { data: t } = await supabaseAdmin().from("email_templates").select("*").order("code");
  const env = (k: string) => (process.env[k] ? "set" : "NOT SET");
  const rows: [string, string][] = [["NEXT_PUBLIC_SITE_URL", env("NEXT_PUBLIC_SITE_URL")], ["Supabase URL / anon key", env("NEXT_PUBLIC_SUPABASE_URL") === "set" && env("NEXT_PUBLIC_SUPABASE_ANON_KEY") === "set" ? "set" : "NOT SET"], ["SUPABASE_SERVICE_ROLE_KEY", env("SUPABASE_SERVICE_ROLE_KEY")], ["RESEND_API_KEY", env("RESEND_API_KEY")], ["EMAIL_FROM", env("EMAIL_FROM")], ["ADMIN_BOOTSTRAP_SECRET (should be removed after setup)", env("ADMIN_BOOTSTRAP_SECRET")], ["SENTRY_DSN (optional)", env("SENTRY_DSN")]];
  return (<div className="space-y-8"><h1 className="text-3xl">Settings</h1>
    <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Integration status</h2><ul className="mt-2 text-sm">{rows.map(([k, v]) => <li key={k}>{k}: <strong className={v === "set" ? "" : "text-danger"}>{v}</strong></li>)}</ul>
      <div className="mt-4"><ActionForm action={testEmail} label="Send test email to me"><span className="text-sm text-slate">Sends one message to your own address.</span></ActionForm></div></section>
    <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Email templates</h2><p className="text-sm text-slate">Variables use double braces, for example {"{{reference}}"}.</p>
      {(t ?? []).map((x) => <details key={x.id} className="mt-3 rounded border border-line p-3"><summary className="cursor-pointer font-semibold">{x.code}</summary><ActionForm action={saveTemplate} label="Save template" className="mt-3 space-y-3"><input type="hidden" name="code" value={x.code} /><input name="subject" defaultValue={x.subject} aria-label="Subject" className={inputCls} /><textarea name="body" rows={8} defaultValue={x.body} aria-label="Body" className={inputCls} /></ActionForm></details>)}</section></div>);
}
