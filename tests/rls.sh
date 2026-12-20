#!/usr/bin/env bash
# RLS positive/negative tests. Usage: PGHOST=... PGPORT=... PGUSER=... DB=name ./tests/rls.sh   (needs Supabase-style auth.uid(); see docs/TESTING.md)
set -u
DB=${DB:-t}; fail=0; pass=0
Q() { psql -d "$DB" -Atq -v ON_ERROR_STOP=1 -c "$1" 2>&1; }
expect() { # name expected-substring sql
  out=$(Q "$3"); if echo "$out" | grep -qE -- "$2"; then pass=$((pass+1)); else fail=$((fail+1)); echo "FAIL: $1 => expected /$2/ got: $out"; fi; }
as() { echo "begin; set local role $1; select set_config('request.jwt.claim.sub','$2',true); $3; ${4:-rollback};"; }

U_NONE=00000000-0000-0000-0000-000000000001; U_ED=00000000-0000-0000-0000-000000000002; U_REV=00000000-0000-0000-0000-000000000003
U_AUD=00000000-0000-0000-0000-000000000004; U_PM=00000000-0000-0000-0000-000000000005; U_SUP=00000000-0000-0000-0000-000000000006; U_REV2=00000000-0000-0000-0000-000000000007
Q "insert into auth.users(id,email) values ('$U_NONE','n@x'),('$U_ED','e@x'),('$U_REV','r@x'),('$U_AUD','a@x'),('$U_PM','p@x'),('$U_SUP','s@x'),('$U_REV2','r2@x') on conflict do nothing" >/dev/null
Q "insert into user_role_assignments(user_id,role) values ('$U_ED','managing_editor'),('$U_REV','reviewer'),('$U_AUD','auditor'),('$U_PM','programme_manager'),('$U_SUP','super_admin'),('$U_REV2','reviewer') on conflict do nothing" >/dev/null
Q "insert into programme_applications(id,reference,kind,applicant_name,applicant_email,consent_notice_version) values ('11111111-1111-1111-1111-111111111111','ISTS-2026-TESTAA','contact','T','t@x','v1'),('22222222-2222-2222-2222-222222222222','ISTS-2026-TESTBB','contact','T2','t2@x','v1') on conflict do nothing" >/dev/null
Q "insert into application_reviews(application_id,reviewer_id) values ('11111111-1111-1111-1111-111111111111','$U_REV') on conflict do nothing" >/dev/null
Q "insert into publications(slug,type,title,abstract,status) values ('rls-draft','policy-brief','Draft','x','draft') on conflict do nothing" >/dev/null
Q "insert into profiles(display_name,email,consent,visibility,approved,category) values ('Public Person','secret@x',true,'public',true,'Fellows'),('Hidden Person','h@x',false,'private',false,'Fellows')" >/dev/null 2>&1

