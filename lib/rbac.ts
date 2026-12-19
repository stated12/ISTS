export const ROLES = ["super_admin", "managing_editor", "research_director", "reviewer", "programme_manager", "finance_viewer", "communications_editor", "auditor", "contributor"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_LABEL: Record<Role, string> = {
  super_admin: "Super Administrator", managing_editor: "Managing Editor", research_director: "Research Director", reviewer: "Reviewer",
  programme_manager: "Programme Manager", finance_viewer: "Finance/Audit Viewer", communications_editor: "Communications Editor", auditor: "Auditor", contributor: "Contributor (article writer)",
};
export type Resource =
  | "dashboard" | "applications" | "publications" | "technologies" | "news" | "events" | "people" | "programmes" | "pages"
  | "articles" | "partners" | "governance" | "users" | "audit" | "settings" | "finance";
export type Action = "read" | "write" | "approve";

// Least-privilege matrix. Enforced in server code and mirrored by RLS in the database.
const M: Record<Role, Partial<Record<Resource, Action[]>>> = {
  super_admin: Object.fromEntries(["dashboard","articles","applications","publications","technologies","news","events","people","programmes","pages","partners","governance","users","audit","settings","finance"].map((r) => [r, ["read","write","approve"]])) as Partial<Record<Resource, Action[]>>,
  managing_editor: { dashboard: ["read"], articles: ["read","write","approve"], publications: ["read","write","approve"], technologies: ["read","write","approve"], news: ["read","write","approve"], pages: ["read","write","approve"], people: ["read","write"], programmes: ["read","write"], events: ["read","write"], applications: ["read"] },
  research_director: { dashboard: ["read"], publications: ["read","write"], technologies: ["read","write"], applications: ["read","write"], programmes: ["read"] },
  reviewer: { applications: ["read"], publications: ["read"], technologies: ["read"] },
  programme_manager: { dashboard: ["read"], events: ["read","write","approve"], programmes: ["read","write"], applications: ["read","write","approve"], partners: ["read","write"] },
  finance_viewer: { dashboard: ["read"], finance: ["read"], governance: ["read"] },
  communications_editor: { dashboard: ["read"], articles: ["read","write"], news: ["read","write"], events: ["read"] },
  contributor: { articles: ["read","write"] },
  auditor: { dashboard: ["read"], audit: ["read"], governance: ["read"], applications: ["read"] },
};
export function can(roles: readonly string[], resource: Resource, action: Action): boolean {
  return roles.some((r) => M[r as Role]?.[resource]?.includes(action));
}
export function canAny(roles: readonly string[], resource: Resource): boolean {
  return roles.some((r) => (M[r as Role]?.[resource]?.length ?? 0) > 0);
}
// MFA is intentionally not required (owner decision). Compensating controls: 12+ character passwords, login rate limits, audit log, session revocation.
export function mfaRequired(_roles: readonly string[]): boolean { return false; }
