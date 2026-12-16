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
