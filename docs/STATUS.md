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


## v4 status (payments, newsletter, courses, experts, press, Hindi)

Built: Razorpay order, verify and webhook routes with HMAC checks (unit tested); /support; membership plans (admin-managed, price read from the database); payments admin; double-opt-in newsletter with confirm, unsubscribe, CSV export and campaign send; training pages and admin; experts page; speaker-request and course-interest forms; reviewer conflict declaration and recommendation; event check-in by reference; press kit; Hindi landing page.

Verified: type-check against stub types; 16 unit tests; 37 database security checks on a fresh install of all SQL parts.
NOT verified: `next build`; any live Razorpay call (needs your keys); live email; browser rendering.

Not built (honest): QR codes and certificates, video or learner-progress course platform, languages beyond one Hindi page, analytics, annual-report generator, podcast hub, donor CRM beyond the funding form. Hindi text is machine-drafted and needs a native reviewer. Tax receipts (80G) are NOT issued.

## v13 status: courses and certificates
Built: 50 introductory courses (20 students, 15 investors, 15 general), each with 3 lessons and a 4-question quiz; server-side grading; certificate issue, print page and public verification; admin list of certificates.
Verified: unit tests for grading, certificate codes and catalogue integrity; type-check; database security checks including the certificates table.
NOT verified: live issue of a certificate (needs your database and email), print layout on a phone, `next build`.
Honest limits: lesson text and questions were AI-drafted and have NOT been reviewed by subject experts. Four questions with a 75% pass mark is a light assessment (a guesser passes about 5% of the time), so certificates record completion only and say so. Certificates carry no handwritten or digital signature image, only printed names. Get written consent from each named signatory.

## Investors area (v14)
- /investors, /investors/watchlist(+[slug]), /investors/diligence, /investors/submissions; nav, homepage, footer, sitemap.
- Watchlist = 13 technology themes at market/policy/governance level only. AI-drafted, needs expert review. No design or performance detail.
- Submissions listing is database-driven (table tech_listings, SQL part 25). Empty until staff publish a reviewed entry with written consent. No fabricated entries.
- Admin: Technology listings. Publishing requires the consent box (also enforced by a DB constraint).

## Articles (v15)
- Public: /articles (tags), /articles/[slug] (cover, author box, share bar, JSON-LD, OG/Twitter cards), /articles/author/[slug], /articles/write-for-us, form /collaborate/article-pitch.
- Admin: /admin/articles (list, invite writer), editor with toolbar, links, picture upload (auto-resized), picture library, preview; /admin/articles/profile (photo, bio, social links); /admin/articles/analytics.
- Roles: Contributor can draft, edit own drafts and submit; cannot publish. Super Administrator and Managing Editor publish instantly, request changes, decline, unpublish, delete.
- Content is Markdown, rendered by a strict escaping renderer (no raw HTML, only https images, safe links).
- Analytics: anonymous daily counters (views, visits, referrer host). No IP or cookies stored. Approximate.
- SQL: part 26 (0009_articles.sql). Adds the Contributor role, tables, image bucket `article-images`.
- v16: "Add an article published elsewhere" (admin/articles). Reads Open Graph data from an approved site, copies the cover into our storage, creates a draft with the author's photo/profile and a link to the original. Allowed sites: substack.com, medium.com, linkedin.com and others (extend with EXTERNAL_ARTICLE_HOSTS). SQL part 27. The fetch step has not been tested against a live site.
- v17: import now fetches the full article body (Substack, Medium and similar), converts it to Markdown, copies up to 12 pictures into our storage, and adds a "Fetch full text again" button on the article editor. Paywalled or unreadable pages are flagged as partial. Tested on a fixture only, not on live Substack.
- v18: Strategic Advisors. Table `advisors` (SQL part 28, seeded with Lt Gen Shokin Chauhan, Lt Gen Ashok Bhim Shivane, Mr Manoj Kumar Channan, Col Mandhir Singh). Pages /advisors and /advisors/[slug]; homepage Leadership row (Founder + advisors flagged for it) and an advisors showcase; admin at /admin/advisors (photo and announcement upload, consent box, effective date, order). Published advisors automatically appear in the article author lists (import form and "Write on behalf of" in the editor). Until SQL part 28 is run, a built-in list of the same four is shown.
- v20: all enquiry forms collect a phone number (required for investor, technology, funding, startup, speaker, university, international), contact and investor forms ask "What would you like to do?", links from Investors pages pre-select the purpose and record the page it came from. Admin list shows purpose and phone, filters by purpose, and the enquiry page has call and WhatsApp links. No SQL needed.
- v21: courses rebuilt as detailed, global-perspective courses (generator: gen2/build.py from gen2/out/*.json). Each detailed course has outcomes, 6-8 lessons, a "world view" comparison, practice tasks, further study and a 10-14 question scenario quiz (pass mark 80%). Durations are computed from the real word count (25-35 min plus optional practice). Content is AI-drafted and needs expert review before being relied on.

## v22 (2026-12-24)
- All 50 courses are now detailed (levels Foundation/Intermediate/Advanced, global comparisons, 80% pass mark). Courses written in the last session (about 27) are shorter (about 1,000–1,800 lesson words) than the earliest ones (2,000–3,800); expand later.
- Quiz moved to its own page `/training/[slug]/quiz`: 8 random questions per attempt from the bank (`pickQuestions`, `validIds`), not shown under the lessons.
- Defence MBA Starter Programme: 12 weekly modules (`MBA_WEEKS`, slugs `defence-mba-week-NN`) at `/programmes/defence-mba`, each with a weekly assessment and certificate; programme certificate via `app/actions/programme.ts` (requires all 12 weekly certificates for the same email; emailed, or shown directly if email is not configured).
- No new SQL. Regenerate content with `gen2/build.py` (reads `gen2/out/*.json` and `gen2/mba/*.json`).
- v22 addendum: nav 'Courses' + 'Defence MBA' items, homepage 'Learn free' section, Programmes page lists courses and MBA, footer renamed.

## v23 (2026-12-26)
- Classroom admissions: /classes (Delhi, Gurgaon, Noida, Ahmedabad; classes from 12 Jan 2027), form /collaborate/admissions (phone required, programme, city), homepage banner, nav, footer, sitemap.
- Lt Gen Anil Malik added as Chairman, Education & Capacity Building Council (SQL part 29, fallback list, photo cropped from poster). Confirm his written consent.
- Fees, venues, timings and seat numbers are NOT published: none were provided.
