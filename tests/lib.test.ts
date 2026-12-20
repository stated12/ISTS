import test from "node:test";
import assert from "node:assert/strict";
import { FORMS, validate } from "../lib/forms.ts";
import { checkTransition, allowedNext, STATUSES } from "../lib/status.ts";
import { can, canAny, mfaRequired, ROLES } from "../lib/rbac.ts";
import { newReference, REF_PATTERN } from "../lib/ids.ts";
import { DIVISIONS } from "../lib/content/divisions.ts";
import { TECHS } from "../lib/content/technologies.ts";
import { ARTICLES } from "../lib/content/articles.ts";
import { PROGRAMMES } from "../lib/content/programmes.ts";

test("form validation requires consent and required fields", () => {
  const r = validate(FORMS.contact, { full_name: "A", email: "bad", topic: "Research", message: "hi" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.email); assert.ok(r.errors.consent);
});
test("form validation accepts a valid submission", () => {
  const r = validate(FORMS.contact, { full_name: "Asha Rao", email: "a@example.org", interest: "Media or press", topic: "Research", message: "Hello", consent: "on" });
  assert.equal(r.ok, true); assert.equal(r.clean.full_name, "Asha Rao");
});
test("select values outside the list are rejected", () => {
  const r = validate(FORMS.contact, { full_name: "A", email: "a@b.co", topic: "Hacked", message: "x", consent: "on" });
  assert.ok(r.errors.topic);
});
test("urls must be http(s)", () => {
  const r = validate(FORMS.researcher, { full_name: "A", email: "a@b.co", affiliation: "X", expertise: "Y", profile_url: "javascript:alert(1)", consent: "on" });
  assert.ok(r.errors.profile_url);
});
test("overlong input is rejected", () => {
  const r = validate(FORMS.contact, { full_name: "A".repeat(500), email: "a@b.co", topic: "Research", message: "x", consent: "on" });
  assert.ok(r.errors.full_name);
});
test("technology submission warns against sensitive material", () => {
  assert.match(FORMS["technology-submission"].warning ?? "", /classified/i);
});
test("status machine blocks illegal moves and requires reasons", () => {
  assert.equal(checkTransition("Submitted", "Approved", "looks fine").ok, false);
  assert.equal(checkTransition("Under Review", "Approved", "").ok, false);
  assert.equal(checkTransition("Under Review", "Approved", "Meets criteria").ok, true);
  assert.deepEqual(allowedNext("Closed"), []);
  assert.equal(STATUSES.length, 9);
});
test("rbac: least privilege", () => {
  assert.equal(can(["reviewer"], "publications", "write"), false);
  assert.equal(can(["reviewer"], "users", "read"), false);
  assert.equal(can(["communications_editor"], "applications", "read"), false);
  assert.equal(can(["finance_viewer"], "audit", "read"), false);
  assert.equal(can(["auditor"], "applications", "write"), false);
  assert.equal(can(["managing_editor"], "users", "write"), false);
  assert.equal(can(["managing_editor"], "settings", "write"), false);
  assert.equal(can(["super_admin"], "users", "write"), true);
  assert.equal(canAny(["auditor"], "audit"), true);
  assert.equal(mfaRequired(["super_admin"]), false); // owner chose no MFA
  assert.equal(ROLES.length, 9);
});
test("references are unique-looking and well formed", () => {
  const a = newReference(); const b = newReference();
  assert.match(a, REF_PATTERN); assert.notEqual(a, b);
});
test("seed content meets the acceptance counts", () => {
  assert.equal(DIVISIONS.length, 7);
  assert.ok(ARTICLES.length >= 14);
  assert.ok(TECHS.length >= 10);
  assert.equal(PROGRAMMES.length, 7);
  for (const d of DIVISIONS) assert.ok(d.questions.length >= 3 && d.reading.length >= 2, d.slug);
  for (const t of TECHS) { assert.ok(t.refs.length >= 2, t.slug); assert.equal(t.maturity, "Not independently assessed"); }
  for (const a of ARTICLES) { assert.ok(a.refs.length >= 2 && a.body.length >= 2, a.slug); }
});
test("content never contains placeholder text", () => {
  const all = JSON.stringify([DIVISIONS, TECHS, ARTICLES, PROGRAMMES]).toLowerCase();
  for (const bad of ["lorem", "ipsum", "tbd", "coming soon", "john doe"]) assert.equal(all.includes(bad), false, bad);
});
test("all division programme links resolve", () => {
  const slugs = new Set(PROGRAMMES.map((p) => p.slug));
  for (const d of DIVISIONS) for (const p of d.programmes) assert.ok(slugs.has(p), `${d.slug} -> ${p}`);
  const divs = new Set(DIVISIONS.map((d) => d.slug));
  for (const a of ARTICLES) assert.ok(divs.has(a.division), a.slug);
});
