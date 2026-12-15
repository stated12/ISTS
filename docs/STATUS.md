# Status and evidence (honest)

## Verified here
- 12 unit tests pass (`npm test`): form validation, status machine, role matrix, reference IDs, content acceptance counts, no placeholder text.
- Database: all three migrations run cleanly twice (idempotent) on PostgreSQL 16 against Supabase-style stubs; 33 RLS positive and negative tests pass (`tests/rls.sh`), including: anonymous users cannot read applications, audit logs or profile emails; drafts are invisible; reviewers see only assigned items; editors cannot grant roles; audit logs reject update, delete and truncate.
- TypeScript: the full app type-checks against hand-written type stubs for Next, React and Supabase.

## NOT verified (cannot be done in this offline environment)
- `next build` and `next lint` were NOT run: no package registry was reachable. The first Vercel build may show small errors. Send screenshots and they will be fixed.
- The app has not been exercised in a browser or on Android; responsive layout, WCAG 2.2 AA and Core Web Vitals are designed for but unmeasured.
- Supabase Auth flows (invite, reset, sign-in), Storage upload, and Resend delivery are coded but untested against live services. RLS was tested on stubbed `auth` and `storage` schemas, not real Supabase.
- No end-to-end or performance tests. No dependency or vulnerability scan was run.

## Differences from the specification
- **MFA is off** by the owner's instruction (spec asked for mandatory MFA for Super Administrator).
- Retention clean-up is documented, not automated.
- Analytics: no analytics script is installed (privacy by default). Add one after consent design.
- Structured data: Article and Event only. Organization, Person, BreadcrumbList not added.
- The supplied logo image (dark glow on black) is not usable on the web, so a simple original monogram is used. Send a clean transparent PNG or SVG to replace it in `components/Logo.tsx`.
- Seed articles and profiles are labelled "AI-assisted draft, awaiting independent review". Reference links point to landing pages of real public sources and must be verified against the primary texts before relying on them.
- Events, news and people are intentionally empty: nothing was invented. The site shows honest empty states, and you add real records in Admin.
- Application forms store data and send acknowledgements, but reviewer conflict declarations are recorded by an admin, not self-service for reviewers yet.
- No Sentry integration is wired (optional variable only).
