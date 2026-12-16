import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { allow } from "@/lib/ratelimit";
import { newReference } from "@/lib/ids";
import { rupeesToPaise } from "@/lib/payments";
import { NOTICE_VERSION } from "@/lib/content/legal";

export const dynamic = "force-dynamic";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID; const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || !adminConfigured()) return NextResponse.json({ error: "Online payments are not enabled yet." }, { status: 503 });
  if (!(await allow("pay-order", 10, 60))) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const name = String(b.name ?? "").trim().slice(0, 120); const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  if (!name || !EMAIL.test(email)) return NextResponse.json({ error: "Enter your name and a valid email." }, { status: 400 });
  if (b.consent !== true) return NextResponse.json({ error: "Please accept the Privacy Notice." }, { status: 400 });
  const db = supabaseAdmin();
  const kind = b.kind === "membership" ? "membership" : "donation";
  let paise: number | null = null; let planId: string | null = null;
  if (kind === "membership") {
    const { data: plan } = await db.from("membership_plans").select("id,amount_paise,active").eq("slug", String(b.plan ?? "")).maybeSingle();
    if (!plan || !plan.active) return NextResponse.json({ error: "That plan is not available." }, { status: 400 });
    paise = plan.amount_paise; planId = plan.id; // price always comes from the database, never from the browser
  } else {
    paise = rupeesToPaise(b.amount);
    if (!paise) return NextResponse.json({ error: "Enter a whole-rupee amount between ₹100 and ₹5,00,000." }, { status: 400 });
  }
  const reference = newReference();
  let order: any;
  try {
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST", headers: { Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64"), "Content-Type": "application/json" },
      body: JSON.stringify({ amount: paise, currency: "INR", receipt: reference, notes: { kind, reference } }),
    });
    order = await r.json();
    if (!r.ok || !order.id) return NextResponse.json({ error: "The payment provider declined to create the order." }, { status: 502 });
  } catch { return NextResponse.json({ error: "Could not reach the payment provider." }, { status: 502 }); }
  const { error } = await db.from("payments").insert({ reference, kind, plan_id: planId, amount_paise: paise, status: "created", razorpay_order_id: order.id, payer_name: name, payer_email: email, note: String(b.note ?? "").slice(0, 300) || null, consent_notice_version: NOTICE_VERSION });
  if (error) {
    console.error("payments insert failed", error.code, error.message);
    const missing = /relation|does not exist|schema cache|could not find/i.test(error.message);
    return NextResponse.json({ error: missing ? "Payment records are not set up yet: the database step (SQL part 21) has not been run. You have not been charged." : `Could not record the payment (${error.code ?? "no code"}: ${String(error.message).slice(0, 140)}). You have not been charged.` }, { status: 500 });
  }
  return NextResponse.json({ orderId: order.id, keyId, amount: paise, reference, name, email });
}
