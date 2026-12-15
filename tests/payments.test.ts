import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyCheckoutSignature, verifyWebhook, rupeesToPaise, receiptNo, formatINR } from "../lib/payments.ts";

const h = (d: string, s: string) => createHmac("sha256", s).update(d).digest("hex");
test("checkout signature accepts valid, rejects tampered", () => {
  const sig = h("order_1|pay_1", "sec");
  assert.equal(verifyCheckoutSignature("order_1", "pay_1", sig, "sec"), true);
  assert.equal(verifyCheckoutSignature("order_1", "pay_2", sig, "sec"), false);
  assert.equal(verifyCheckoutSignature("order_1", "pay_1", sig, "other"), false);
  assert.equal(verifyCheckoutSignature("order_1", "pay_1", "", "sec"), false);
  assert.equal(verifyCheckoutSignature("order_1", "pay_1", "short", "sec"), false);
});
test("webhook signature", () => {
  const body = '{"event":"payment.captured"}';
  assert.equal(verifyWebhook(body, h(body, "w"), "w"), true);
  assert.equal(verifyWebhook(body + " ", h(body, "w"), "w"), false);
  assert.equal(verifyWebhook(body, null, "w"), false);
  assert.equal(verifyWebhook(body, h(body, "w"), ""), false);
});
test("amount validation", () => {
  assert.equal(rupeesToPaise(100), 10000);
  assert.equal(rupeesToPaise("1,500"), 150000);
  assert.equal(rupeesToPaise(99), null);
  assert.equal(rupeesToPaise(100.5), null);
  assert.equal(rupeesToPaise("abc"), null);
  assert.equal(rupeesToPaise(500001), null);
  assert.equal(rupeesToPaise(-500), null);
});
test("receipt and currency format", () => {
  assert.equal(receiptNo(new Date("2026-12-15T00:00:00Z"), 42), "ISTS-R-2026-000042");
  assert.equal(formatINR(150000), "₹1,500");
});
