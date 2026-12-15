"use client";
import { useActionState } from "react";
import { registerEvent, type FormState } from "@/app/actions/forms";
const init: FormState = { ok: false };
const cls = "mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5";
export function EventRegister({ slug, privacy }: { slug: string; privacy: string }) {
  const [s, action, pending] = useActionState(registerEvent, init);
  if (s.ok) return <div role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-4">{s.message}</div>;
  const e = s.errors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="event" value={slug} />
      <div className="hidden" aria-hidden="true"><input name="company_url" tabIndex={-1} autoComplete="off" /></div>
      {s.message && <div role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{s.message}</div>}
      <div><label htmlFor="r-name" className="text-sm font-semibold">Full name *</label><input id="r-name" name="name" required className={cls} />{e.name && <p className="text-sm text-danger">{e.name}</p>}</div>
      <div><label htmlFor="r-email" className="text-sm font-semibold">Email *</label><input id="r-email" name="email" type="email" required className={cls} />{e.email && <p className="text-sm text-danger">{e.email}</p>}</div>
      <div><label htmlFor="r-org" className="text-sm font-semibold">Organisation</label><input id="r-org" name="organisation" className={cls} /></div>
      <div><label htmlFor="r-acc" className="text-sm font-semibold">Accessibility needs</label><textarea id="r-acc" name="access_needs" rows={2} className={cls} /></div>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" className="mt-1 h-5 w-5" /><span>{privacy || "I consent to my details being used to manage this registration."} See the <a href="/legal/privacy">Privacy Notice</a>.</span></label>
      {e.consent && <p className="text-sm text-danger">{e.consent}</p>}
      <button disabled={pending} className="min-h-11 rounded-md bg-navy px-6 font-semibold text-ivory disabled:opacity-60">{pending ? "Registering…" : "Register"}</button>
    </form>
  );
}
