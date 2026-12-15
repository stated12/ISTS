import { NextResponse } from "next/server";
import { verifyWebhook } from "@/lib/payments";
import { markPaid } from "@/lib/payments-server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured." }, { status: 503 });
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("x-razorpay-signature"), secret)) return NextResponse.json({ error: "Bad signature." }, { status: 400 });
  let ev: any; try { ev = JSON.parse(raw); } catch { return NextResponse.json({ error: "Bad body." }, { status: 400 }); }
  const pay = ev?.payload?.payment?.entity;
  if (pay?.order_id && pay?.id) {
    if (ev.event === "payment.captured" || ev.event === "order.paid") await markPaid(pay.order_id, pay.id);
    else if (ev.event === "payment.failed") await supabaseAdmin().from("payments").update({ status: "failed" }).eq("razorpay_order_id", pay.order_id).eq("status", "created");
  }
  return NextResponse.json({ ok: true });
}
