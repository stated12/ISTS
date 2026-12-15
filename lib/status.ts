export const STATUSES = ["Draft", "Submitted", "Completeness Review", "Under Review", "Clarification Requested", "Approved", "Declined", "Withdrawn", "Closed"] as const;
export type Status = (typeof STATUSES)[number];

const T: Record<Status, Status[]> = {
  Draft: ["Submitted", "Withdrawn"],
  Submitted: ["Completeness Review", "Declined", "Withdrawn", "Closed"],
  "Completeness Review": ["Under Review", "Clarification Requested", "Declined", "Withdrawn"],
  "Under Review": ["Clarification Requested", "Approved", "Declined", "Withdrawn"],
  "Clarification Requested": ["Under Review", "Declined", "Withdrawn", "Closed"],
  Approved: ["Closed", "Withdrawn"],
  Declined: ["Closed"],
  Withdrawn: ["Closed"],
  Closed: [],
};
export function allowedNext(from: Status): Status[] { return T[from] ?? []; }
const REASON: Status[] = ["Clarification Requested", "Approved", "Declined", "Withdrawn", "Closed"];
export function checkTransition(from: string, to: string, reason: string): { ok: boolean; error?: string } {
  if (!(STATUSES as readonly string[]).includes(from) || !(STATUSES as readonly string[]).includes(to)) return { ok: false, error: "Unknown status." };
  if (!allowedNext(from as Status).includes(to as Status)) return { ok: false, error: `A ${from} application cannot move to ${to}.` };
  if (REASON.includes(to as Status) && reason.trim().length < 5) return { ok: false, error: "A reason of at least 5 characters is required for this status." };
  return { ok: true };
}
