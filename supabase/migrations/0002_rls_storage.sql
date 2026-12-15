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
