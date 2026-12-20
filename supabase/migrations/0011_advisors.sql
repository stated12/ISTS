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
