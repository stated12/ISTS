# Deployment guide (phone-friendly)

## 0. Order of work
1. Create the Supabase project. 2. Run the SQL. 3. Create the GitHub repo and upload the zip. 4. Create the Vercel project and add the environment variables. 5. Configure Supabase Auth. 6. Run first-time admin setup. 7. Verify the email domain. 8. Run the smoke tests.

## 1. Supabase
1. New project (region closest to India, for example Mumbai).
2. Authentication > Providers > Email: **turn OFF "Allow new users to sign up"** (admins are invited only).
3. SQL editor: run `supabase/ists_setup.sql` once (it is the three migrations joined; safe to re-run).
4. Authentication > URL configuration: Site URL = your production URL. Add `https://YOURDOMAIN/auth/confirm` to Redirect URLs.
5. Authentication > Email templates. Edit **Invite user** and **Reset password** so the button link is exactly:
   - Invite: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/set-password`
   - Reset: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/set-password`
6. Authentication > SMTP: configure a custom sender on your institute domain (Resend SMTP works), so invitations do not come from a shared address.
7. Project settings > API: copy the URL, the anon key and the service-role key (service role is secret: never paste it in chat or in code).

## 2. GitHub and Vercel
1. New private repo. Add `ists-platform-v1.zip` using Add file > Upload files. The "Unpack ISTS zip" workflow extracts it. If Vercel blocks the deploy ("unknown author"), edit any file yourself in GitHub to create a commit in your name.
2. Vercel > Add project > pick the repo. Framework: Next.js.
3. Environment variables (Production):
   - `NEXT_PUBLIC_SITE_URL` (https://your-domain)
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only)
   - `BREVO_API_KEY` (or `RESEND_API_KEY`), `EMAIL_FROM` (for example `ISTS Institute <no-reply@yourdomain>`)
   - `ADMIN_BOOTSTRAP_EMAIL` = avdhesh20@gmail.com
   - `ADMIN_BOOTSTRAP_SECRET` = a long random string you invent now (one-time)
4. Deploy. Never put the old chat password anywhere. It was shared in chat, so treat it as exposed and do not reuse it.

## 3. First-time admin
1. Open `https://YOURDOMAIN/admin/bootstrap`, enter the one-time secret.
2. An invitation is emailed to the bootstrap address. Open it, set a NEW strong password (12+ characters).
3. Delete `ADMIN_BOOTSTRAP_SECRET` in Vercel and redeploy. The bootstrap page also closes itself once a Super Administrator exists.
4. Sign in at `/admin/login`. Add other staff under Users & access.
Note: two-factor authentication is intentionally switched off (owner's decision). Compensating controls: strong passwords, login throttling, audit log, owner security alerts, easy account disabling. Enable Supabase MFA later if the risk profile changes.

## 4. Email
Resend > Domains > add your institute domain and add the DNS records it shows (SPF, DKIM, DMARC). Then Admin > Settings > "Send test email to me". Until the domain is verified, forms still save and show the reference on screen, but the acknowledgement email is marked "not sent".

## 5. DNS checklist
- A/CNAME for the apex and `www` to Vercel (Vercel shows exact values).
- Email records from Resend (SPF, DKIM, DMARC).
- Optional: CAA record. After the domain is live: add it to Google Search Console and submit `/sitemap.xml`.

## 6. Backups and recovery
- Supabase: enable daily backups (Pro plan includes them; on the free plan export weekly with Database > Backups or `pg_dump`).
- Keep the three migration files in the repo: they rebuild an empty database in minutes.
- Test a restore once into a scratch project before launch and record the date in the risk register.

## 7. Smoke tests after every deploy
1. Home, About, Research, an Observatory profile, a publication open without errors.
2. Search "resilience" returns results.
3. Submit the Contact form: you see a reference; the row appears in Admin > Applications; an email arrives (if email is configured).
4. Register for a test event created in Admin (then delete it).
5. Sign in to /admin; a signed-out browser visiting /admin is redirected to login.
6. Admin > Audit log shows your sign-in.
7. `/sitemap.xml` and `/robots.txt` load; `/admin` is disallowed.

## 8. Before public launch (cannot be done by software)
Indian legal review of the Privacy Notice and Terms (DPDP Act 2023 and Rules 2025, CERT-In directions); name, domain, entity and trademark checks; written consent for every named person; verification of all reference links against primary texts; independent review of seed articles and profiles; accessibility audit.


## v4 additions: payments, newsletter, training

1. Run SQL part 21 (`0004_growth`) in the Supabase SQL editor after parts 1 to 20.
2. In Razorpay Dashboard (Test mode first): Settings > API Keys > generate. Add to Vercel: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
3. Razorpay > Settings > Webhooks > add `https://YOUR-SITE/api/pay/webhook`, events `payment.captured`, `payment.failed`, `order.paid`, set a secret, and put the same secret in Vercel as `RAZORPAY_WEBHOOK_SECRET`.
4. Redeploy. Make a Rs 100 test payment in Test mode and confirm it shows in Admin > Payments as paid with a receipt number.
5. Create membership plans in Admin > Membership plans (price in paise; Rs 500 = 50000). No plans are pre-created and none have invented prices.
6. Switch Razorpay to Live keys only after legal entity, bank account and KYC are complete.

## v13 additions: 50 courses, quizzes, certificates
1. Run SQL part 24 (`0007_certificates`) after parts 21 to 23.
2. Courses live in code (`lib/content/courses.ts`, 50 courses with lessons and 4-question quizzes). Answers are in `lib/content/course-answers.ts` and never reach the browser.
3. Certificates are issued automatically when a learner scores 75% or more and gives name, email and consent. Public verification: `/verify/CODE`. Certificate page: `/certificate/CODE` (print or save as PDF).
4. Signatories printed: Avdhesh Kumbhar (Founder) and Lt Gen Shokin Chauhan (Advisory Council). Set `CERT_SECOND_SIGNATORY=off` in Vercel to print only the first until written consent is on file for the second.
