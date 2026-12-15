# ISTS Institute: website, research platform and admin console

Next.js 16 (App Router) + Supabase (Postgres, Auth, Storage) + Resend. No secrets are stored in this repository.

- Public site: home, about, research (7 divisions), Technology Observatory (10 profiles), publications (15 explainers), people, programmes (7), collaborate (11 real forms), events with registration, news, search, topic hubs, legal and policy pages.
- Admin console at `/admin`: dashboard, applications workflow with status log and private documents, content editors, partnership CRM, governance registers, users and roles, audit log, email templates.
- Database: 3 migrations in `supabase/migrations` with row-level security on every table.

Start with `docs/DEPLOYMENT.md`. Honest status and test evidence are in `docs/STATUS.md`.

## Commands
`npm install`, `npm run dev`, `npm run typecheck`, `npm test` (unit tests), `npm run gen:seed` (rebuilds the seed SQL from `lib/content`).
RLS tests: `tests/rls.sh` (see `docs/STATUS.md`).

## Layout
`lib/content` = public editorial content (also seeded into the database). `lib/forms.ts` = form definitions and validation. `lib/status.ts` = application status rules. `lib/rbac.ts` = role permission matrix. `app/admin` = console. `supabase/migrations` = schema, RLS and seed.
