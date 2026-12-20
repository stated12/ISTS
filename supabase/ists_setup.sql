-- ISTS Institute: schema. Safe to re-run (idempotent).
create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- identity and access ----------
create table if not exists public.roles (code text primary key, label text not null, description text);
insert into public.roles (code, label) values
 ('super_admin','Super Administrator'),('managing_editor','Managing Editor'),('research_director','Research Director'),
 ('reviewer','Reviewer'),('programme_manager','Programme Manager'),('finance_viewer','Finance/Audit Viewer'),
 ('communications_editor','Communications Editor'),('auditor','Auditor')
on conflict (code) do nothing;

create table if not exists public.user_role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null references public.roles(code),
  scope text not null default '',
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, role, scope)
);
create index if not exists ura_user_idx on public.user_role_assignments(user_id);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  display_name text not null,
  email text,
  designation text,
  biography text,
  affiliation text,
  expertise text,
  body_slug text,
  category text,
  photo_path text,
  consent boolean not null default false,
  consent_date date,
  visibility text not null default 'private' check (visibility in ('public','private')),
  affiliation_verified boolean not null default false,
  conflicts_declared boolean not null default false,
  approved boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not (approved and visibility = 'public' and not consent))
);

-- ---------- content ----------
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, body text not null default '',
  seo_title text, seo_description text, status text not null default 'draft' check (status in ('draft','published')),
  updated_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.page_versions (
  id uuid primary key default gen_random_uuid(), page_id uuid not null references public.pages(id) on delete cascade,
  version int not null, snapshot jsonb not null, created_by uuid references auth.users(id), created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), unique (page_id, version)
);
create table if not exists public.navigation_items (
  id uuid primary key default gen_random_uuid(), label text not null, href text not null, parent_id uuid references public.navigation_items(id) on delete cascade,
  position int not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(), bucket text not null, path text not null, alt_text text, approved boolean not null default false,
  uploaded_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (bucket, path)
);

