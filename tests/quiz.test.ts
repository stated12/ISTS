import test from "node:test";
import assert from "node:assert/strict";
import { gradeQuiz, certCode, CERT_PATTERN } from "../lib/quiz.ts";
import { COURSES } from "../lib/content/courses.ts";

test("grading: pass mark is 80%", () => {
  assert.deepEqual(gradeQuiz([1, 2, 0, 3], [1, 2, 0, 3]), { correct: 4, total: 4, passed: true });
  assert.equal(gradeQuiz([1, 2, 0, 0], [1, 2, 0, 3]).passed, false);  // 3 of 4 is 75%
  assert.equal(gradeQuiz([0, 0, 0, 0, 0, 0, 0, 0, 1, 1], Array(10).fill(0)).passed, true);   // 8 of 10
  assert.equal(gradeQuiz([0, 0, 0, 0, 0, 0, 0, 1, 1, 1], Array(10).fill(0)).passed, false);  // 7 of 10
  assert.equal(gradeQuiz([], [1, 2, 0, 3]).correct, 0);
  assert.equal(gradeQuiz([undefined, -1, 1.5, NaN], [0, 0, 1, 0]).correct, 0);
  assert.equal(gradeQuiz([], []).passed, false);
});
test("certificate codes are well-formed and unique enough", () => {
  const s = new Set<string>(); for (let i = 0; i < 500; i++) { const c = certCode(); assert.match(c, CERT_PATTERN); s.add(c); }
  assert.equal(s.size, 500);
});
test("course catalogue integrity", () => {
  assert.equal(COURSES.length, 50);
  assert.equal(new Set(COURSES.map((c) => c.slug)).size, 50);
  for (const c of COURSES) {
    if (c.edition === "detailed") { assert.ok(c.lessons.length >= 6, c.slug); assert.ok(c.questions.length >= 10, c.slug); assert.ok(c.global && c.global.body.split(" ").length > 250, c.slug); assert.equal(c.outcomes.length, 4, c.slug); assert.equal(c.exercises.length, 3, c.slug); assert.ok(c.minutes >= 20, c.slug); }
    else { assert.equal(c.lessons.length, 3, c.slug); assert.equal(c.questions.length, 4, c.slug); }
    for (const t of [...c.lessons.map((l) => l.body), c.global?.body ?? ""]) assert.doesNotMatch(t, /https?:\/\/|<\/?(script|a|img)\b/i, c.slug);
    for (const q of c.questions) { assert.equal(q.options.length, 4, c.slug); assert.equal(new Set(q.options).size, 4, c.slug); }
  }
});
