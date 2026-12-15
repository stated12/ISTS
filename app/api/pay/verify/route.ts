import { NextResponse } from "next/server";
import { verifyCheckoutSignature } from "@/lib/payments";
import { markPaid } from "@/lib/payments-server";

export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured." }, { status: 503 });
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const { order_id, payment_id, signature } = b ?? {};
  if (!verifyCheckoutSignature(String(order_id), String(payment_id), String(signature), secret)) return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  const r = await markPaid(String(order_id), String(payment_id));
  if (!r.ok) return NextResponse.json({ error: "Payment verified but could not be recorded. Contact us with your payment id." }, { status: 500 });
  return NextResponse.json({ ok: true, reference: r.reference });
}
