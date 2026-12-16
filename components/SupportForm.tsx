"use client";
import { useState } from "react";

type Plan = { slug: string; name: string; description: string | null; amount_paise: number; billing: string };
declare global { interface Window { Razorpay?: any } }

function loadCheckout(): Promise<boolean> {
  return new Promise((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => res(true); s.onerror = () => res(false); document.body.appendChild(s);
  });
}
const inr = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");
const field = "mt-1 w-full rounded border border-line bg-white px-3 py-3 text-base";

export function SupportForm({ plans, enabled = true }: { plans: Plan[]; enabled?: boolean }) {
  const [kind, setKind] = useState<"donation" | "membership">(plans.length ? "membership" : "donation");
  const [plan, setPlan] = useState(plans[0]?.slug ?? "");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function pay(e: { preventDefault(): void }) {
    e.preventDefault(); setMsg(null); setBusy(true);
    try {
      const r = await fetch("/api/pay/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, plan, amount, name, email, consent }) });
      const o = await r.json();
      if (!r.ok) { setMsg({ ok: false, text: o.error || "Could not start payment." }); return; }
      if (!(await loadCheckout())) { setMsg({ ok: false, text: "Could not load the payment window. Check your connection." }); return; }
      const rz = new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: "INR", order_id: o.orderId, name: "ISTS Institute", description: kind === "membership" ? "Membership" : "Donation",
        prefill: { name: o.name, email: o.email }, theme: { color: "#0f1f3a" }, retry: { enabled: false },
        handler: async (resp: any) => {
          try { rz.close?.(); } catch {}
          setMsg({ ok: true, text: "Payment received. Confirming with the bank…" });
          const v = await fetch("/api/pay/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order_id: resp.razorpay_order_id, payment_id: resp.razorpay_payment_id, signature: resp.razorpay_signature }) });
          const j = await v.json();
          setMsg(v.ok ? { ok: true, text: `Thank you. Payment confirmed. Reference ${j.reference}. A receipt is being emailed to you.` } : { ok: false, text: j.error || "Could not confirm the payment." });
          try { window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); } catch {}
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => setMsg({ ok: false, text: "The payment failed. You have not been charged, or any charge will be reversed by your bank." }));
      rz.open();
    } catch { setMsg({ ok: false, text: "Something went wrong. Nothing was charged." }); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={pay} className="space-y-5">
      <div role="radiogroup" aria-label="Type" className="flex gap-2">
        {plans.length > 0 && <button type="button" aria-pressed={kind === "membership"} onClick={() => setKind("membership")} className={`min-h-11 rounded border px-4 text-sm font-semibold ${kind === "membership" ? "border-navy bg-navy text-white" : "border-line bg-white text-navy"}`}>Membership</button>}
        <button type="button" aria-pressed={kind === "donation"} onClick={() => setKind("donation")} className={`min-h-11 rounded border px-4 text-sm font-semibold ${kind === "donation" ? "border-navy bg-navy text-white" : "border-line bg-white text-navy"}`}>Support our work</button>
      </div>
      {kind === "membership" ? (
        <fieldset className="space-y-2"><legend className="text-sm font-semibold">Choose a plan</legend>
          {plans.map((p) => (
            <label key={p.slug} className={`flex cursor-pointer items-start gap-3 rounded border p-3 ${plan === p.slug ? "border-navy bg-ivory" : "border-line bg-white"}`}>
              <input type="radio" name="plan" checked={plan === p.slug} onChange={() => setPlan(p.slug)} className="mt-1 h-5 w-5" />
              <span><span className="block font-semibold text-navy">{p.name} — {inr(p.amount_paise)}{p.billing === "annual" ? " / year" : ""}</span>{p.description && <span className="block text-sm text-slate">{p.description}</span>}</span>
            </label>))}
        </fieldset>
      ) : (
        <label className="block text-sm font-semibold">Amount in rupees (₹100 to ₹5,00,000, whole rupees)
          <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} required className={field} placeholder="e.g. 1000" />
        </label>
      )}
      <label className="block text-sm font-semibold">Full name<input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className={field} /></label>
      <label className="block text-sm font-semibold">Email for your receipt<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={field} /></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required className="mt-1 h-5 w-5" />
        <span>I have read the <a href="/legal/privacy" className="underline">Privacy Notice</a> and <a href="/legal/refunds" className="underline">Payments and Refunds</a> policy, and consent to my details being used to process this payment and send a receipt.</span></label>
      <button disabled={busy || !enabled} className="min-h-12 w-full rounded bg-navy px-6 font-semibold text-white disabled:opacity-60">{busy ? "Please wait…" : "Continue to secure payment"}</button>
      {!enabled && <p role="status" className="rounded border border-amber-700 bg-amber-50 p-3 text-sm text-amber-900">The payment button is switched off because the payment keys are not yet set on the server. It turns on by itself once they are. Meanwhile you can write to us through the <a href="/collaborate/funding" className="underline">funding enquiry</a>.</p>}
      {msg && <p role="status" className={`rounded border p-3 text-sm ${msg.ok ? "border-green-700 bg-green-50 text-green-900" : "border-red-700 bg-red-50 text-red-900"}`}>{msg.text}</p>}
    </form>
  );
}
