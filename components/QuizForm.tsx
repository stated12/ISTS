"use client";
import { useActionState } from "react";
import { submitQuiz, type QuizState } from "@/app/actions/quiz";
import type { QuizQ } from "@/lib/content/courses";

export function QuizForm({ slug, items }: { slug: string; items: { id: number; q: QuizQ }[] }) {
  const [s, run, pending] = useActionState(submitQuiz, {} as QuizState);
  const f = "mt-1 w-full rounded border border-line bg-white px-3 py-3 text-base";
  return (
    <form action={run} className="space-y-6">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="ids" value={items.map((x) => x.id).join(",")} />
      <div className="hidden" aria-hidden="true"><label>Company URL<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
      {items.map(({ id, q }, i) => (
        <fieldset key={i} className="rounded border border-line bg-white p-4">
          <legend className="px-1 font-semibold text-navy">{i + 1}. {q.q}</legend>
          <div className="mt-2 space-y-2">{q.options.map((o, j) => (
            <label key={j} className="flex min-h-11 cursor-pointer items-start gap-3 rounded p-2 hover:bg-ivory"><input type="radio" name={`a${id}`} value={j} required className="mt-1 h-5 w-5" /><span>{o}</span></label>))}</div>
        </fieldset>))}
      <div className="rounded border border-line bg-ivory p-4">
        <p className="text-sm font-semibold">To receive a certificate if you pass</p>
        <label className="mt-2 block text-sm font-semibold">Name as it should appear<input name="name" autoComplete="name" className={f} /></label>
        <label className="mt-2 block text-sm font-semibold">Email (your certificate link is sent here)<input name="email" type="email" autoComplete="email" className={f} /></label>
        <label className="mt-3 flex items-start gap-3 text-sm"><input type="checkbox" name="consent" className="mt-1 h-5 w-5" /><span>I have read the <a href="/legal/privacy" className="underline">Privacy Notice</a> and consent to my name and email being stored to issue and verify my certificate.</span></label>
      </div>
      <button disabled={pending} className="min-h-12 w-full rounded bg-navy px-6 font-semibold text-white disabled:opacity-60">{pending ? "Checking…" : "Submit answers"}</button>
      {s.message && <p role="status" className={`rounded border p-3 text-sm ${s.score && /passed/.test(s.message) ? "border-green-700 bg-green-50 text-green-900" : "border-amber-700 bg-amber-50 text-amber-900"}`}>{s.message}</p>}
    </form>
  );
}
