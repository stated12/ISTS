"use client";
import { useActionState } from "react";
import { subscribe, type NlState } from "@/app/actions/newsletter";
export function NewsletterForm() {
  const [s, run, pending] = useActionState(subscribe, {} as NlState);
  const f = "mt-1 w-full rounded border border-line bg-white px-3 py-3 text-base";
  return (
    <form action={run} className="space-y-4">
      <div className="hidden" aria-hidden="true"><label>Company URL<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="block text-sm font-semibold">Name (optional)<input name="name" autoComplete="name" className={f} /></label>
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className={f} /></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" required className="mt-1 h-5 w-5" /><span>I agree to receive occasional emails and have read the <a href="/legal/newsletter" className="underline">Newsletter Notice</a> and <a href="/legal/privacy" className="underline">Privacy Notice</a>.</span></label>
      <button disabled={pending} className="min-h-12 w-full rounded bg-navy px-6 font-semibold text-white disabled:opacity-60">{pending ? "Please wait…" : "Subscribe"}</button>
      {s.message && <p role="status" className={`rounded border p-3 text-sm ${s.ok ? "border-green-700 bg-green-50 text-green-900" : "border-red-700 bg-red-50 text-red-900"}`}>{s.message}</p>}
    </form>
  );
}
