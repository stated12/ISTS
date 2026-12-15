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
