import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { setPassword } from "../actions";
export const metadata = { title: "Set password" };
export default function SetPassword() {
  return (
    <div className="mx-auto max-w-md px-4 py-16"><h1 className="text-3xl">Set your password</h1>
      <p className="mt-2 text-sm text-slate">At least 12 characters, with upper-case, lower-case and a number. Do not reuse a password from anywhere else.</p>
      <div className="mt-6"><ActionForm action={setPassword} label="Set password">
        <div><label htmlFor="password" className="text-sm font-semibold">New password</label><input id="password" name="password" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></div>
        <div><label htmlFor="confirm" className="text-sm font-semibold">Confirm password</label><input id="confirm" name="confirm" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></div>
      </ActionForm></div></div>
  );
}
