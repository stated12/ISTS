# Operations runbook

**Roles.** Super Administrator (everything), Managing Editor, Research Director, Reviewer (assigned items only), Programme Manager, Finance/Audit Viewer, Communications Editor, Auditor. Enforced in server code (`lib/rbac.ts`) and in database RLS.

**Publishing.** Draft > In review > Approved > Published. Only roles with approve permission can set Approved or Published. Editing a publication stores a version snapshot. Corrections, retractions and rights of reply are published from the publication's edit page and appear on the public page.

**Applications.** Submitted > Completeness Review > Under Review > Clarification Requested / Approved / Declined > Closed (or Withdrawn). Reasons are mandatory for most moves, logged with actor and time, and emailed to the applicant. Attachments are private PDFs, opened via 2-minute signed links that are logged.

**Account compromise.** Users & access > Disable account (bans the user, removes roles, signs out all sessions). Then review the Audit log, rotate the Supabase service-role key and Resend key in Vercel, and record an entry in the Incident register. Where personal data was involved, follow your legal advice on notifying people and CERT-In.

**Retention.** `retention_jobs` lists the intended periods. Automatic deletion is NOT implemented: schedule a monthly manual clean-up (or add a Supabase scheduled function) and record it.

**Privacy requests.** Handle in Admin > Governance or by email; delete from `programme_applications`, `consent_records`, `event_registrations` and the private `submissions` bucket.

**Rotating the old password.** The password shared in chat must never be used. Set a new one through the invitation flow only.

## Admin recovery (no email needed)
Open /admin/recover. Needs ADMIN_BOOTSTRAP_SECRET and ADMIN_BOOTSTRAP_EMAIL in Vercel. It sets a new password for that one email, confirms it, grants Super Administrator and runs a real sign-in test, reporting a Supabase URL/key mismatch precisely. Remove ADMIN_BOOTSTRAP_SECRET afterwards. Every use is audited and emailed to the owner.
