import { createHmac, timingSafeEqual } from "node:crypto";

export const MIN_PAISE = 10000;       // Rs 100 minimum, enforced in the database too
export const MAX_PAISE = 50000000;    // Rs 5,00,000 per online payment

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a, "utf8"); const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
};
const hmac = (data: string, secret: string) => createHmac("sha256", secret).update(data).digest("hex");

// Razorpay Checkout success signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  if (!orderId || !paymentId || !signature || !secret) return false;
  return safeEq(hmac(`${orderId}|${paymentId}`, secret), signature);
}
// Webhook signature: HMAC_SHA256(raw request body, webhook_secret)
export function verifyWebhook(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  return safeEq(hmac(rawBody, secret), signature);
}
// Whole rupees in, paise out. Rejects fractions, NaN, out-of-range.
export function rupeesToPaise(input: unknown): number | null {
  const n = typeof input === "number" ? input : Number(String(input ?? "").replace(/[,\s]/g, ""));
  if (!Number.isFinite(n) || !Number.isInteger(n)) return null;
  const p = n * 100;
  return p >= MIN_PAISE && p <= MAX_PAISE ? p : null;
}
export function receiptNo(now: Date, seq: number): string {
  return `ISTS-R-${now.getUTCFullYear()}-${String(seq).padStart(6, "0")}`;
}
export const formatINR = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
