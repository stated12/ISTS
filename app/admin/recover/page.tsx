import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { recover } from "../actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Recover admin access", robots: { index: false } };
export default function Recover() {
  const on = Boolean(process.env.ADMIN_BOOTSTRAP_SECRET && process.env.ADMIN_BOOTSTRAP_EMAIL);
  return (
    <div className="mx-auto max-w-md px-4 py-16"><h1 className="text-3xl">Recover admin access</h1>
      {!on ? <p className="mt-4 rounded-md border-l-4 border-navy-2 bg-[#eaeff7] p-4 text-sm">Recovery is switched off. It needs ADMIN_BOOTSTRAP_SECRET and ADMIN_BOOTSTRAP_EMAIL in the deployment settings.</p> : (
        <><p className="mt-2 text-sm text-slate">Sets a new password for the configured administrator, confirms the email, grants access and tests the sign-in. Needs the one-time secret from your deployment settings. Delete that secret when you are done.</p>
          <div className="mt-6"><ActionForm action={recover} label="Set password and test sign-in">
            <div><label htmlFor="secret" className="text-sm font-semibold">One-time secret</label><input id="secret" name="secret" type="password" required autoComplete="off" className={inputCls} /></div>
            <div><label htmlFor="password" className="text-sm font-semibold">New password (12+ characters, upper, lower, number)</label><input id="password" name="password" type="password" required autoComplete="new-password" className={inputCls} /></div>
            <div><label htmlFor="confirm" className="text-sm font-semibold">Repeat password</label><input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputCls} /></div>
          </ActionForm></div></>)}
    </div>
  );
}
