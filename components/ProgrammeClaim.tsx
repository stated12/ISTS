"use client";
import { useActionState } from "react";
import { claimProgramme, type ProgrammeState } from "@/app/actions/programme";

export function ProgrammeClaim() {
  const [s, run, pending] = useActionState(claimProgramme, {} as ProgrammeState);
  const f = "mt-1 w-full rounded border border-line bg-white px-3 py-3 text-base";
  return (
    <form action={run} className="space-y-3">
      <div className="hidden" aria-hidden="true"><label>Company URL<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="block text-sm font-semibold">Name as it should appear<input name="name" autoComplete="name" className={f} required /></label>
      <label className="block text-sm font-semibold">Email used for the weekly certificates<input name="email" type="email" autoComplete="email" className={f} required /></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" className="mt-1 h-5 w-5" /><span>I have read the <a href="/legal/privacy" className="underline">Privacy Notice</a> and consent to my name and email being stored to issue and verify my certificate.</span></label>
      <button disabled={pending} className="min-h-12 w-full rounded bg-navy px-6 font-semibold text-white disabled:opacity-60">{pending ? "Checking…" : "Claim programme certificate"}</button>
      {s.message && <p role="status" className="rounded border border-amber-700 bg-amber-50 p-3 text-sm text-amber-900">{s.message}</p>}
    </form>
  );
}
