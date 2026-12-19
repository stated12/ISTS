-- Articles that were first published elsewhere (e.g. Substack): short on-site summary plus a link to the original.
alter table public.articles add column if not exists source_url text;
alter table public.articles add column if not exists source_name text;