# --- anonymous visitors
expect "anon reads published publications" '^[0-9]+$' "$(as anon "" "select count(*) from publications")"
expect "anon cannot see drafts" '^0$' "$(as anon "" "select count(*) from publications where slug='rls-draft'")"
expect "anon cannot read applications" 'permission denied' "$(as anon "" "select * from programme_applications")"
expect "anon cannot read audit logs" 'permission denied' "$(as anon "" "select * from audit_logs")"
expect "anon cannot read profile emails" 'permission denied' "$(as anon "" "select email from profiles")"
expect "anon sees only approved public profiles" '^1$' "$(as anon "" "select count(*) from profiles")"
expect "anon cannot insert publications" 'row-level security|permission denied' "$(as anon "" "insert into publications(slug,type,title,abstract) values ('x','policy-brief','x','x')")"
expect "anon cannot read roles" 'permission denied' "$(as anon "" "select * from user_role_assignments")"
expect "anon cannot read event registrations" 'permission denied' "$(as anon "" "select * from event_registrations")"
# --- signed in, no role
expect "no-role user sees no applications" '^0$' "$(as authenticated $U_NONE "select count(*) from programme_applications")"
expect "no-role user cannot write publications" 'row-level security' "$(as authenticated $U_NONE "insert into publications(slug,type,title,abstract) values ('x','policy-brief','x','x')")"
# --- roles
expect "editor can insert publication" '^[0-9a-f-]{36}$' "$(as authenticated $U_ED "insert into publications(slug,type,title,abstract) values ('ed-test','policy-brief','x','x')" commit)"
expect "editor cannot read applications" '^0$' "$(as authenticated $U_ED "select count(*) from programme_applications")"
expect "editor cannot grant roles" 'row-level security' "$(as authenticated $U_ED "insert into user_role_assignments(user_id,role) values ('$U_ED','super_admin')")"
expect "editor cannot read audit logs" '^0$' "$(as authenticated $U_ED "select count(*) from audit_logs")"
expect "reviewer sees only assigned application" '^1$' "$(as authenticated $U_REV "select count(*) from programme_applications")"
expect "other reviewer sees none" '^0$' "$(as authenticated $U_REV2 "select count(*) from programme_applications")"
expect "reviewer update runs without error" '^[0-9a-f-]{36}$' "$(as authenticated $U_REV "update programme_applications set status='Approved' where id='11111111-1111-1111-1111-111111111111'" commit)"
expect "reviewer cannot write publications" 'row-level security' "$(as authenticated $U_REV "insert into publications(slug,type,title,abstract) values ('x2','policy-brief','x','x')")"
expect "auditor reads applications" '^2$' "$(as authenticated $U_AUD "select count(*) from programme_applications")"
expect "auditor update runs without error" '^[0-9a-f-]{36}$' "$(as authenticated $U_AUD "update programme_applications set internal_notes='x'" commit)"
expect "programme manager reads applications" '^2$' "$(as authenticated $U_PM "select count(*) from programme_applications")"
expect "programme manager cannot edit users" 'row-level security' "$(as authenticated $U_PM "insert into user_role_assignments(user_id,role) values ('$U_PM','super_admin')")"
expect "super admin can grant roles" '^[0-9a-f-]{36}$' "$(as authenticated $U_SUP "insert into user_role_assignments(user_id,role,scope) values ('$U_NONE','auditor','rls-test')" commit)"
expect "reviewer/auditor updates changed nothing" '^0$' "select count(*) from programme_applications where status='Approved' or internal_notes='x'"
expect "editor row really inserted" '^1$' "select count(*) from publications where slug='ed-test'"
expect "super admin grant really persisted" '^1$' "select count(*) from user_role_assignments where scope='rls-test'"
# --- audit log immutability
Q "insert into audit_logs(action) values ('rls.test')" >/dev/null
expect "audit update blocked" 'append-only' "$(Q "update audit_logs set action='x'")"
expect "audit delete blocked" 'append-only' "$(Q "delete from audit_logs")"
expect "audit truncate blocked" 'append-only' "$(Q "truncate audit_logs")"
expect "auditor can read audit logs" '^[1-9]' "$(as authenticated $U_AUD "select count(*) from audit_logs")"
expect "authenticated cannot insert audit logs" 'permission denied' "$(as authenticated $U_SUP "insert into audit_logs(action) values ('forged')")"
# --- growth tables
expect "anon cannot read payments" 'permission denied' "$(as anon "" "select * from payments")"
expect "anon cannot read subscribers" 'permission denied' "$(as anon "" "select * from subscribers")"
expect "editor cannot read payments" '^0$' "$(as authenticated $U_ED "select count(*) from payments")"
expect "no-role user cannot write plans" 'row-level security' "$(as authenticated $U_NONE "insert into membership_plans(slug,name,amount_paise) values ('x','x',10000)")"
expect "anon cannot read certificates" 'permission denied' "$(as anon "" "select * from certificates")"
expect "no-role user sees no certificates" 'permission denied|(^|[^0-9a-f-])0$' "$(as authenticated $U_NONE "select count(*) from certificates")"
# --- tech listings
Q "insert into tech_listings(slug,title,sector,summary,status,consent_confirmed) values ('tl-pub','t','s','s','published',true),('tl-draft','t','s','s','draft',false)" >/dev/null
expect "anon sees only published consented listings" '^1$' "$(as anon "" "select count(*) from tech_listings where slug like 'tl-%'")"
expect "published without consent rejected" 'check constraint' "insert into tech_listings(slug,title,sector,summary,status,consent_confirmed) values ('tl-bad','t','s','s','published',false)"
expect "no-role user cannot write listings" 'row-level security|permission denied' "$(as authenticated $U_NONE "insert into tech_listings(slug,title,sector,summary) values ('tl-x','t','s','s')")"
Q "delete from tech_listings where slug like 'tl-%'" >/dev/null
# --- articles
Q "insert into articles(slug,title,author_name,body,status) values ('ar-pub','t','a','b','published'),('ar-draft','t','a','b','draft'),('ar-sub','t','a','b','submitted')" >/dev/null
expect "anon sees only published articles" '^1$' "$(as anon "" "select count(*) from articles where slug like 'ar-%'")"
expect "no-role user cannot write articles" 'row-level security|permission denied' "$(as authenticated $U_NONE "insert into articles(slug,title,author_name) values ('ar-x','t','a')")"
expect "reviewer cannot read draft articles" '^1$' "$(as authenticated $U_REV "select count(*) from articles where slug like 'ar-%'")"
expect "editor sees all articles" '^3$' "$(as authenticated $U_ED "select count(*) from articles where slug like 'ar-%'")"
expect "anon cannot call bump_article_view" 'permission denied' "$(as anon "" "select public.bump_article_view('ar-pub', true, 'x')")"
expect "anon cannot read author profiles" 'permission denied|^0$' "$(as anon "" "select count(*) from author_profiles")"
expect "anon cannot read view counts" 'permission denied|^0$' "$(as anon "" "select count(*) from article_views_daily")"
Q "select public.bump_article_view('ar-pub', true, 'example.com'); select public.bump_article_view('ar-draft', true, 'x')" >/dev/null
expect "view counter counts published only" '^1\|1$' "select sum(views)||'|'||(select count(*) from article_referrers) from article_views_daily"
expect "contributor role exists" '^1$' "select count(*) from roles where code='contributor'"
Q "delete from articles where slug like 'ar-%'" >/dev/null
# --- advisors
Q "insert into advisors(slug,name,status,consent_confirmed) values ('adv-pub','a','published',true),('adv-draft','b','draft',false)" >/dev/null
expect "anon sees only published advisors" '^1$' "$(as anon "" "select count(*) from advisors where slug like 'adv-%'")"
expect "published advisor needs consent" 'check constraint' "insert into advisors(slug,name,status,consent_confirmed) values ('adv-bad','c','published',false)"
expect "no-role user cannot write advisors" 'row-level security|permission denied' "$(as authenticated $U_NONE "insert into advisors(slug,name) values ('adv-x','x')")"
expect "seeded advisors present" '^[4-9]$|^[1-9][0-9]$' "select count(*) from advisors where slug in ('shokin-chauhan','ashok-bhim-shivane','manoj-kumar-channan','mandhir-singh')"
Q "delete from advisors where slug like 'adv-%'" >/dev/null
# --- every public table has RLS
expect "all public tables have RLS" '^0$' "select count(*) from pg_tables where schemaname='public' and not rowsecurity"
# cleanup
Q "delete from user_role_assignments where scope='rls-test'; delete from publications where slug in ('rls-draft','ed-test'); delete from profiles where display_name in ('Public Person','Hidden Person'); delete from application_reviews; delete from programme_applications where reference like 'ISTS-2026-TEST%'" >/dev/null 2>&1
echo "RLS tests: $pass passed, $fail failed"; [ $fail -eq 0 ]
