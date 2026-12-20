"use client";
import { useActionState } from "react";
import { submitForm, type FormState } from "@/app/actions/forms";
import type { FormDef } from "@/lib/forms";

const init: FormState = { ok: false };
const cls = "mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 text-base focus:border-navy";

export function ApplyForm({ form, consent, defaults = {} }: { form: FormDef; consent: string; defaults?: Record<string, string> }) {
  const [state, action, pending] = useActionState(submitForm, init);
  if (state.ok && state.reference) {
    return (
      <div role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-5">
        <p className="font-serif text-xl text-navy">Submission received</p>
        <p className="mt-2">{state.message}</p>
        <p className="mt-2 text-sm text-slate">Quote this reference in any follow-up. We will email you if we need more information.</p>
      </div>
    );
  }
  const errs = state.errors ?? {}; const vals = { ...defaults, ...(state.values ?? {}) };
  return (
    <form action={action} noValidate className="space-y-5" encType="multipart/form-data">
      <input type="hidden" name="_form" value={form.slug} /><input type="hidden" name="_source" value={defaults._source ?? ""} />
      <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
      {(state.message || Object.keys(errs).length > 0) && (
        <div role="alert" tabIndex={-1} className="rounded-md border-l-4 border-danger bg-[#fdecec] p-4 text-sm">
          <p className="font-semibold">{state.message ?? "Please correct the following."}</p>
          {Object.keys(errs).length > 0 && <ul className="mt-1 list-disc pl-5">{Object.entries(errs).map(([k, m]) => <li key={k}><a href={`#f-${k}`}>{m}</a></li>)}</ul>}
        </div>
      )}
      {form.fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`f-${f.name}`} className="block text-sm font-semibold text-navy">{f.label}{f.required && <span aria-hidden="true"> *</span>}{f.required && <span className="sr-only"> (required)</span>}</label>
          {f.type === "textarea" ? (
            <textarea id={`f-${f.name}`} name={f.name} rows={5} maxLength={f.max} defaultValue={vals[f.name] ?? ""} required={f.required} aria-invalid={!!errs[f.name]} aria-describedby={errs[f.name] ? `e-${f.name}` : undefined} className={cls} />
          ) : f.type === "select" ? (
            <select id={`f-${f.name}`} name={f.name} defaultValue={vals[f.name] ?? ""} required={f.required} aria-invalid={!!errs[f.name]} className={cls}>
              <option value="">Select…</option>
              {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : f.type === "file" ? (
            <input id={`f-${f.name}`} name={f.name} type="file" accept="application/pdf" className="mt-1 block w-full text-sm" />
          ) : (
            <input id={`f-${f.name}`} name={f.name} type={f.type === "url" ? "url" : f.type} maxLength={f.max} defaultValue={vals[f.name] ?? ""} required={f.required} autoComplete={f.type === "email" ? "email" : f.type === "tel" ? "tel" : undefined} inputMode={f.type === "tel" ? "tel" : undefined} aria-invalid={!!errs[f.name]} aria-describedby={errs[f.name] ? `e-${f.name}` : undefined} className={cls} />
          )}
          {f.help && <p className="mt-1 text-xs text-slate">{f.help}</p>}
          {errs[f.name] && <p id={`e-${f.name}`} className="mt-1 text-sm text-danger">{errs[f.name]}</p>}
        </div>
      ))}
      <div className="rounded-md border border-line bg-ivory p-4">
        <label className="flex items-start gap-3 text-sm">
          <input id="f-consent" type="checkbox" name="consent" className="mt-1 h-5 w-5" aria-invalid={!!errs.consent} />
          <span>{consent} See the <a href="/legal/privacy" target="_blank">Privacy Notice</a>. Retention: {form.retention}</span>
        </label>
        {errs.consent && <p className="mt-1 text-sm text-danger">{errs.consent}</p>}
      </div>
      <button disabled={pending} className="min-h-11 rounded-md bg-navy px-6 py-2.5 font-semibold text-ivory hover:bg-navy-2 disabled:opacity-60">{pending ? "Submitting…" : "Submit"}</button>
    </form>
  );
}
