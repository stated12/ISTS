import { randomInt } from "node:crypto";
export const PASS_RATIO = 0.8;
export type Grade = { correct: number; total: number; passed: boolean };
// Pure grading: answers[i] is the chosen option index (or -1 / undefined when unanswered).
export function gradeQuiz(answers: (number | undefined)[], key: number[]): Grade {
  let correct = 0;
  key.forEach((k, i) => { if (Number.isInteger(answers[i]) && answers[i] === k) correct++; });
  return { correct, total: key.length, passed: key.length > 0 && correct / key.length >= PASS_RATIO };
}
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
export function certCode(): string { let s = ""; for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)]; return "ISTS-C-" + s; }
export const CERT_PATTERN = /^ISTS-C-[A-HJ-NP-Z2-9]{8}$/;

export const QUIZ_SIZE = 8;
// Each attempt draws a different random sample from the question bank, so the quiz cannot be memorised or copied from a previous attempt.
export function pickQuestions(total: number, n: number = QUIZ_SIZE): number[] {
  const idx = Array.from({ length: total }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = randomInt(i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, Math.min(n, total));
}
export function validIds(raw: string, total: number, n: number = QUIZ_SIZE): number[] | null {
  const ids = raw.split(",").map((x) => (/^\d{1,3}$/.test(x) ? Number(x) : -1));
  if (ids.length !== Math.min(n, total) || ids.some((x) => x < 0 || x >= total) || new Set(ids).size !== ids.length) return null;
  return ids;
}
