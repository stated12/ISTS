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
