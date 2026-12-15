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
