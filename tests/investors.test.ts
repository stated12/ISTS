import { test } from "node:test";
import assert from "node:assert/strict";
import { WATCHLIST, DILIGENCE } from "../lib/content/investors.ts";
import { COURSES } from "../lib/content/courses.ts";
test("watchlist integrity", () => {
  assert.equal(new Set(WATCHLIST.map((w) => w.slug)).size, WATCHLIST.length);
  for (const w of WATCHLIST) { assert.ok(COURSES.find((c) => c.slug === w.course), w.slug); assert.equal(w.signals.length, 3); assert.equal(w.risks.length, 3); assert.equal(w.diligence.length, 3); }
  assert.ok(DILIGENCE.length >= 12);
});
