"use client";
import { useActionState, useState } from "react";
import { login, resetRequest, type Msg } from "../actions";
import { inputCls } from "@/components/admin/ActionForm";

export default function Login() {
  const [s, run, pending] = useActionState(login, {} as Msg);
  const [r, runReset, pendingReset] = useActionState(resetRequest, {} as Msg);
  const [forgot, setForgot] = useState(false);
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl">Admin sign in</h1>
      <p className="mt-2 text-sm text-slate">Authorised staff only. Activity is logged.</p>
      {!forgot ? (
        <form action={run} className="mt-6 space-y-4">
          {s.error && <div role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{s.error}</div>}
          <div><label htmlFor="email" className="text-sm font-semibold">Email</label><input id="email" name="email" type="email" required autoComplete="username" className={inputCls} /></div>
          <div><label htmlFor="password" className="text-sm font-semibold">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className={inputCls} /></div>
          <button disabled={pending} className="min-h-11 w-full rounded-md bg-navy font-semibold text-ivory disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
          <button type="button" onClick={() => setForgot(true)} className="text-sm underline">Forgot password</button>
        </form>
      ) : (
        <form action={runReset} className="mt-6 space-y-4">
          {r.error && <div role="alert" className="rounded-md bg-[#fdecec] p-3 text-sm">{r.error}</div>}{r.notice && <div role="status" className="rounded-md bg-[#e9f6ee] p-3 text-sm">{r.notice}</div>}
          <div><label htmlFor="remail" className="text-sm font-semibold">Email</label><input id="remail" name="email" type="email" required className={inputCls} /></div>
          <button disabled={pendingReset} className="min-h-11 w-full rounded-md bg-navy font-semibold text-ivory">Send reset link</button>
          <button type="button" onClick={() => setForgot(false)} className="text-sm underline">Back to sign in</button>
        </form>
      )}
    </div>
  );
}
