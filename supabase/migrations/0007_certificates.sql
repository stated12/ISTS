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
