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
