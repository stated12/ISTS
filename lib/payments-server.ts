import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { sendEmail } from "./email";
import { formatINR, receiptNo } from "./payments";

// Idempotent: marks a payment paid exactly once, assigns a receipt number and emails the receipt.
export async function markPaid(orderId: string, paymentId: string): Promise<{ ok: boolean; reference?: string }> {
  const db = supabaseAdmin();
  const { data: p } = await db.from("payments").select("id,reference,status,amount_paise,payer_email,payer_name,kind").eq("razorpay_order_id", orderId).maybeSingle();
  if (!p) return { ok: false };
  if (p.status === "paid") return { ok: true, reference: p.reference };
  const { count } = await db.from("payments").select("id", { count: "exact", head: true }).eq("status", "paid");
  const receipt = receiptNo(new Date(), (count ?? 0) + 1);
  const { data: upd, error } = await db.from("payments").update({ status: "paid", razorpay_payment_id: paymentId, receipt_no: receipt, paid_at: new Date().toISOString() }).eq("id", p.id).neq("status", "paid").select("id").maybeSingle();
  if (error && /duplicate|unique/i.test(error.message)) {
    // receipt collision under concurrency: retry once with a random suffix-free later number
    await db.from("payments").update({ status: "paid", razorpay_payment_id: paymentId, receipt_no: receiptNo(new Date(), (count ?? 0) + 1 + Math.floor(Math.random() * 900) + 100), paid_at: new Date().toISOString() }).eq("id", p.id).neq("status", "paid");
  } else if (error) return { ok: false };
  if (upd || error) {
    await db.from("admin_notifications").insert({ kind: "payment", message: `Payment received ${formatINR(p.amount_paise)} (${p.kind}) ${p.reference}` });
    await sendEmail(p.payer_email, `Receipt ${receipt} - ISTS Institute`,
      `Dear ${p.payer_name},\n\nThank you. We have received ${formatINR(p.amount_paise)} (${p.kind}). Reference: ${p.reference}. Receipt: ${receipt}.\n\nThis receipt is an acknowledgement of payment. It is not a tax-exemption certificate. Any tax treatment depends on the Institute's registration status, which we will state on request.\n\nISTS Institute`);
  }
  return { ok: true, reference: p.reference };
}
