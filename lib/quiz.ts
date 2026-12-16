import { randomInt } from "node:crypto";
export const PASS_RATIO = 0.75;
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