create table if not exists public.research_divisions (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, summary text not null, description text not null,
  questions jsonb not null default '[]', outputs text, programmes jsonb not null default '[]', reading jsonb not null default '[]',
  sort_order int not null default 0, status text not null default 'published', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.research_projects (
  id uuid primary key default gen_random_uuid(), division_id uuid references public.research_divisions(id) on delete set null, title text not null, summary text,
  status text not null default 'proposed', lead_name text, visibility text not null default 'private' check (visibility in ('public','private')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.research_projects(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null, role text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.research_projects(id) on delete cascade,
  title text not null, due_date date, done boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(), slug text unique not null,
  type text not null check (type in ('research-paper','policy-brief','working-paper','strategic-report','technology-assessment','annual-review','expert-perspective','event-proceedings','public-explainer')),
  title text not null, subtitle text, abstract text not null, executive_summary text, body jsonb not null default '[]',
  division_slug text, keywords text[] not null default '{}', disclosures text, reviewer_status text not null default 'pending',
  version int not null default 1, doi text, licence text not null default 'All rights reserved unless stated', correction_notice text, pdf_path text,
  status text not null default 'draft' check (status in ('draft','in_review','approved','published','retracted')),
  published_at date, last_reviewed date, created_by uuid references auth.users(id), approved_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists pub_status_idx on public.publications(status, published_at desc);
create table if not exists public.publication_authors (
  id uuid primary key default gen_random_uuid(), publication_id uuid not null references public.publications(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null, name text not null, affiliation text, affiliation_consent boolean not null default false,
  position int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.publication_references (
  id uuid primary key default gen_random_uuid(), publication_id uuid not null references public.publications(id) on delete cascade,
  title text not null, publisher text, year text, url text, position int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.publication_reviews (
  id uuid primary key default gen_random_uuid(), publication_id uuid not null references public.publications(id) on delete cascade,
  reviewer_id uuid references auth.users(id), status text not null default 'assigned', notes text, conflict_declared boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.publication_versions (
  id uuid primary key default gen_random_uuid(), publication_id uuid not null references public.publications(id) on delete cascade,
  version int not null, snapshot jsonb not null, created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (publication_id, version)
);
create table if not exists public.corrections (
  id uuid primary key default gen_random_uuid(), publication_id uuid references public.publications(id) on delete cascade, technology_id uuid,
  notice text not null, kind text not null default 'correction' check (kind in ('correction','retraction','right-of-reply')),
  created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.technology_categories (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.technology_profiles (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, category_id uuid references public.technology_categories(id),
  category text not null, summary text not null, civilian text not null, relevance text not null,
  maturity text not null default 'Not independently assessed' check (maturity in ('Concept','Early Research','Laboratory Demonstration','Prototype','Pilot','Established Deployment','Not independently assessed')),
  india_context text, policy text, limitations text, questions jsonb not null default '[]',
  disclaimer text not null default 'Foundational overview. Not a technical certification or procurement recommendation.',
  author text, reviewer text, last_reviewed date, correction_history jsonb not null default '[]',
  status text not null default 'draft' check (status in ('draft','in_review','published','retired')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.technology_evidence (
  id uuid primary key default gen_random_uuid(), technology_id uuid not null references public.technology_profiles(id) on delete cascade,
  description text not null, source text, supports_maturity text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.technology_references (
  id uuid primary key default gen_random_uuid(), technology_id uuid not null references public.technology_profiles(id) on delete cascade,
  title text not null, publisher text, year text, url text, position int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.technology_reviews (
  id uuid primary key default gen_random_uuid(), technology_id uuid not null references public.technology_profiles(id) on delete cascade,
  reviewer_id uuid references auth.users(id), status text not null default 'assigned', notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, status_note text, summary text not null, description text not null,
  details jsonb not null default '[]', cta_label text, cta_href text, sort_order int not null default 0, status text not null default 'published',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- ---------- applications and workflows ----------
create table if not exists public.programme_applications (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  kind text not null,
  applicant_name text not null, applicant_email text not null, organisation text,
  data jsonb not null default '{}',
  status text not null default 'Submitted' check (status in ('Draft','Submitted','Completeness Review','Under Review','Clarification Requested','Approved','Declined','Withdrawn','Closed')),
  internal_notes text, decision_reason text, assigned_to uuid references auth.users(id),
  consent_notice_version text not null, ack_email_status text not null default 'pending',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists pa_kind_status_idx on public.programme_applications(kind, status, created_at desc);
create table if not exists public.application_documents (
  id uuid primary key default gen_random_uuid(), application_id uuid not null references public.programme_applications(id) on delete cascade,
  bucket text not null default 'submissions', path text not null, original_name text, size_bytes int, content_type text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.application_reviews (
  id uuid primary key default gen_random_uuid(), application_id uuid not null references public.programme_applications(id) on delete cascade,
  reviewer_id uuid not null references auth.users(id), assigned_by uuid references auth.users(id),
  conflict_declared boolean, conflict_notes text, recommendation text, notes text, status text not null default 'assigned',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (application_id, reviewer_id)
);
create table if not exists public.application_status_history (
  id uuid primary key default gen_random_uuid(), application_id uuid not null references public.programme_applications(id) on delete cascade,
  from_status text, to_status text not null, actor text not null, reason text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create or replace view public.fellowship_applications with (security_invoker = true) as select * from public.programme_applications where kind = 'fellowship';
create or replace view public.partnership_enquiries with (security_invoker = true) as
  select * from public.programme_applications where kind in ('university','startup-industry','international','funding');
create table if not exists public.fellowship_calls (
  id uuid primary key default gen_random_uuid(), title text not null, summary text, eligibility text, selection_criteria text, stipend_status text not null default 'not confirmed',
  opens_on date, closes_on date, status text not null default 'draft' check (status in ('draft','open','closed')), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.fellowship_reviews (
  id uuid primary key default gen_random_uuid(), application_id uuid not null references public.programme_applications(id) on delete cascade,
  reviewer_id uuid references auth.users(id), score int, notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- ---------- events ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, purpose text not null,
  starts_at timestamptz not null, ends_at timestamptz, timezone text not null default 'Asia/Kolkata', venue text, online_link text,
  agenda text, registration_terms text, accessibility text, privacy_notice text, cancellation_info text, capacity int,
  status text not null default 'draft' check (status in ('draft','published','cancelled','completed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.event_speakers (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade, name text not null, affiliation text,
  consent boolean not null default false, confirmed boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade, reference text unique not null,
  name text not null, email text not null, organisation text, access_needs text, consent_notice_version text not null, status text not null default 'registered' check (status in ('registered','cancelled','waitlist')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (event_id, email)
);
create table if not exists public.event_attendance (
  id uuid primary key default gen_random_uuid(), registration_id uuid not null references public.event_registrations(id) on delete cascade, attended boolean not null default false,
  marked_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.event_resources (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade, title text not null, url text,
  authorised boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- ---------- partnerships ----------
create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(), name text not null, kind text, website text, relationship text, status text not null default 'prospect',
  notes text, next_action text, consent_to_list boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.partnership_contacts (
  id uuid primary key default gen_random_uuid(), organisation_id uuid not null references public.organisations(id) on delete cascade, name text not null, email text, role text,
  consent boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.agreements (
  id uuid primary key default gen_random_uuid(), organisation_id uuid not null references public.organisations(id) on delete cascade, title text not null,
  status text not null default 'draft', signed_on date, file_path text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.meeting_records (
  id uuid primary key default gen_random_uuid(), organisation_id uuid references public.organisations(id) on delete cascade, held_on date, summary text, next_actions text,
  created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- ---------- newsroom ----------
create table if not exists public.newsroom_categories (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
insert into public.newsroom_categories (slug, name) values
 ('institute-announcements','Institute Announcements'),('research-releases','Research Releases'),('events','Events'),
 ('fellowship-updates','Fellowship Updates'),('partnerships','Partnerships'),('media-statements','Media Statements')
on conflict (slug) do nothing;
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(), slug text unique not null, category_slug text references public.newsroom_categories(slug), title text not null, summary text,
  body text not null, author text not null, source_links jsonb not null default '[]', correction_channel text not null default 'Write to us via the contact page.',
  status text not null default 'draft' check (status in ('draft','in_review','approved','published')), published_at date, approved_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.press_contacts (
  id uuid primary key default gen_random_uuid(), name text not null, role text, email text, public boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- ---------- privacy, governance, operations ----------
create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(), subject_email text not null, purpose text not null, notice_version text not null, reference text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.privacy_requests (
  id uuid primary key default gen_random_uuid(), email text not null, kind text not null default 'access', details text, status text not null default 'received',
  due_on date, handled_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.retention_jobs (
  id uuid primary key default gen_random_uuid(), table_name text not null, retention_days int not null, description text, last_run_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.conflict_declarations (
  id uuid primary key default gen_random_uuid(), person_name text not null, user_id uuid references auth.users(id), context text, declaration text not null, declared_on date not null default current_date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.ethics_reviews (
  id uuid primary key default gen_random_uuid(), subject text not null, subject_ref text, outcome text not null default 'pending', notes text, reviewed_on date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.risk_register (
  id uuid primary key default gen_random_uuid(), title text not null, description text, likelihood text, impact text, mitigation text, owner text, status text not null default 'open',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.incident_register (
  id uuid primary key default gen_random_uuid(), title text not null, description text, severity text, reported_to_authority boolean not null default false, status text not null default 'open',
  occurred_on date, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key, at timestamptz not null default now(), actor_id uuid, actor_email text, action text not null,
  resource text, resource_id text, detail jsonb not null default '{}', ip text
);
create index if not exists audit_at_idx on public.audit_logs(at desc);
create or replace function public.audit_logs_immutable() returns trigger language plpgsql as $$
begin raise exception 'audit_logs is append-only'; end $$;
drop trigger if exists audit_no_update on public.audit_logs;
create trigger audit_no_update before update or delete on public.audit_logs for each row execute function public.audit_logs_immutable();
drop trigger if exists audit_no_truncate on public.audit_logs;
create trigger audit_no_truncate before truncate on public.audit_logs for each statement execute function public.audit_logs_immutable();

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(), kind text not null, message text not null, read boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(), code text unique not null, subject text not null, body text not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.email_log (
  id uuid primary key default gen_random_uuid(), to_email text not null, template text, reference text, status text not null, error text, created_at timestamptz not null default now()
);
create table if not exists public.system_settings (
  key text primary key, value jsonb not null default '{}', updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);
create table if not exists public.rate_limits (
  bucket text not null, window_start timestamptz not null, hits int not null default 1, primary key (bucket, window_start)
);

-- updated_at triggers
do $$ declare t text; begin
  for t in select table_name from information_schema.columns where table_schema='public' and column_name='updated_at'
    and table_name in (select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE') loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
-- ISTS Institute: Row Level Security and storage rules. Safe to re-run.
create or replace function public.has_any_role(rs text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_role_assignments where user_id = auth.uid() and role = any(rs));
$$;
create or replace function public.has_role(r text) returns boolean
language sql stable security definer set search_path = public as $$ select public.has_any_role(array[r]); $$;
revoke all on function public.has_any_role(text[]) from public, anon;
revoke all on function public.has_role(text) from public, anon;
grant execute on function public.has_any_role(text[]) to authenticated;
grant execute on function public.has_role(text) to authenticated;

-- Enable RLS on every table in public.
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

create or replace procedure public._staff_policy(tbl text, read_roles text[], write_roles text[]) language plpgsql as $$
begin
  execute format('drop policy if exists staff_read on public.%I', tbl);
  execute format('create policy staff_read on public.%I for select to authenticated using (public.has_any_role(%L))', tbl, read_roles);
  execute format('drop policy if exists staff_write on public.%I', tbl);
  execute format('create policy staff_write on public.%I for all to authenticated using (public.has_any_role(%L)) with check (public.has_any_role(%L))', tbl, write_roles, write_roles);
end $$;

create or replace procedure public._public_read(tbl text, cond text) language plpgsql as $$
begin
  execute format('drop policy if exists public_read on public.%I', tbl);
  execute format('create policy public_read on public.%I for select to anon, authenticated using (%s)', tbl, cond);
end $$;

do $$
declare
  ALL_STAFF text[] := array['super_admin','managing_editor','research_director','reviewer','programme_manager','finance_viewer','communications_editor','auditor'];
  EDIT text[] := array['super_admin','managing_editor'];
  RES text[] := array['super_admin','managing_editor','research_director'];
  t text;
begin
  -- editorial content
  foreach t in array array['pages','page_versions','navigation_items','media_assets','research_divisions','programmes','technology_categories','newsroom_categories','corrections'] loop
    call public._staff_policy(t, ALL_STAFF, EDIT);
  end loop;
  foreach t in array array['publications','publication_authors','publication_references','publication_versions','technology_profiles','technology_evidence','technology_references','research_projects','project_members','project_milestones'] loop
    call public._staff_policy(t, ALL_STAFF, RES);
  end loop;
  call public._staff_policy('publication_reviews', array['super_admin','managing_editor','research_director','reviewer','auditor'], RES);
  call public._staff_policy('technology_reviews', array['super_admin','managing_editor','research_director','reviewer','auditor'], RES);
  call public._staff_policy('news_articles', ALL_STAFF, array['super_admin','managing_editor','communications_editor']);
  call public._staff_policy('press_contacts', ALL_STAFF, array['super_admin','managing_editor','communications_editor']);
  call public._staff_policy('profiles', ALL_STAFF, array['super_admin','managing_editor']);
  -- events and programmes
  foreach t in array array['events','event_speakers','event_resources','event_attendance','fellowship_calls'] loop
    call public._staff_policy(t, ALL_STAFF, array['super_admin','managing_editor','programme_manager']);
  end loop;
  call public._staff_policy('event_registrations', array['super_admin','programme_manager','auditor'], array['super_admin','programme_manager']);
  -- applications (reviewers see only assigned ones: see policies below)
  call public._staff_policy('programme_applications', array['super_admin','programme_manager','research_director','auditor'], array['super_admin','programme_manager','research_director']);
  call public._staff_policy('application_documents', array['super_admin','programme_manager','research_director','auditor'], array['super_admin','programme_manager','research_director']);
  call public._staff_policy('application_reviews', array['super_admin','programme_manager','research_director','auditor'], array['super_admin','programme_manager','research_director']);
  call public._staff_policy('application_status_history', array['super_admin','programme_manager','research_director','auditor'], array['super_admin']);
  call public._staff_policy('fellowship_reviews', array['super_admin','programme_manager','auditor'], array['super_admin','programme_manager']);
  -- partnerships
  foreach t in array array['organisations','partnership_contacts','agreements','meeting_records'] loop
    call public._staff_policy(t, array['super_admin','programme_manager','auditor'], array['super_admin','programme_manager']);
  end loop;
  -- governance and finance-adjacent registers
  foreach t in array array['conflict_declarations','ethics_reviews','risk_register','incident_register','retention_jobs'] loop
    call public._staff_policy(t, array['super_admin','auditor','finance_viewer'], array['super_admin']);
  end loop;
  call public._staff_policy('consent_records', array['super_admin','auditor'], array['super_admin']);
  call public._staff_policy('privacy_requests', array['super_admin','auditor'], array['super_admin']);
  call public._staff_policy('email_log', array['super_admin','auditor','programme_manager'], array['super_admin']);
  call public._staff_policy('email_templates', array['super_admin'], array['super_admin']);
  call public._staff_policy('system_settings', array['super_admin'], array['super_admin']);
  call public._staff_policy('admin_notifications', ALL_STAFF, array['super_admin']);
  call public._staff_policy('roles', ALL_STAFF, array['super_admin']);
  call public._staff_policy('user_role_assignments', array['super_admin','auditor'], array['super_admin']);
end $$;

-- Users can see their own role assignments (needed to resolve their own session).
drop policy if exists own_roles on public.user_role_assignments;
create policy own_roles on public.user_role_assignments for select to authenticated using (user_id = auth.uid());

-- Reviewers: only applications and publications assigned to them.
drop policy if exists reviewer_assigned on public.programme_applications;
create policy reviewer_assigned on public.programme_applications for select to authenticated
  using (exists (select 1 from public.application_reviews r where r.application_id = programme_applications.id and r.reviewer_id = auth.uid()));
drop policy if exists reviewer_assigned on public.application_reviews;
create policy reviewer_assigned on public.application_reviews for select to authenticated using (reviewer_id = auth.uid());
drop policy if exists reviewer_update_own on public.application_reviews;
create policy reviewer_update_own on public.application_reviews for update to authenticated using (reviewer_id = auth.uid()) with check (reviewer_id = auth.uid());
drop policy if exists reviewer_assigned on public.application_documents;
create policy reviewer_assigned on public.application_documents for select to authenticated
  using (exists (select 1 from public.application_reviews r where r.application_id = application_documents.application_id and r.reviewer_id = auth.uid()));
drop policy if exists reviewer_assigned on public.publication_reviews;
create policy reviewer_assigned on public.publication_reviews for select to authenticated using (reviewer_id = auth.uid());

-- Audit logs: read for auditors and super admins only. No insert/update/delete via the API (the server writes with the service role).
drop policy if exists audit_read on public.audit_logs;
create policy audit_read on public.audit_logs for select to authenticated using (public.has_any_role(array['super_admin','auditor']));

-- Public reads: published and approved content only.
call public._public_read('pages', $c$status = 'published'$c$);
call public._public_read('navigation_items', $c$visible$c$);
call public._public_read('research_divisions', $c$status = 'published'$c$);
call public._public_read('programmes', $c$status = 'published'$c$);
call public._public_read('technology_categories', $c$true$c$);
call public._public_read('newsroom_categories', $c$true$c$);
call public._public_read('publications', $c$status = 'published'$c$);
call public._public_read('publication_authors', $c$exists (select 1 from public.publications p where p.id = publication_id and p.status = 'published')$c$);
call public._public_read('publication_references', $c$exists (select 1 from public.publications p where p.id = publication_id and p.status = 'published')$c$);
call public._public_read('technology_profiles', $c$status = 'published'$c$);
call public._public_read('technology_references', $c$exists (select 1 from public.technology_profiles p where p.id = technology_id and p.status = 'published')$c$);
call public._public_read('corrections', $c$publication_id is not null and exists (select 1 from public.publications p where p.id = publication_id and p.status in ('published','retracted'))$c$);
call public._public_read('events', $c$status in ('published','completed')$c$);
call public._public_read('event_speakers', $c$consent and confirmed and exists (select 1 from public.events e where e.id = event_id and e.status in ('published','completed'))$c$);
call public._public_read('event_resources', $c$authorised$c$);
call public._public_read('news_articles', $c$status = 'published'$c$);
call public._public_read('press_contacts', $c$public$c$);
call public._public_read('profiles', $c$approved and consent and visibility = 'public'$c$);
call public._public_read('fellowship_calls', $c$status = 'open'$c$);
call public._public_read('media_assets', $c$approved$c$);
call public._public_read('research_projects', $c$visibility = 'public'$c$);

-- Public profiles: anonymous visitors may not read email addresses (column-level grant).
revoke select on public.profiles from anon;
grant select (id, display_name, designation, biography, affiliation, expertise, body_slug, category, photo_path, approved, visibility, consent) on public.profiles to anon;

-- Private tables get no anon access at all.
revoke all on public.programme_applications, public.application_documents, public.application_reviews, public.application_status_history,
  public.event_registrations, public.event_attendance, public.consent_records, public.privacy_requests, public.email_log, public.audit_logs,
  public.system_settings, public.email_templates, public.organisations, public.partnership_contacts, public.agreements, public.meeting_records,
  public.user_role_assignments, public.roles, public.rate_limits, public.admin_notifications, public.conflict_declarations, public.ethics_reviews,
  public.risk_register, public.incident_register, public.retention_jobs, public.fellowship_reviews, public.publication_reviews, public.technology_reviews
  from anon;
revoke all on public.audit_logs from authenticated;
grant select on public.audit_logs to authenticated;
revoke all on public.rate_limits from authenticated;
revoke all on public.fellowship_applications, public.partnership_enquiries from anon;

-- ---------- storage ----------
insert into storage.buckets (id, name, public) values ('submissions', 'submissions', false) on conflict (id) do update set public = false;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('public-assets', 'public-assets', true, 5242880, array['image/png','image/jpeg','image/webp','image/svg+xml']) on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('publications', 'publications', true, 26214400, array['application/pdf']) on conflict (id) do nothing;

drop policy if exists "public read assets" on storage.objects;
create policy "public read assets" on storage.objects for select to anon, authenticated using (bucket_id in ('public-assets','publications'));
drop policy if exists "editors write assets" on storage.objects;
create policy "editors write assets" on storage.objects for all to authenticated
  using (bucket_id in ('public-assets','publications') and public.has_any_role(array['super_admin','managing_editor']))
  with check (bucket_id in ('public-assets','publications') and public.has_any_role(array['super_admin','managing_editor']));
-- The 'submissions' bucket has no anon or broad policy. Staff read via short-lived signed URLs created server-side after a role check.
drop policy if exists "staff read submissions" on storage.objects;
create policy "staff read submissions" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and public.has_any_role(array['super_admin','programme_manager','research_director']));

-- Rate limiting helper: increments and returns the hit count for a bucket/window. Service role only.
create or replace function public.bump_rate_limit(p_bucket text, p_window timestamptz) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into public.rate_limits (bucket, window_start, hits) values (p_bucket, p_window, 1)
  on conflict (bucket, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into n;
  return n;
end $$;
revoke all on function public.bump_rate_limit(text, timestamptz) from public, anon, authenticated;
grant execute on function public.bump_rate_limit(text, timestamptz) to service_role;
-- GENERATED by scripts/gen-seed.ts. Idempotent. Run after 0001 and 0002. Contains no credentials and no people.
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('future-defence-technologies','Future Defence Technologies','Public-domain study of aerospace, space systems, materials, simulation and sensors.','Studies the strategic, industrial, policy and resilience implications of aerospace, space systems, advanced materials, simulation, sensors and emerging defence technologies. The division focuses on public-domain research, technology trends, industrial ecosystems, safety, governance and lawful innovation pathways.','["Which technology trends are most likely to shape India''s industrial and research ecosystem over the next decade?","How do technology transfer and procurement policies affect lawful innovation pathways for universities and startups?","What evidence exists on the maturity and safety of emerging aerospace and sensing technologies?","Which public research gaps limit informed policy debate?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["dual-use-technology-translation-initiative","india-future-security-review"]'::jsonb,'[{"title":"Policy for Transfer of Technology 2025","publisher":"DRDO","year":"2025","url":"https://drdo.gov.in/drdo/en/documents/acts-and-policies/drdo-policy-transfer-technology-2025"},{"title":"iDEX: how to apply and programme overview","publisher":"Innovations for Defence Excellence","url":"https://idex.gov.in/faq"},{"title":"Indian Space Research Organisation","publisher":"ISRO","url":"https://www.isro.gov.in"},{"title":"Indian National Space Promotion and Authorization Centre","publisher":"IN-SPACe","url":"https://www.inspace.gov.in"}]'::jsonb,0,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('internal-security-critical-infrastructure','Internal Security & Critical Infrastructure','Policy research on public safety, infrastructure resilience and crisis coordination.','Examines public safety, critical infrastructure resilience, emergency preparedness, secure public systems, crisis coordination and the societal impacts of technology. Research is policy-oriented and does not provide operational targeting, surveillance or enforcement playbooks.','["What governance arrangements help operators of essential services maintain continuity during disruption?","How should technology be assessed for public-safety use while protecting civil liberties?","What does evidence say about exercising and learning from incidents?","How can supplier and dependency risks be made visible to decision makers?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["future-security-dialogues","technology-readiness-policy-assessment"]'::jsonb,'[{"title":"Cybersecurity Framework 2.0","publisher":"NIST","year":"2024","url":"https://www.nist.gov/cyberframework"},{"title":"National Disaster Management Plan and guidelines","publisher":"NDMA, Government of India","url":"https://ndma.gov.in"},{"title":"Indian Computer Emergency Response Team: directions, advisories and guidelines","publisher":"CERT-In","url":"https://www.cert-in.org.in"}]'::jsonb,1,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('cybersecurity-digital-sovereignty','Cybersecurity & Digital Sovereignty','Defensive, authorised research on cyber resilience, data governance and AI security.','Explores cyber resilience, secure digital infrastructure, identity protection, data governance, AI security, incident preparedness and institutional capacity. The division promotes defensive, authorised and responsible cybersecurity research only.','["How can small organisations reach a credible baseline of cyber resilience?","What are the governance implications of the Digital Personal Data Protection framework for research and industry?","How should incident reporting obligations be understood and practised?","What security considerations arise when AI systems are deployed in public services?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["indian-responsible-technology-challenge","technology-readiness-policy-assessment"]'::jsonb,'[{"title":"Cybersecurity Framework 2.0","publisher":"NIST","year":"2024","url":"https://www.nist.gov/cyberframework"},{"title":"Indian Computer Emergency Response Team: directions, advisories and guidelines","publisher":"CERT-In","url":"https://www.cert-in.org.in"},{"title":"CERT-In and cybersecurity measures overview","publisher":"PIB, Government of India","url":"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2116341"},{"title":"Digital Personal Data Protection Rules, 2025: notification","publisher":"PIB, Government of India","year":"2025","url":"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014"},{"title":"ISO/IEC 27001 information security management","publisher":"ISO","url":"https://www.iso.org/isoiec-27001-information-security.html"}]'::jsonb,2,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('ai-robotics-autonomous-systems','Artificial Intelligence, Robotics & Autonomous Systems','AI assurance, human oversight and robotics governance for civilian applications.','Studies AI assurance, reliability, human oversight, robotics governance, safety engineering, accountability, evaluation and civilian applications. It does not develop or provide instructions for weaponisation or autonomous harmful action.','["What makes human oversight meaningful rather than symbolic in high-impact settings?","How should AI systems be evaluated and monitored after deployment?","What liability and accountability questions arise from robotic systems used in civilian response?","Which assurance practices are practical for Indian startups and public bodies?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["technology-readiness-policy-assessment","women-in-security-technology"]'::jsonb,'[{"title":"AI Risk Management Framework (AI RMF 1.0)","publisher":"NIST","year":"2023","url":"https://www.nist.gov/itl/ai-risk-management-framework"},{"title":"OECD AI Principles","publisher":"OECD","url":"https://oecd.ai/en/ai-principles"},{"title":"IndiaAI Mission","publisher":"Government of India","url":"https://indiaai.gov.in"}]'::jsonb,3,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('emerging-strategic-technologies','Emerging & Strategic Technologies','Quantum, semiconductors, photonics, communications, biotechnology and manufacturing.','Tracks quantum technologies, semiconductors, photonics, advanced communications, sensors, biotechnology and advanced manufacturing. Research considers supply chains, standards, talent, investment, strategic dependencies and responsible adoption.','["Which strategic dependencies in electronics and advanced manufacturing are best documented, and which are not?","What is a realistic maturity timeline for quantum technologies and the cryptographic transition?","How do standards and skills shape domestic capacity?","What biosafety and oversight practices accompany advanced biotechnology research?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["dual-use-technology-translation-initiative","india-future-security-review"]'::jsonb,'[{"title":"India Semiconductor Mission","publisher":"Government of India","url":"https://www.ism.gov.in"},{"title":"National Quantum Mission","publisher":"Department of Science & Technology","url":"https://dst.gov.in"},{"title":"Post-Quantum Cryptography project","publisher":"NIST","year":"2024","url":"https://csrc.nist.gov/projects/post-quantum-cryptography"},{"title":"Indian standards and conformity assessment","publisher":"Bureau of Indian Standards","url":"https://www.bis.gov.in"}]'::jsonb,4,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('disaster-resilience-humanitarian-security','Disaster Resilience & Humanitarian Security','Early warning, resilient communications and technology for humanitarian response.','Studies early warning, emergency logistics, resilient communications, search-and-rescue support, public health preparedness and technology for humanitarian response. Work prioritises civilian protection and interoperability.','["How do warning systems perform when power and connectivity fail?","How can accessibility and language needs be built into public alerts?","What interoperability barriers affect coordination between agencies and volunteers?","How should privacy be protected in disaster data sharing?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["future-security-dialogues","indian-responsible-technology-challenge"]'::jsonb,'[{"title":"Sendai Framework for Disaster Risk Reduction 2015-2030","publisher":"UNDRR","year":"2015","url":"https://www.undrr.org/implementing-sendai-framework/what-sendai-framework"},{"title":"National Disaster Management Plan and guidelines","publisher":"NDMA, Government of India","url":"https://ndma.gov.in"},{"title":"Indian Space Research Organisation","publisher":"ISRO","url":"https://www.isro.gov.in"}]'::jsonb,5,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.research_divisions (slug,name,summary,description,questions,outputs,programmes,reading,sort_order,status) values ('strategic-policy-geopolitics-future-studies','Strategic Policy, Geopolitics & Future Studies','Strategic autonomy, technology competition, supply chains and foresight scenarios.','Examines strategic autonomy, international technology competition, policy frameworks, supply-chain resilience, international cooperation, foresight scenarios and the implications of technological change for India''s long-term interests.','["How should uncertainty be stated in long-range technology foresight?","What do public sources show about supply-chain concentration in critical technologies?","How do international norms and export-control regimes shape research collaboration?","Which policy instruments have supported domestic technology capacity, and with what evidence of effect?"]'::jsonb,'Annual research agenda; at least one public explainer; expert commentary; policy questions; a curated source list; and a maintained list of research gaps.','["india-future-security-review","young-strategic-thinkers-fellowship"]'::jsonb,'[{"title":"OECD AI Principles","publisher":"OECD","url":"https://oecd.ai/en/ai-principles"},{"title":"Ministry of Electronics and Information Technology","publisher":"Government of India","url":"https://www.meity.gov.in"},{"title":"India Semiconductor Mission","publisher":"Government of India","url":"https://www.ism.gov.in"}]'::jsonb,6,'published') on conflict (slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,questions=excluded.questions,outputs=excluded.outputs,programmes=excluded.programmes,reading=excluded.reading,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('dual-use-technology-translation-initiative','Dual-Use Technology Translation Initiative','Proposed programme. Dates, eligibility and funding will be published only once confirmed.','A structured research programme examining the responsible civilian and resilience relevance of technologies.','A non-operational research and collaboration programme that maps civilian technologies, evaluates evidence and maturity, identifies safety and governance questions, and connects researchers with lawful civilian resilience applications. Assessments consider maturity, safety, governance, legal constraints, social impact and pathways for lawful collaboration.','[{"h":"Scope limits","items":["No weapon design, targeting or tactical guidance.","No collection of classified requirements.","Public-domain technologies only."]},{"h":"Outputs","items":["Evidence summaries","Maturity confidence statements","Policy and safety questions","Referrals to lawful collaboration routes"]}]'::jsonb,'Submit a technology','/collaborate/technology-submission',0,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('india-future-security-review','India Future Security Review','Proposed inaugural edition: India''s Security Technology Landscape 2035.','Annual flagship publication on technology trends, ecosystem, policy and resilience.','Annual flagship research publication. The proposed inaugural edition will map major technology trends, institutional capabilities, policy questions, research gaps and responsible innovation priorities using public sources, expert review and transparent methodology.','[{"h":"Scope","items":["Technology trends","Institutional and industrial ecosystem","Public policy and research gaps","Resilience and future scenarios"]},{"h":"Deliverables","items":["Report","Executive summary","Public data appendix","Expert roundtable","Annual update"]},{"h":"Method","items":["Public-source research","Transparent inclusion criteria","Expert review","Explicit uncertainty"]}]'::jsonb,'Register research interest','/collaborate/researcher',1,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('young-strategic-thinkers-fellowship','Young Strategic Thinkers Fellowship','Proposed programme. Dates, eligibility and funding will be published only once confirmed.','A competitive, transparent fellowship for early-career researchers.','A competitive, transparent fellowship for early-career researchers. Eligibility, selection criteria, conflicts policy, stipend status and application dates will be published accurately once confirmed. No stipend is promised at this stage.','[{"h":"Components","items":["Research methods orientation","Mentor matching","Writing workshops","Ethics training","Public-source research project","Final presentation"]}]'::jsonb,'Express interest','/collaborate/fellowship',2,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('future-security-dialogues','Future Security Dialogues','Proposed programme. Dates, eligibility and funding will be published only once confirmed.','Moderated roundtables and public webinars across disciplines.','A series of moderated roundtables and public webinars bringing together researchers, academics, industry and policy practitioners. Agendas, speaker consent, event summaries and recordings are published only where authorised.','[{"h":"Format","items":["Moderated roundtables","Public webinars","Published agendas and summaries"]}]'::jsonb,'See events','/events',3,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('indian-responsible-technology-challenge','Indian Responsible Technology Challenge','Proposed programme. Dates, eligibility and funding will be published only once confirmed.','A research and innovation challenge for civilian resilience and public-interest applications.','A research and innovation challenge for civilian resilience and public-interest applications. Problem statements, eligibility, scoring rubric, safety exclusions, IP terms, conflict declarations, review process and any funding will be published only after they are secured.','[{"h":"To be published before launch","items":["Problem statements","Eligibility and scoring rubric","Safety exclusions","IP terms","Conflict declarations","Review process"]}]'::jsonb,'Register interest','/collaborate/startup-industry',4,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('women-in-security-technology','Women in Security Technology','Proposed programme. Dates, eligibility and funding will be published only once confirmed.','Visibility, mentorship and leadership for women across security technology and policy.','A programme to increase visibility, mentorship, research participation and leadership opportunities for women across cybersecurity, engineering, policy, AI and strategic studies. Participation is voluntary and claims are kept factual.','[{"h":"Intended activities","items":["Mentorship matching","Research participation","Speaker and author opportunities"]}]'::jsonb,'Register interest','/collaborate/researcher',5,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.programmes (slug,name,status_note,summary,description,details,cta_label,cta_href,sort_order,status) values ('technology-readiness-policy-assessment','Technology Readiness & Policy Assessment','Proposed programme. Dates, eligibility and funding will be published only once confirmed.','A structured assessment of publicly documented technologies.','A structured assessment service for publicly documented technologies. Output includes an evidence summary, maturity confidence, use-case fit, risks, policy considerations and unresolved questions. It is not a certification, procurement endorsement or security clearance.','[{"h":"Output","items":["Evidence summary","Maturity confidence","Use-case fit","Risks and policy considerations","Unresolved questions"]}]'::jsonb,'Submit a technology','/collaborate/technology-submission',6,'published') on conflict (slug) do update set name=excluded.name,status_note=excluded.status_note,summary=excluded.summary,description=excluded.description,details=excluded.details,cta_label=excluded.cta_label,cta_href=excluded.cta_href,sort_order=excluded.sort_order;
insert into public.technology_categories (slug,name) values ('artificial-intelligence','Artificial intelligence') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('cybersecurity','Cybersecurity') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('space','Space') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('robotics','Robotics') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('materials','Materials') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('electronics','Electronics') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('emerging-technology','Emerging technology') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('communications','Communications') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('biotechnology','Biotechnology') on conflict (slug) do nothing;
insert into public.technology_categories (slug,name) values ('energy','Energy') on conflict (slug) do nothing;
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('artificial-intelligence-assurance','Artificial intelligence assurance',(select id from public.technology_categories where slug='artificial-intelligence'),'Artificial intelligence','Methods for testing, monitoring and governing AI systems so that they are reliable, secure, fair and accountable in use.','Health, education, logistics and public services.','AI systems used in high-impact settings can fail or be misused. Assurance practices help organisations decide when, where and how such systems should be relied upon.','Not independently assessed','India has a national AI programme (the IndiaAI Mission) and a growing community of AI developers and researchers. Practices for assurance and independent evaluation are developing and vary by sector.','Questions include human oversight, documentation, data protection obligations, procurement criteria and routes for people to challenge automated outcomes.','Assurance cannot remove all risk, and benchmarks may not reflect real conditions. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Reliability, bias and explainability.","Security of models and data.","Human oversight and accountability."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='artificial-intelligence-assurance');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='artificial-intelligence-assurance'),'AI Risk Management Framework (AI RMF 1.0)','NIST','2023','https://www.nist.gov/itl/ai-risk-management-framework',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='artificial-intelligence-assurance'),'OECD AI Principles','OECD',null,'https://oecd.ai/en/ai-principles',1);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='artificial-intelligence-assurance'),'IndiaAI Mission','Government of India',null,'https://indiaai.gov.in',2);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('cyber-resilience','Cyber resilience',(select id from public.technology_categories where slug='cybersecurity'),'Cybersecurity','The capacity of an organisation to anticipate, withstand, respond to and recover from cyber incidents.','Hospitals, banking, utilities and small businesses.','Digital services underpin essential functions. Resilience reduces the disruption caused by incidents and supports public trust.','Not independently assessed','India has a national incident response team (CERT-In) that issues directions and advisories, and a data protection framework that affects how organisations handle incidents involving personal data.','Questions include incident reporting duties, log retention, supplier oversight, leadership accountability and secure-by-design requirements. Counsel should confirm current obligations.','Frameworks describe good practice but do not guarantee outcomes, and small organisations often lack resources to apply them. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Governance and incident readiness.","Secure-by-design systems.","Recovery and continuity."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='cyber-resilience');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='cyber-resilience'),'Cybersecurity Framework 2.0','NIST','2024','https://www.nist.gov/cyberframework',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='cyber-resilience'),'Indian Computer Emergency Response Team: directions, advisories and guidelines','CERT-In',null,'https://www.cert-in.org.in',1);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='cyber-resilience'),'CERT-In and cybersecurity measures overview','PIB, Government of India',null,'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2116341',2);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='cyber-resilience'),'ISO/IEC 27001 information security management','ISO',null,'https://www.iso.org/isoiec-27001-information-security.html',3);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('satellite-enabled-resilience','Satellite-enabled resilience',(select id from public.technology_categories where slug='space'),'Space','Use of Earth observation, navigation and satellite communications to support continuity of services and disaster response.','Weather, mapping, communications and disaster monitoring.','Space-based services can provide data and connectivity when terrestrial systems are disrupted. Dependence on them also creates resilience questions of its own.','Not independently assessed','India has a national space agency (ISRO) and an authorisation and promotion body for non-government space activity (IN-SPACe).','Questions include data access and licensing, spectrum, service continuity, data quality and responsible use of imagery.','Coverage, latency, revisit time and cost constrain many applications. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Service continuity.","Data quality and access.","Responsible use and privacy."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='satellite-enabled-resilience');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='satellite-enabled-resilience'),'Indian Space Research Organisation','ISRO',null,'https://www.isro.gov.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='satellite-enabled-resilience'),'Indian National Space Promotion and Authorization Centre','IN-SPACe',null,'https://www.inspace.gov.in',1);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='satellite-enabled-resilience'),'Sendai Framework for Disaster Risk Reduction 2015-2030','UNDRR','2015','https://www.undrr.org/implementing-sendai-framework/what-sendai-framework',2);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('drones-robotics-civilian-response','Drones and robotics for civilian response',(select id from public.technology_categories where slug='robotics'),'Robotics','Uncrewed aircraft and robotic systems used in agriculture, inspection and search-and-rescue.','Agriculture, infrastructure inspection and disaster search-and-rescue.','These systems can reduce risk to people and speed up assessment. Misuse, privacy harm and airspace conflicts are recognised concerns.','Not independently assessed','India regulates civil drone operations through national drone rules and a digital airspace framework administered by the civil aviation authorities.','Questions include airspace compliance, privacy, human control, safety cases, liability and training.','Weather, endurance, payload and regulatory limits affect reliability in the field. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Safety and airspace compliance.","Privacy and data handling.","Human control and liability."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='drones-robotics-civilian-response');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='drones-robotics-civilian-response'),'Drone Rules, 2021 and related civil aviation material','Ministry of Civil Aviation','2021','https://www.civilaviation.gov.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='drones-robotics-civilian-response'),'National Disaster Management Plan and guidelines','NDMA, Government of India',null,'https://ndma.gov.in',1);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('advanced-materials','Advanced materials',(select id from public.technology_categories where slug='materials'),'Materials','Engineered materials with improved strength, weight, durability or functional properties.','Construction, transport, energy and protective equipment.','Materials underpin infrastructure, transport and protective equipment. Supply chains and standards influence resilience.','Not independently assessed','Standards, testing and manufacturing capacity are developed through national standards bodies, research laboratories and industry. Capacity differs by material class.','Questions include safety standards, environmental effects, recycling, scale-up and any export-control considerations.','Laboratory performance often differs from performance at manufacturing scale. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Lifecycle and safety.","Manufacturing scale.","Environmental effects."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='advanced-materials');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='advanced-materials'),'Indian standards and conformity assessment','Bureau of Indian Standards',null,'https://www.bis.gov.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='advanced-materials'),'Ministry of New and Renewable Energy','Government of India',null,'https://mnre.gov.in',1);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('semiconductors-photonics','Semiconductors and photonics',(select id from public.technology_categories where slug='electronics'),'Electronics','Chips, devices and light-based technologies underpinning electronics, communications and sensing.','Electronics, communications, medical devices and industrial systems.','Almost every modern system depends on semiconductors. Concentrated supply chains make capacity, skills and standards matters of resilience.','Not independently assessed','India has a national semiconductor mission supporting fabrication, packaging, design and skills initiatives.','Questions include supply-chain resilience, incentives, standards, talent pipelines and trusted-supplier practices.','Fabrication is capital-intensive and slow to scale, so announcements are not the same as production capacity. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Supply-chain resilience.","Skills and standards.","Domestic capacity."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='semiconductors-photonics');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='semiconductors-photonics'),'India Semiconductor Mission','Government of India',null,'https://www.ism.gov.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='semiconductors-photonics'),'Ministry of Electronics and Information Technology','Government of India',null,'https://www.meity.gov.in',1);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='semiconductors-photonics'),'Indian standards and conformity assessment','Bureau of Indian Standards',null,'https://www.bis.gov.in',2);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('quantum-technologies','Quantum technologies',(select id from public.technology_categories where slug='emerging-technology'),'Emerging technology','Quantum computing, communication and sensing, and the migration of cryptography in response to them.','Research, sensing and future computing.','Future quantum computers could weaken some current cryptography, so organisations are planning transitions. Quantum sensing may offer new measurement capabilities.','Not independently assessed','India has a national quantum mission coordinated through the science and technology ministries.','Questions include realistic timelines, standards for post-quantum cryptography, research funding and talent.','Claims about timelines are uncertain, and many applications remain at the research stage. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Realistic maturity.","Cryptographic transition.","Standards and talent."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='quantum-technologies');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='quantum-technologies'),'National Quantum Mission','Department of Science & Technology',null,'https://dst.gov.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='quantum-technologies'),'Post-Quantum Cryptography project','NIST','2024','https://csrc.nist.gov/projects/post-quantum-cryptography',1);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('resilient-communications','Resilient communications',(select id from public.technology_categories where slug='communications'),'Communications','Communication systems designed to remain available and interoperable during disruption.','Emergency response, remote services and critical infrastructure.','Responders and communities depend on communications when networks are stressed. Redundancy and interoperability are central.','Not independently assessed','Telecommunications are governed through national legislation, a licensing regime and a sector regulator.','Questions include spectrum for emergencies, interoperability, redundancy, accessibility and governance of shared networks.','Redundancy raises cost, and coordination between operators and agencies is difficult in practice. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Interoperability.","Availability and redundancy.","Governance."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='resilient-communications');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='resilient-communications'),'Department of Telecommunications','Government of India',null,'https://dot.gov.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='resilient-communications'),'Telecom regulation and resources','TRAI',null,'https://www.trai.gov.in',1);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='resilient-communications'),'Sendai Framework for Disaster Risk Reduction 2015-2030','UNDRR','2015','https://www.undrr.org/implementing-sendai-framework/what-sendai-framework',2);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('biotechnology-biosecurity-preparedness','Biotechnology and biosecurity preparedness',(select id from public.technology_categories where slug='biotechnology'),'Biotechnology','Biological research and preparedness practices that protect public health while managing safety risks.','Diagnostics, public health and biosafety.','Biological research brings large public benefit and requires careful oversight. This profile is limited to governance and preparedness and contains no technical or procedural detail.','Not independently assessed','Biosafety is overseen through national guidelines and committees, and public-health research is coordinated by national agencies.','Questions include responsible research, laboratory safety, public-health readiness and institutional oversight.','Oversight capacity varies between institutions, and this profile deliberately omits technical detail. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Responsible research.","Safety and oversight.","Public-health readiness."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='biotechnology-biosecurity-preparedness');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='biotechnology-biosecurity-preparedness'),'Laboratory Biosafety Manual, 4th edition','World Health Organization','2020','https://www.who.int',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='biotechnology-biosecurity-preparedness'),'Biosafety and recombinant DNA guidelines','Department of Biotechnology',null,'https://dbtindia.gov.in',1);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='biotechnology-biosecurity-preparedness'),'Indian Council of Medical Research','ICMR',null,'https://icmr.gov.in',2);
insert into public.technology_profiles (slug,title,category_id,category,summary,civilian,relevance,maturity,india_context,policy,limitations,questions,disclaimer,author,reviewer,last_reviewed,status) values ('energy-storage-grid-resilience','Energy storage and grid resilience',(select id from public.technology_categories where slug='energy'),'Energy','Batteries and other storage that integrate renewable power and provide backup during outages.','Renewable integration, transport and backup power.','Reliable electricity underpins every essential service. Storage can improve continuity but raises safety, recycling and supply-chain questions.','Not independently assessed','Grid planning is coordinated through national electricity and renewable-energy authorities, and storage deployment is expanding.','Questions include safety standards, recycling, supply chains for critical minerals and continuity planning.','Cost, degradation and fire-safety management affect deployment. Maturity: Not independently assessed. This is a field-level overview, and maturity varies widely between applications within it.','["Safety and recycling.","Supply chains.","Continuity of supply."]'::jsonb,'Foundational overview. Not a technical certification or procurement recommendation.','ISTS Institute editorial (AI-assisted draft)','Pending independent review','2026-12-14','published') on conflict (slug) do update set title=excluded.title,category=excluded.category,summary=excluded.summary,civilian=excluded.civilian,relevance=excluded.relevance,maturity=excluded.maturity,india_context=excluded.india_context,policy=excluded.policy,limitations=excluded.limitations,questions=excluded.questions,disclaimer=excluded.disclaimer,last_reviewed=excluded.last_reviewed;
delete from public.technology_references where technology_id=(select id from public.technology_profiles where slug='energy-storage-grid-resilience');
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='energy-storage-grid-resilience'),'Central Electricity Authority','Government of India',null,'https://cea.nic.in',0);
insert into public.technology_references (technology_id,title,publisher,year,url,position) values ((select id from public.technology_profiles where slug='energy-storage-grid-resilience'),'Ministry of New and Renewable Energy','Government of India',null,'https://mnre.gov.in',1);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('dual-use-technology-responsible-governance','public-explainer','Why Dual-Use Technology Requires Responsible Governance','Civilian innovation and security relevance need transparent criteria','Technologies developed for civilian purposes can have implications for security, resilience and public services. A responsible assessment begins with the problem being addressed, the maturity of the technology, its evidence base, safety implications and the legal environment. It should not assume that every civilian innovation is suitable for security use. Transparent criteria, independent review, human accountability and clear limits are essential.','Technologies developed for civilian purposes can have implications for security, resilience and public services. A responsible assessment begins with the problem being addressed, the maturity of the technology, its evidence base, safety implications and the legal environment. It should not assume that every civilian innovation is suitable for security use. Transparent criteria, independent review, human accountability and clear limits are essential.','[{"h":"What dual-use means","p":["''Dual-use'' describes technology, knowledge or equipment that can serve both civilian and security purposes. Many general-purpose technologies, from sensors to software, fall into this category. The term describes a possibility, not a verdict."]},{"h":"A governance checklist","p":["Good governance asks a short sequence of questions. What problem is being solved? What evidence supports the claim? How mature is the technology? What could go wrong, and who is accountable? Which laws and licences apply, including export controls where relevant? Who reviews the answers independently?","Governance also includes limits. Some applications should be declined, and an institution that cannot say no is not exercising governance."]},{"h":"Why transparency helps","p":["Publishing criteria lets innovators, universities and the public understand how decisions are made. It reduces the risk of ad hoc judgments and supports trust between researchers and authorised institutions."]}]'::jsonb,'strategic-policy-geopolitics-future-studies',array['dual-use','governance','assessment']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='dual-use-technology-responsible-governance');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='dual-use-technology-responsible-governance');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='dual-use-technology-responsible-governance'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='dual-use-technology-responsible-governance'),'Policy for Transfer of Technology 2025','DRDO','2025','https://drdo.gov.in/drdo/en/documents/acts-and-policies/drdo-policy-transfer-technology-2025',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='dual-use-technology-responsible-governance'),'iDEX: how to apply and programme overview','Innovations for Defence Excellence',null,'https://idex.gov.in/faq',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='dual-use-technology-responsible-governance'),'OECD AI Principles','OECD',null,'https://oecd.ai/en/ai-principles',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('india-security-technology-landscape-2035','public-explainer','India''s Security Technology Landscape: Questions for 2035','A framing note for long-term foresight','Long-term security foresight should examine interconnected systems rather than isolated devices. AI, cyber resilience, space services, communications, semiconductors, energy systems, materials and human capability all influence national resilience. A credible landscape review should map dependencies, research capacity, supply chains, standards, skills and institutional coordination using public evidence and clearly stated uncertainty.','Long-term security foresight should examine interconnected systems rather than isolated devices. AI, cyber resilience, space services, communications, semiconductors, energy systems, materials and human capability all influence national resilience. A credible landscape review should map dependencies, research capacity, supply chains, standards, skills and institutional coordination using public evidence and clearly stated uncertainty.','[{"h":"From devices to systems","p":["Individual technologies rarely determine outcomes on their own. Their effect depends on the systems around them: power supply, networks, skills, standards, regulation and the institutions that operate them."]},{"h":"Questions a landscape review should ask","p":["Which capabilities are domestic, which depend on partners, and how well is that documented? Where do standards and skills create bottlenecks? How are research outputs translated into deployable products? What would early warning of a weakening dependency look like?","Each question should come with a stated source, a confidence level and an account of what is unknown."]},{"h":"Stating uncertainty","p":["Foresight is not prediction. Scenarios, ranges and explicit assumptions are more useful to decision makers than a single confident forecast."]}]'::jsonb,'strategic-policy-geopolitics-future-studies',array['foresight','2035','landscape']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='india-security-technology-landscape-2035');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='india-security-technology-landscape-2035');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='india-security-technology-landscape-2035'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='india-security-technology-landscape-2035'),'India Semiconductor Mission','Government of India',null,'https://www.ism.gov.in',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='india-security-technology-landscape-2035'),'National Quantum Mission','Department of Science & Technology',null,'https://dst.gov.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='india-security-technology-landscape-2035'),'IndiaAI Mission','Government of India',null,'https://indiaai.gov.in',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('critical-infrastructure-resilience-before-crisis','public-explainer','Critical Infrastructure Resilience Begins Before a Crisis','Preparation, continuity and learning','Resilience is the ability to prepare for disruption, maintain essential services, recover safely and learn. Effective programmes combine asset governance, risk assessment, continuity planning, incident communication, supplier oversight, workforce training and regular exercises. Technology can support these processes, but governance and accountability remain decisive.','Resilience is the ability to prepare for disruption, maintain essential services, recover safely and learn. Effective programmes combine asset governance, risk assessment, continuity planning, incident communication, supplier oversight, workforce training and regular exercises. Technology can support these processes, but governance and accountability remain decisive.','[{"h":"Four capabilities","p":["Prepare, absorb, recover and adapt. Each needs owners, resources and measures. Organisations that only plan for recovery often discover too late that they cannot absorb a disruption."]},{"h":"Practical building blocks","p":["An up-to-date asset inventory; a documented risk assessment; continuity and communication plans; supplier and dependency mapping; trained staff; and exercises that test the plans and feed lessons back into them."]},{"h":"Accountability","p":["Boards and senior leaders carry responsibility for resilience. Technology tools help, but they do not substitute for clear ownership."]}]'::jsonb,'internal-security-critical-infrastructure',array['critical infrastructure','resilience','continuity']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='critical-infrastructure-resilience-before-crisis');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='critical-infrastructure-resilience-before-crisis');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='critical-infrastructure-resilience-before-crisis'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='critical-infrastructure-resilience-before-crisis'),'Cybersecurity Framework 2.0','NIST','2024','https://www.nist.gov/cyberframework',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='critical-infrastructure-resilience-before-crisis'),'National Disaster Management Plan and guidelines','NDMA, Government of India',null,'https://ndma.gov.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='critical-infrastructure-resilience-before-crisis'),'Sendai Framework for Disaster Risk Reduction 2015-2030','UNDRR','2015','https://www.undrr.org/implementing-sendai-framework/what-sendai-framework',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('human-oversight-ai-high-impact-settings','public-explainer','Human Oversight in Artificial Intelligence for High-Impact Settings','Making oversight meaningful, not symbolic','AI systems used in high-impact settings require clear accountability, suitable human review, documented limitations, testing, monitoring and routes to challenge decisions. Human oversight must be meaningful rather than symbolic: reviewers need relevant information, authority to intervene and the ability to stop unsafe use.','AI systems used in high-impact settings require clear accountability, suitable human review, documented limitations, testing, monitoring and routes to challenge decisions. Human oversight must be meaningful rather than symbolic: reviewers need relevant information, authority to intervene and the ability to stop unsafe use.','[{"h":"Why oversight fails","p":["Oversight becomes symbolic when reviewers lack time, information or authority, when they over-trust automated output, or when intervening is discouraged. A human ''in the loop'' who cannot change the outcome is not oversight."]},{"h":"What meaningful oversight needs","p":["Documented intended use and limitations; training for reviewers; clear escalation and stop procedures; monitoring of performance after deployment; and a route for affected people to seek review.","Organisations should also record who is accountable when a system fails."]}]'::jsonb,'ai-robotics-autonomous-systems',array['AI','oversight','accountability']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='human-oversight-ai-high-impact-settings');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='human-oversight-ai-high-impact-settings');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='human-oversight-ai-high-impact-settings'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='human-oversight-ai-high-impact-settings'),'AI Risk Management Framework (AI RMF 1.0)','NIST','2023','https://www.nist.gov/itl/ai-risk-management-framework',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='human-oversight-ai-high-impact-settings'),'OECD AI Principles','OECD',null,'https://oecd.ai/en/ai-principles',1);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('cybersecurity-institutional-responsibility','public-explainer','Cybersecurity as an Institutional Responsibility','Beyond the IT department','Cyber resilience is not only an IT function. Leadership, procurement, staff awareness, asset inventories, access controls, backups, incident response and supplier management all contribute. Organisations should use authorised security testing, maintain response contacts and follow applicable reporting requirements.','Cyber resilience is not only an IT function. Leadership, procurement, staff awareness, asset inventories, access controls, backups, incident response and supplier management all contribute. Organisations should use authorised security testing, maintain response contacts and follow applicable reporting requirements.','[{"h":"Where responsibility sits","p":["Executives set risk appetite and fund controls. Procurement decides which suppliers are trusted. Managers shape staff behaviour. IT operates controls. Each role needs defined duties."]},{"h":"Foundations","p":["Know your assets; limit access; keep tested backups; train staff; plan and practise incident response; and manage supplier risk. Security testing should always be authorised and scoped."]},{"h":"Reporting obligations","p":["Obligations may apply to incident reporting and personal-data breaches. Organisations should confirm current requirements with qualified advisers and keep response contacts up to date."]}]'::jsonb,'cybersecurity-digital-sovereignty',array['cybersecurity','governance','incident response']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='cybersecurity-institutional-responsibility');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='cybersecurity-institutional-responsibility');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='cybersecurity-institutional-responsibility'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='cybersecurity-institutional-responsibility'),'Cybersecurity Framework 2.0','NIST','2024','https://www.nist.gov/cyberframework',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='cybersecurity-institutional-responsibility'),'Indian Computer Emergency Response Team: directions, advisories and guidelines','CERT-In',null,'https://www.cert-in.org.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='cybersecurity-institutional-responsibility'),'Digital Personal Data Protection Rules, 2025: notification','PIB, Government of India','2025','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014',2);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='cybersecurity-institutional-responsibility'),'ISO/IEC 27001 information security management','ISO',null,'https://www.iso.org/isoiec-27001-information-security.html',3);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('universities-startups-partners-responsible-innovation','public-explainer','Universities and Startups as Partners in Responsible Innovation','Designing collaboration that can be trusted','Universities contribute research depth and talent; startups contribute speed and experimentation; industry contributes scale and deployment experience. Effective collaboration needs clearly defined research questions, IP terms, safety review, transparent selection, milestone governance and realistic routes to validation.','Universities contribute research depth and talent; startups contribute speed and experimentation; industry contributes scale and deployment experience. Effective collaboration needs clearly defined research questions, IP terms, safety review, transparent selection, milestone governance and realistic routes to validation.','[{"h":"Agree the basics early","p":["Define the research question, ownership of intellectual property, publication rights, data handling, and what happens if milestones slip."]},{"h":"Build in review","p":["Safety and ethics review should happen before work begins, not after results arrive. Selection of partners should be transparent, with conflicts declared."]},{"h":"Plan for validation","p":["A prototype is not a product. Partners should agree on independent testing, evidence standards and the route to any eventual lawful deployment."]}]'::jsonb,'future-defence-technologies',array['collaboration','startups','universities']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='universities-startups-partners-responsible-innovation');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='universities-startups-partners-responsible-innovation');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='universities-startups-partners-responsible-innovation'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='universities-startups-partners-responsible-innovation'),'Policy for Transfer of Technology 2025','DRDO','2025','https://drdo.gov.in/drdo/en/documents/acts-and-policies/drdo-policy-transfer-technology-2025',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='universities-startups-partners-responsible-innovation'),'iDEX: how to apply and programme overview','Innovations for Defence Excellence',null,'https://idex.gov.in/faq',1);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('technology-readiness-what-a-maturity-label-tells-us','public-explainer','Technology Readiness: What a Maturity Label Can and Cannot Tell Us','Reading maturity bands responsibly','A maturity label is a structured description of evidence, not a guarantee of performance. Assessment should record the environment tested, independent validation, limitations, reproducibility, safety considerations and gaps between demonstration and deployment. Claims should never exceed the available evidence.','A maturity label is a structured description of evidence, not a guarantee of performance. Assessment should record the environment tested, independent validation, limitations, reproducibility, safety considerations and gaps between demonstration and deployment. Claims should never exceed the available evidence.','[{"h":"Where readiness levels come from","p":["Technology readiness levels were developed in the space sector and later standardised and adapted across industries. They offer a common vocabulary, not a measure of quality."]},{"h":"The Institute''s approach","p":["The Observatory uses six bands: Concept, Early Research, Laboratory Demonstration, Prototype, Pilot and Established Deployment. Where evidence is insufficient it records ''Not independently assessed'' rather than guessing."]},{"h":"Reading a label","p":["Ask what environment was tested, who tested it, whether results were reproduced, and what separates the demonstration from real use."]}]'::jsonb,'emerging-strategic-technologies',array['maturity','TRL','assessment']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='technology-readiness-what-a-maturity-label-tells-us');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='technology-readiness-what-a-maturity-label-tells-us');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='technology-readiness-what-a-maturity-label-tells-us'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='technology-readiness-what-a-maturity-label-tells-us'),'ISO 16290:2013 Space systems: definition of the Technology Readiness Levels (TRLs)','ISO','2013','https://www.iso.org/standard/56064.html',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='technology-readiness-what-a-maturity-label-tells-us'),'Indian standards and conformity assessment','Bureau of Indian Standards',null,'https://www.bis.gov.in',1);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('disaster-technology-designed-around-people','public-explainer','Disaster Technology Must Be Designed Around People','Early warning to recovery','Early warning, resilient communications, mapping, logistics and accessible public information can improve disaster response. Systems must account for power and connectivity failures, language, disability access, privacy, local knowledge, maintenance and coordination with authorised responders.','Early warning, resilient communications, mapping, logistics and accessible public information can improve disaster response. Systems must account for power and connectivity failures, language, disability access, privacy, local knowledge, maintenance and coordination with authorised responders.','[{"h":"Design for failure","p":["Disasters disrupt power and networks, so tools need offline modes, low-bandwidth options and fallbacks that communities already understand."]},{"h":"Design for everyone","p":["Alerts should work across languages and literacy levels, and for people with disabilities. Local knowledge should shape systems, not follow them."]},{"h":"Coordinate and protect","p":["Technology should fit within the plans of authorised responders. Data collected in emergencies needs clear limits on use, sharing and retention."]}]'::jsonb,'disaster-resilience-humanitarian-security',array['disaster','early warning','accessibility']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='disaster-technology-designed-around-people');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='disaster-technology-designed-around-people');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='disaster-technology-designed-around-people'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='disaster-technology-designed-around-people'),'Sendai Framework for Disaster Risk Reduction 2015-2030','UNDRR','2015','https://www.undrr.org/implementing-sendai-framework/what-sendai-framework',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='disaster-technology-designed-around-people'),'National Disaster Management Plan and guidelines','NDMA, Government of India',null,'https://ndma.gov.in',1);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('post-quantum-cryptography-start-planning-now','public-explainer','Post-Quantum Cryptography: Why the Transition Needs Planning Now','A practical view for organisations that hold long-lived data','Quantum computers capable of breaking widely used public-key cryptography do not exist today, and their timeline is uncertain. Yet information encrypted now can be copied and stored for decryption later, and migrating cryptography across an organisation takes years. Planning therefore starts with an inventory of where cryptography is used and how long the protected data must stay confidential.','Quantum computers capable of breaking widely used public-key cryptography do not exist today, and their timeline is uncertain. Yet information encrypted now can be copied and stored for decryption later, and migrating cryptography across an organisation takes years. Planning therefore starts with an inventory of where cryptography is used and how long the protected data must stay confidential.','[{"h":"The problem in one paragraph","p":["Much of today''s secure communication relies on public-key methods whose security rests on mathematical problems that a large, fault-tolerant quantum computer could solve efficiently. Standards bodies have been selecting replacement algorithms designed to resist both classical and quantum attacks.","No one can say precisely when such a machine will exist. That uncertainty argues for preparation, not for alarm."]},{"h":"Why waiting is costly","p":["Data that must remain confidential for many years, such as health, identity or infrastructure records, can be harvested now and read later. Replacing cryptography also touches hardware, software, certificates, vendors and contracts, which is slow."]},{"h":"Practical first steps","p":["Build an inventory of systems and protocols that use public-key cryptography. Classify data by how long it must stay secret. Ask suppliers for their migration plans. Prefer crypto-agile designs that allow algorithms to be swapped. Follow published national and international standards and guidance as they mature, and test before deploying."]}]'::jsonb,'emerging-strategic-technologies',array['quantum','cryptography','standards']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='post-quantum-cryptography-start-planning-now');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='post-quantum-cryptography-start-planning-now');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='post-quantum-cryptography-start-planning-now'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='post-quantum-cryptography-start-planning-now'),'Post-Quantum Cryptography project','NIST','2024','https://csrc.nist.gov/projects/post-quantum-cryptography',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='post-quantum-cryptography-start-planning-now'),'National Quantum Mission','Department of Science & Technology',null,'https://dst.gov.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='post-quantum-cryptography-start-planning-now'),'Indian Computer Emergency Response Team: directions, advisories and guidelines','CERT-In',null,'https://www.cert-in.org.in',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('semiconductor-supply-chains-and-resilience','public-explainer','Semiconductor Supply Chains and National Resilience','Why chips are a resilience question, not only an industrial one','Semiconductors sit inside almost every modern system, from phones and medical devices to power grids and communications. Production is concentrated in a few places and depends on specialised materials, equipment and skills. Resilience therefore depends on diversified supply, design capability, packaging and testing, skilled people and trusted standards, not on fabrication alone.','Semiconductors sit inside almost every modern system, from phones and medical devices to power grids and communications. Production is concentrated in a few places and depends on specialised materials, equipment and skills. Resilience therefore depends on diversified supply, design capability, packaging and testing, skilled people and trusted standards, not on fabrication alone.','[{"h":"A long and concentrated chain","p":["Designing, fabricating, packaging and testing chips involve different companies and countries. Disruption at one narrow point can halt production far downstream.","Public announcements of new facilities describe intent. Capacity only exists once plants operate at yield, and that takes years."]},{"h":"What resilience can mean","p":["It can mean multiple qualified suppliers, stockpiles of critical components, design skills that reduce dependency on any single vendor, and clear standards for trusted supply. It also means honest mapping of which dependencies matter most for essential services."]},{"h":"Questions for researchers","p":["Which dependencies are best documented in public sources, and which are not? How do skills pipelines match industrial plans? How should incentives be evaluated for effect over time? Which standards and testing capacity are missing?"]}]'::jsonb,'emerging-strategic-technologies',array['semiconductors','supply chain','resilience']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='semiconductor-supply-chains-and-resilience');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='semiconductor-supply-chains-and-resilience');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='semiconductor-supply-chains-and-resilience'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='semiconductor-supply-chains-and-resilience'),'India Semiconductor Mission','Government of India',null,'https://www.ism.gov.in',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='semiconductor-supply-chains-and-resilience'),'Ministry of Electronics and Information Technology','Government of India',null,'https://www.meity.gov.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='semiconductor-supply-chains-and-resilience'),'Indian standards and conformity assessment','Bureau of Indian Standards',null,'https://www.bis.gov.in',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('early-warning-from-alert-to-action','public-explainer','Early Warning: From Alert to Action','What makes warnings work for people','A warning only protects people if it is accurate, timely, understood and acted upon. Effective early-warning systems link monitoring, forecasting, communication and community preparedness, and they keep working when power and networks fail. Many failures occur in the last mile: language, trust, accessibility and clear instructions about what to do.','A warning only protects people if it is accurate, timely, understood and acted upon. Effective early-warning systems link monitoring, forecasting, communication and community preparedness, and they keep working when power and networks fail. Many failures occur in the last mile: language, trust, accessibility and clear instructions about what to do.','[{"h":"Four connected parts","p":["Risk knowledge, detection and forecasting, warning dissemination, and community readiness to respond. A weakness in any link weakens the whole chain."]},{"h":"The last mile","p":["Alerts should reach people in their own language and format, including those with disabilities and those without smartphones. They should say plainly what is happening, who is affected and what to do. Trusted local messengers matter as much as technology."]},{"h":"Designing for failure","p":["Systems should assume that power, mobile networks and data centres can fail. Redundant channels, drills and clear local procedures keep warnings effective when infrastructure is under stress. Privacy should be protected when warning data is shared between agencies."]}]'::jsonb,'disaster-resilience-humanitarian-security',array['early warning','disaster','accessibility']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='early-warning-from-alert-to-action');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='early-warning-from-alert-to-action');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='early-warning-from-alert-to-action'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='early-warning-from-alert-to-action'),'Sendai Framework for Disaster Risk Reduction 2015-2030','UNDRR','2015','https://www.undrr.org/implementing-sendai-framework/what-sendai-framework',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='early-warning-from-alert-to-action'),'National Disaster Management Plan and guidelines','NDMA, Government of India',null,'https://ndma.gov.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='early-warning-from-alert-to-action'),'Indian Space Research Organisation','ISRO',null,'https://www.isro.gov.in',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('mapping-dependencies-essential-services','public-explainer','Mapping Dependencies Behind Essential Services','You cannot protect what you have not mapped','Hospitals, water systems, payments and transport depend on power, connectivity, software, suppliers and skilled staff. Failures often arise from hidden dependencies and shared suppliers rather than from the operator''s own systems. Dependency mapping makes these links visible so that leaders can decide where redundancy, monitoring and contracts matter most.','Hospitals, water systems, payments and transport depend on power, connectivity, software, suppliers and skilled staff. Failures often arise from hidden dependencies and shared suppliers rather than from the operator''s own systems. Dependency mapping makes these links visible so that leaders can decide where redundancy, monitoring and contracts matter most.','[{"h":"What a dependency map shows","p":["For each essential function, list what it needs to keep running: power, networks, cloud services, software vendors, spare parts, people. Then note who supplies each, and whether a single supplier or location supports many functions at once."]},{"h":"Spotting concentration","p":["The riskiest points are often shared ones: one cloud region, one telecom provider, one component vendor, one maintenance contractor. Concentration is easy to miss until something breaks."]},{"h":"Using the map","p":["Rank dependencies by impact and likelihood. Decide on redundancy, alternative suppliers, monitoring, contractual obligations and exercises. Review the map regularly, since suppliers and systems change."]}]'::jsonb,'internal-security-critical-infrastructure',array['critical infrastructure','resilience','continuity']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='mapping-dependencies-essential-services');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='mapping-dependencies-essential-services');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='mapping-dependencies-essential-services'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='mapping-dependencies-essential-services'),'Cybersecurity Framework 2.0','NIST','2024','https://www.nist.gov/cyberframework',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='mapping-dependencies-essential-services'),'National Disaster Management Plan and guidelines','NDMA, Government of India',null,'https://ndma.gov.in',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='mapping-dependencies-essential-services'),'ISO/IEC 27001 information security management','ISO',null,'https://www.iso.org/isoiec-27001-information-security.html',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('authorised-security-testing-and-responsible-disclosure','public-explainer','Authorised Security Testing and Responsible Disclosure','Finding weaknesses without causing harm','Security testing improves defences only when it is authorised, scoped and conducted with care. Organisations should publish clear channels for reporting vulnerabilities, commit to acknowledge and act on reports, and avoid punishing good-faith researchers. Researchers should test only what they are permitted to test, protect any data they encounter and report privately before any public discussion.','Security testing improves defences only when it is authorised, scoped and conducted with care. Organisations should publish clear channels for reporting vulnerabilities, commit to acknowledge and act on reports, and avoid punishing good-faith researchers. Researchers should test only what they are permitted to test, protect any data they encounter and report privately before any public discussion.','[{"h":"Why authorisation matters","p":["Unauthorised access can break the law and can cause real harm even when intentions are good. Written permission and a defined scope protect both sides and make findings usable."]},{"h":"What organisations should provide","p":["A visible contact for reports, a statement of what is in scope, a commitment to acknowledge reports promptly, and a process for fixing and for crediting researchers who want credit. Reporting obligations under applicable rules should be understood in advance."]},{"h":"Responsible conduct for researchers","p":["Test only within scope. Do not access, copy or keep more data than needed to show the problem. Report privately and give the organisation reasonable time to respond. Do not demand payment as a condition of reporting."]}]'::jsonb,'cybersecurity-digital-sovereignty',array['cybersecurity','incident response','governance']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='authorised-security-testing-and-responsible-disclosure');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='authorised-security-testing-and-responsible-disclosure');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='authorised-security-testing-and-responsible-disclosure'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='authorised-security-testing-and-responsible-disclosure'),'Indian Computer Emergency Response Team: directions, advisories and guidelines','CERT-In',null,'https://www.cert-in.org.in',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='authorised-security-testing-and-responsible-disclosure'),'Cybersecurity Framework 2.0','NIST','2024','https://www.nist.gov/cyberframework',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='authorised-security-testing-and-responsible-disclosure'),'ISO/IEC 27001 information security management','ISO',null,'https://www.iso.org/isoiec-27001-information-security.html',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('data-protection-framework-for-researchers-and-startups','public-explainer','India''s Data Protection Framework: A Primer for Researchers and Startups','Questions to ask before you collect personal data','India''s digital personal data protection law and its rules set duties for organisations that process personal data, including notice, purpose limitation, security safeguards and handling of breaches. Researchers and startups should treat data protection as a design choice from the start: collect less, say why, protect it, and know how to respond to requests and incidents. This primer is general information, not legal advice.','India''s digital personal data protection law and its rules set duties for organisations that process personal data, including notice, purpose limitation, security safeguards and handling of breaches. Researchers and startups should treat data protection as a design choice from the start: collect less, say why, protect it, and know how to respond to requests and incidents. This primer is general information, not legal advice.','[{"h":"Start with purpose","p":["Decide what personal data you really need and why. Collecting less reduces both risk and compliance burden. Tell people clearly what you collect and for what purpose, and obtain consent where it is required."]},{"h":"Safeguards and incidents","p":["Apply reasonable security safeguards, limit who can access data, set retention periods and delete data you no longer need. Prepare a breach response plan that names who decides, who notifies and how."]},{"h":"Check the current text","p":["The rules were notified in phases and details may change. Confirm the current requirements with qualified counsel and the official sources before relying on any summary, including this one."]}]'::jsonb,'cybersecurity-digital-sovereignty',array['cybersecurity','governance','data protection']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='data-protection-framework-for-researchers-and-startups');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='data-protection-framework-for-researchers-and-startups');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='data-protection-framework-for-researchers-and-startups'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='data-protection-framework-for-researchers-and-startups'),'Digital Personal Data Protection Rules, 2025: notification','PIB, Government of India','2025','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='data-protection-framework-for-researchers-and-startups'),'DPDP Rules, 2025: overview','PIB / MeitY','2025','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='data-protection-framework-for-researchers-and-startups'),'Ministry of Electronics and Information Technology','Government of India',null,'https://www.meity.gov.in',2);
insert into public.publications (slug,type,title,subtitle,abstract,executive_summary,body,division_slug,keywords,disclosures,reviewer_status,version,status,published_at,last_reviewed) values ('open-research-and-safeguards-in-strategic-technology','public-explainer','Open Research and Safeguards in Strategic Technology','How to share knowledge without enabling harm','Open research speeds progress, builds trust and lets others check the work. Some information, however, could enable serious harm if published carelessly. Responsible institutions use clear criteria: they share methods and evidence where safe, withhold operational detail, seek expert review for sensitive topics and explain their decisions. The goal is openness by default with safeguards by design.','Open research speeds progress, builds trust and lets others check the work. Some information, however, could enable serious harm if published carelessly. Responsible institutions use clear criteria: they share methods and evidence where safe, withhold operational detail, seek expert review for sensitive topics and explain their decisions. The goal is openness by default with safeguards by design.','[{"h":"Why openness matters","p":["Public scrutiny catches errors, widens participation and builds credibility. Closed work is harder to verify and easier to misuse for advocacy."]},{"h":"Where limits belong","p":["Limits apply to operational detail that gives meaningful help to someone wishing to cause harm, to personal data, and to material that is classified or legally restricted. These limits should be narrow and explained, not a blanket excuse for secrecy."]},{"h":"A workable process","p":["Screen proposals for dual-use risk at the start. Involve qualified reviewers for sensitive subjects. Record the reasons for publish, redact or decline decisions. Provide a route for people to challenge or ask about those decisions, and review the criteria over time."]}]'::jsonb,'strategic-policy-geopolitics-future-studies',array['dual-use','governance','assessment']::text[],'Introductory explainer. Drafted with AI assistance and pending human editorial and expert review. It draws on public sources only, does not represent an Institute position, and contains no operational detail. Funding: none declared. Conflicts of interest: none declared.','Pending independent review',1,'published','2026-12-14','2026-12-14') on conflict (slug) do update set title=excluded.title,subtitle=excluded.subtitle,abstract=excluded.abstract,executive_summary=excluded.executive_summary,body=excluded.body,keywords=excluded.keywords,disclosures=excluded.disclosures;
delete from public.publication_references where publication_id=(select id from public.publications where slug='open-research-and-safeguards-in-strategic-technology');
delete from public.publication_authors where publication_id=(select id from public.publications where slug='open-research-and-safeguards-in-strategic-technology');
insert into public.publication_authors (publication_id,name,affiliation,affiliation_consent) values ((select id from public.publications where slug='open-research-and-safeguards-in-strategic-technology'),'ISTS Institute editorial team (AI-assisted draft)',null,false);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='open-research-and-safeguards-in-strategic-technology'),'OECD AI Principles','OECD',null,'https://oecd.ai/en/ai-principles',0);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='open-research-and-safeguards-in-strategic-technology'),'Policy for Transfer of Technology 2025','DRDO','2025','https://drdo.gov.in/drdo/en/documents/acts-and-policies/drdo-policy-transfer-technology-2025',1);
insert into public.publication_references (publication_id,title,publisher,year,url,position) values ((select id from public.publications where slug='open-research-and-safeguards-in-strategic-technology'),'AI Risk Management Framework (AI RMF 1.0)','NIST','2023','https://www.nist.gov/itl/ai-risk-management-framework',2);
insert into public.email_templates (code,subject,body) values ('application_received','We received your {{kind}} (ref {{reference}})','Dear {{name}},

Thank you. We have received your submission. Your reference is {{reference}}.

What happens next: our team checks completeness, then assigns the submission for review. We will email you if we need more information or when the status changes. Please quote your reference in any message.

This is an automated acknowledgement. It is not a decision or a commitment.

ISTS Institute') on conflict (code) do update set subject=excluded.subject, body=excluded.body;
insert into public.email_templates (code,subject,body) values ('status_changed','Update on {{reference}}: {{status}}','Dear {{name}},

The status of {{reference}} is now: {{status}}.
{{reason}}

If you have a question, reply to this email or use the contact page and quote your reference.

ISTS Institute') on conflict (code) do update set subject=excluded.subject, body=excluded.body;
insert into public.email_templates (code,subject,body) values ('clarification_requested','More information needed for {{reference}}','Dear {{name}},

We need the following to continue: {{reason}}

Please reply to this email. Do not send classified, export-controlled, personal or confidential documents.

ISTS Institute') on conflict (code) do update set subject=excluded.subject, body=excluded.body;
insert into public.email_templates (code,subject,body) values ('event_registration','Registration confirmed: {{event}} (ref {{reference}})','Dear {{name}},

You are registered for {{event}}.
When: {{when}}
Where: {{where}}

Accessibility and cancellation details are on the event page. Reply to this email to cancel or to ask for adjustments.

ISTS Institute') on conflict (code) do update set subject=excluded.subject, body=excluded.body;
insert into public.email_templates (code,subject,body) values ('reviewer_invitation','Invitation to review: {{subject}}','Dear {{name}},

You are invited to review {{subject}}. Reviews are confidential. Please declare any conflict of interest before you begin. Due date: {{due}}.

ISTS Institute') on conflict (code) do update set subject=excluded.subject, body=excluded.body;
insert into public.email_templates (code,subject,body) values ('admin_security_alert','Security alert: {{event}}','A security-relevant event occurred: {{event}} at {{at}} for {{who}}. If this was not expected, disable the account and review the audit log.') on conflict (code) do update set subject=excluded.subject, body=excluded.body;
insert into public.retention_jobs (table_name,retention_days,description) select 'programme_applications',1095,'Applications: 3 years after final decision' where not exists (select 1 from public.retention_jobs where table_name='programme_applications');
insert into public.retention_jobs (table_name,retention_days,description) select 'event_registrations',730,'Registrations: 2 years' where not exists (select 1 from public.retention_jobs where table_name='event_registrations');
insert into public.retention_jobs (table_name,retention_days,description) select 'consent_records',2555,'Consent records: 7 years' where not exists (select 1 from public.retention_jobs where table_name='consent_records');
insert into public.retention_jobs (table_name,retention_days,description) select 'email_log',365,'Email log: 1 year' where not exists (select 1 from public.retention_jobs where table_name='email_log');
insert into public.retention_jobs (table_name,retention_days,description) select 'rate_limits',2,'Rate limit buckets: 2 days' where not exists (select 1 from public.retention_jobs where table_name='rate_limits');
insert into public.system_settings (key,value) values ('site','{"name":"India Strategic Technology & Security Institute","short":"ISTS Institute","name_status":"working name"}'::jsonb) on conflict (key) do nothing;
insert into public.risk_register (title,description,likelihood,impact,mitigation,owner,status) select 'Perceived government affiliation','Visitors may infer official status from the name or imagery.','medium','high','Disclaimers on every page; no seals; legal review of name.','Executive Director','open' where not exists (select 1 from public.risk_register where title='Perceived government affiliation');
insert into public.risk_register (title,description,likelihood,impact,mitigation,owner,status) select 'Receipt of sensitive material via forms','Applicants may upload classified or confidential material.','medium','high','Warnings on forms; PDF-only 5 MB limit; private bucket; deletion procedure.','Ethics, Security & Compliance Committee','open' where not exists (select 1 from public.risk_register where title='Receipt of sensitive material via forms');
-- ISTS Institute: payments, memberships, newsletter, courses. Safe to re-run.
create table if not exists public.membership_plans (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, description text, amount_paise int not null check (amount_paise >= 10000),
  billing text not null default 'one-time' check (billing in ('one-time','annual')), active boolean not null default false, sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(), reference text unique not null, kind text not null check (kind in ('donation','membership','ticket','course')),
  plan_id uuid references public.membership_plans(id), amount_paise int not null check (amount_paise > 0), currency text not null default 'INR',
  status text not null default 'created' check (status in ('created','paid','failed','refunded')),
  razorpay_order_id text unique, razorpay_payment_id text unique, payer_name text not null, payer_email text not null, note text,
  receipt_no text unique, consent_notice_version text not null, paid_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists payments_status_idx on public.payments(status, created_at desc);
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(), email text unique not null, name text, status text not null default 'pending' check (status in ('pending','active','unsubscribed')),
  token text unique not null, consent_notice_version text not null, confirmed_at timestamptz, unsubscribed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(), subject text not null, body text not null, sent_by uuid references auth.users(id), recipients int not null default 0, failed int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, summary text not null, description text, audience text, duration text,
  format text, price_note text, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses(id) on delete cascade, title text not null, body text, position int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['membership_plans','payments','subscribers','newsletter_campaigns','courses','course_modules'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
call public._staff_policy('membership_plans', array['super_admin','managing_editor','finance_viewer','auditor'], array['super_admin','managing_editor']);
call public._staff_policy('payments', array['super_admin','finance_viewer','auditor'], array['super_admin']);
call public._staff_policy('subscribers', array['super_admin','managing_editor','communications_editor'], array['super_admin']);
call public._staff_policy('newsletter_campaigns', array['super_admin','managing_editor','communications_editor'], array['super_admin','communications_editor']);
call public._staff_policy('courses', array['super_admin','managing_editor','research_director','programme_manager'], array['super_admin','managing_editor','programme_manager']);
call public._staff_policy('course_modules', array['super_admin','managing_editor','research_director','programme_manager'], array['super_admin','managing_editor','programme_manager']);
call public._public_read('membership_plans', $c$active$c$);
call public._public_read('courses', $c$status = 'published'$c$);
call public._public_read('course_modules', $c$exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')$c$);
revoke all on public.payments, public.subscribers, public.newsletter_campaigns from anon;
-- Starter membership packages. Prices are in paise (Rs 500 = 50000). Edit freely in Admin > Membership plans.
-- Re-running never overwrites plans you have edited (on conflict do nothing).
insert into public.membership_plans (slug, name, description, amount_paise, billing, active, sort_order) values
 ('student-early-career', 'Student & Early-Career Member', 'For students and researchers in their first years. Supports independent research. Member newsletter and invitations to Institute events when they are held.', 50000, 'annual', true, 10),
 ('individual', 'Individual Member', 'For professionals and enthusiasts who want to back independent strategic-technology research. Member newsletter and invitations to Institute events when they are held.', 150000, 'annual', true, 20),
 ('professional-supporter', 'Professional Supporter', 'For practitioners and senior professionals. Everything in Individual, and your name may be listed as a supporter if you consent.', 500000, 'annual', true, 30),
 ('institutional-partner', 'Institutional Supporter', 'For companies, universities and organisations. Supporters are disclosed publicly and never influence research conclusions. For larger partnerships, use the funding enquiry.', 2500000, 'annual', true, 40)
on conflict (slug) do nothing;
-- Newer Supabase projects do not grant table privileges to the API roles automatically.
-- Without these grants every query fails with "permission denied for table ..." (error 42501).
-- Row Level Security still decides which rows each role can see. Safe to re-run.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Re-apply the lock-downs from the security setup (grants above must not widen them).
revoke select on public.profiles from anon;
grant select (id, display_name, designation, biography, affiliation, expertise, body_slug, category, photo_path, approved, visibility, consent) on public.profiles to anon;
revoke all on public.programme_applications, public.application_documents, public.application_reviews, public.application_status_history,
  public.event_registrations, public.event_attendance, public.consent_records, public.privacy_requests, public.email_log, public.audit_logs,
  public.system_settings, public.email_templates, public.organisations, public.partnership_contacts, public.agreements, public.meeting_records,
  public.user_role_assignments, public.roles, public.rate_limits, public.admin_notifications, public.conflict_declarations, public.ethics_reviews,
  public.risk_register, public.incident_register, public.retention_jobs, public.fellowship_reviews, public.publication_reviews, public.technology_reviews
  from anon;
revoke all on public.audit_logs from authenticated;
grant select on public.audit_logs to authenticated;
revoke all on public.rate_limits from authenticated;
revoke all on public.fellowship_applications, public.partnership_enquiries from anon;
revoke all on public.payments, public.subscribers, public.newsletter_campaigns from anon;
-- audit log stays append-only for everyone, including the service role
revoke update, delete, truncate on public.audit_logs from service_role, authenticated, anon;
-- Course completion certificates. Public verification goes through the server (service role) by unguessable code; no public table access.
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  learner_name text not null,
  learner_email text not null,
  course_slug text not null,
  course_title text not null,
  score int not null, total int not null,
  consent_notice_version text not null,
  issued_at timestamptz not null default now(),
  revoked boolean not null default false
);
create index if not exists certificates_email_idx on public.certificates(learner_email);
alter table public.certificates enable row level security;
call public._staff_policy('certificates', array['super_admin','managing_editor','programme_manager','auditor'], array['super_admin']);
revoke all on public.certificates from anon;
grant all on public.certificates to service_role;
-- Public listing of reviewed technology submissions. Nothing is published without the submitter's recorded consent.
create table if not exists public.tech_listings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  organisation text,
  sector text not null,
  stage text,
  summary text not null,
  seeking text,
  consent_confirmed boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','withdrawn')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint tech_listings_consent_before_publish check (status <> 'published' or consent_confirmed)
);
alter table public.tech_listings enable row level security;
drop trigger if exists set_updated_at on public.tech_listings;
create trigger set_updated_at before update on public.tech_listings for each row execute function public.set_updated_at();
call public._staff_policy('tech_listings', array['super_admin','managing_editor','research_director','programme_manager'], array['super_admin','managing_editor','programme_manager']);
call public._public_read('tech_listings', $c$status = 'published' and consent_confirmed$c$);
grant select on public.tech_listings to anon;
grant select, insert, update, delete on public.tech_listings to authenticated;
grant all on public.tech_listings to service_role;
-- Articles: staff and invited contributors write; editors review and publish. Safe to re-run.
insert into public.roles (code, label) values ('contributor','Contributor (article writer)') on conflict (code) do nothing;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  excerpt text,
  body text not null default '',
  cover_url text,
  cover_alt text,
  author_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  author_bio text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','submitted','changes_requested','published','rejected')),
  review_note text,
  submitted_at timestamptz,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists articles_status_idx on public.articles(status, published_at desc);
create index if not exists articles_author_idx on public.articles(author_id);
alter table public.articles enable row level security;
drop trigger if exists set_updated_at on public.articles;
create trigger set_updated_at before update on public.articles for each row execute function public.set_updated_at();
-- Contributors never query the table directly: the app checks ownership and uses the service role.
call public._staff_policy('articles', array['super_admin','managing_editor','communications_editor'], array['super_admin','managing_editor']);
call public._public_read('articles', $c$status = 'published'$c$);
grant select on public.articles to anon;
grant select, insert, update, delete on public.articles to authenticated;
grant all on public.articles to service_role;

-- Public image bucket for article pictures (uploads are made server-side after a role check).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images', 'article-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "public read article images" on storage.objects;
create policy "public read article images" on storage.objects for select to anon, authenticated using (bucket_id = 'article-images');

-- Privacy-friendly view analytics: daily counters only. No IP addresses, cookies or personal data are stored.
create table if not exists public.article_views_daily (
  article_id uuid not null references public.articles(id) on delete cascade, day date not null,
  views int not null default 0, sessions int not null default 0, primary key (article_id, day)
);
create table if not exists public.article_referrers (
  article_id uuid not null references public.articles(id) on delete cascade, host text not null, views int not null default 0, primary key (article_id, host)
);
alter table public.article_views_daily enable row level security;
alter table public.article_referrers enable row level security;
drop policy if exists staff_read on public.article_views_daily;
create policy staff_read on public.article_views_daily for select to authenticated using (public.has_any_role(array['super_admin','managing_editor']));
drop policy if exists staff_read on public.article_referrers;
create policy staff_read on public.article_referrers for select to authenticated using (public.has_any_role(array['super_admin','managing_editor']));
grant select on public.article_views_daily, public.article_referrers to authenticated;
grant all on public.article_views_daily, public.article_referrers to service_role;

create or replace function public.bump_article_view(p_slug text, p_new_session boolean, p_host text) returns void
language plpgsql security definer set search_path = public as $$
declare aid uuid;
begin
  select id into aid from public.articles where slug = p_slug and status = 'published';
  if aid is null then return; end if;
  insert into public.article_views_daily(article_id, day, views, sessions) values (aid, (now() at time zone 'Asia/Kolkata')::date, 1, case when p_new_session then 1 else 0 end)
    on conflict (article_id, day) do update set views = article_views_daily.views + 1, sessions = article_views_daily.sessions + case when p_new_session then 1 else 0 end;
  if p_new_session and p_host is not null and p_host <> '' then
    insert into public.article_referrers(article_id, host, views) values (aid, left(p_host, 100), 1) on conflict (article_id, host) do update set views = article_referrers.views + 1;
  end if;
end $$;
revoke all on function public.bump_article_view(text, boolean, text) from public, anon, authenticated;
grant execute on function public.bump_article_view(text, boolean, text) to service_role;

-- Author profiles (private table; a public snapshot is copied onto the author's articles when they are saved).
create table if not exists public.author_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  slug text unique not null, display_name text not null, bio text, photo_url text,
  linkedin text, x text, instagram text, facebook text, website text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.author_profiles enable row level security;
drop trigger if exists set_updated_at on public.author_profiles;
create trigger set_updated_at before update on public.author_profiles for each row execute function public.set_updated_at();
call public._staff_policy('author_profiles', array['super_admin','managing_editor'], array['super_admin','managing_editor']);
grant select, insert, update, delete on public.author_profiles to authenticated;
grant all on public.author_profiles to service_role;
alter table public.articles add column if not exists author_slug text;
alter table public.articles add column if not exists author_photo_url text;
alter table public.articles add column if not exists author_links jsonb not null default '{}'::jsonb;
create index if not exists articles_author_slug_idx on public.articles(author_slug);
-- Articles that were first published elsewhere (e.g. Substack): short on-site summary plus a link to the original.
alter table public.articles add column if not exists source_url text;
alter table public.articles add column if not exists source_name text;
-- Strategic Advisors: managed in the admin console; feeds the Advisors page, the homepage and the article author lists. Safe to re-run.
create table if not exists public.advisors (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  honours text,
  designation text,
  bio text,
  focus text[] not null default '{}',
  photo_url text,
  announcement_url text,
  linkedin text,
  effective_from date,
  show_on_home_leadership boolean not null default false,
  sort_order int not null default 100,
  status text not null default 'published' check (status in ('draft','published','withdrawn')),
  consent_confirmed boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint advisors_publish_needs_consent check (status <> 'published' or consent_confirmed)
);
alter table public.advisors enable row level security;
drop trigger if exists set_updated_at on public.advisors;
create trigger set_updated_at before update on public.advisors for each row execute function public.set_updated_at();
call public._staff_policy('advisors', array['super_admin','managing_editor'], array['super_admin','managing_editor']);
call public._public_read('advisors', $c$status = 'published' and consent_confirmed$c$);
grant select on public.advisors to anon;
grant select, insert, update, delete on public.advisors to authenticated;
grant all on public.advisors to service_role;

insert into public.advisors (slug, name, honours, designation, bio, focus, photo_url, announcement_url, linkedin, effective_from, show_on_home_leadership, sort_order, status, consent_confirmed) values
 ('shokin-chauhan', 'Lt Gen Shokin Chauhan', 'PVSM, AVSM, YSM, SM, VSM, PhD', 'Director, Himalayan Centre for Strategic Studies',
  'Strategic Advisor to the Institute. Designation as shown on his public LinkedIn profile.', array['Defence & Internal Security','Research & Policy Insights'], '/people/shokin-chauhan.jpg', null, null, null, true, 10, 'published', true),
 ('ashok-bhim-shivane', 'Lt Gen Ashok Bhim Shivane', 'PVSM, AVSM, VSM (Retd.)', 'Strategic Advisor',
  'His distinguished leadership, vast experience and deep strategic insight will greatly strengthen the Institute''s mission and efforts.', array['Defence & Internal Security','Strategic Innovation','Global Partnerships','Research & Policy Insights','Capacity Building'], '/people/ashok-bhim-shivane.jpg', '/announcements/ashok-bhim-shivane.jpg', null, '2027-01-01', false, 20, 'published', true),
 ('manoj-kumar-channan', 'Mr Manoj Kumar Channan', null, 'Strategic Advisor · Independent Defence Business Consultant',
  'With his rich experience as an Independent Defence Business Consultant, he brings valuable insights and expertise to strengthen the Institute''s mission of strategic research, policy dialogue and responsible technology for a safer, stronger India.', array['Defence & Internal Security','Strategic Innovation','Global Partnerships','Research & Policy Insights','Capacity Building'], '/people/manoj-kumar-channan.jpg', '/announcements/manoj-kumar-channan.jpg', null, '2027-01-01', false, 30, 'published', true),
 ('mandhir-singh', 'Col Mandhir Singh', null, 'Proprietor, Kiran & Mandhir Associates',
  'Strategic Advisor to the Institute. Designation as shown on his public LinkedIn profile.', array['Defence & Internal Security'], '/people/mandhir-singh.jpg', null, null, null, false, 40, 'published', true)
on conflict (slug) do nothing;
