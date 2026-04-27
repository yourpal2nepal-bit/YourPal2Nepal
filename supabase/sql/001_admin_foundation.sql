-- YourPal2Nepal Admin Foundation
-- Run this in Supabase SQL Editor.
-- This version is written to be founder-friendly and safe to re-run.

create extension if not exists pgcrypto;

-- 1. Create a role table so we can support superadmin, admin, and host.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('superadmin', 'admin', 'host')),
  granted_by_user_id uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  unique (user_id, role)
);

comment on table public.user_roles is 'Maps Supabase auth users to application roles for admin and host access.';

-- 2. Create a generic audit table for important admin actions.
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id text not null,
  action text not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_email_snapshot text,
  actor_role_snapshot text,
  before_data jsonb,
  after_data jsonb,
  context jsonb,
  created_at timestamptz not null default now()
);

comment on table public.audit_logs is 'Tracks who created, edited, drafted, published, archived, or scheduled content.';

-- 3. Add lifecycle columns to content tables.
alter table if exists public.experiences
  add column if not exists status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'published', 'archived')),
  add column if not exists scheduled_publish_at timestamptz,
  add column if not exists published_at timestamptz,
  add column if not exists archived_at timestamptz,
  add column if not exists created_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists updated_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists published_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists archived_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists host_user_id uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table if exists public.events
  add column if not exists status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'published', 'archived')),
  add column if not exists scheduled_publish_at timestamptz,
  add column if not exists published_at timestamptz,
  add column if not exists archived_at timestamptz,
  add column if not exists created_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists updated_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists published_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists archived_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists host_user_id uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table if exists public.communities
  add column if not exists status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'published', 'archived')),
  add column if not exists scheduled_publish_at timestamptz,
  add column if not exists published_at timestamptz,
  add column if not exists archived_at timestamptz,
  add column if not exists created_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists updated_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists published_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists archived_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists host_user_id uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- 3b. Keep current rows visible for now by treating existing content as already published.
update public.experiences
set status = 'published',
    published_at = coalesce(published_at, now())
where status = 'draft';

update public.events
set status = 'published',
    published_at = coalesce(published_at, now())
where status = 'draft';

update public.communities
set status = 'published',
    published_at = coalesce(published_at, now())
where status = 'draft';

-- 4. Add booking fields needed for clearer founder metrics.
alter table if exists public.bookings
  add column if not exists payment_status text not null default 'paid'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  add column if not exists created_at timestamptz not null default now();

-- 5. Create a future-ready analytics event table.
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  user_id uuid references auth.users(id) on delete set null,
  user_email_snapshot text,
  entity_type text,
  entity_id text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

comment on table public.analytics_events is 'Simple event stream for founder dashboard analytics.';

-- 6. Helpful indexes.
create index if not exists idx_user_roles_user_id on public.user_roles(user_id);
create index if not exists idx_audit_logs_table_record on public.audit_logs(table_name, record_id);
create index if not exists idx_audit_logs_actor on public.audit_logs(actor_user_id);
create index if not exists idx_analytics_events_name_created_at on public.analytics_events(event_name, created_at desc);
create index if not exists idx_experiences_status on public.experiences(status);
create index if not exists idx_events_status on public.events(status);
create index if not exists idx_communities_status on public.communities(status);

-- 7. Turn on RLS for new tables.
alter table public.user_roles enable row level security;
alter table public.audit_logs enable row level security;
alter table public.analytics_events enable row level security;

-- 8. Helper function: check whether the current auth user has a role.
create or replace function public.has_role(check_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = check_role
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_experiences_updated_at on public.experiences;
create trigger set_experiences_updated_at
before update on public.experiences
for each row execute function public.set_updated_at();

drop trigger if exists set_events_updated_at on public.events;
create trigger set_events_updated_at
before update on public.events
for each row execute function public.set_updated_at();

drop trigger if exists set_communities_updated_at on public.communities;
create trigger set_communities_updated_at
before update on public.communities
for each row execute function public.set_updated_at();

-- 9. Policies for admin-only tables.
drop policy if exists "Admins can view user roles" on public.user_roles;
create policy "Admins can view user roles"
on public.user_roles
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Superadmins can manage user roles" on public.user_roles;
create policy "Superadmins can manage user roles"
on public.user_roles
for all
using (public.has_role('superadmin'))
with check (public.has_role('superadmin'));

drop policy if exists "Admins can view audit logs" on public.audit_logs;
create policy "Admins can view audit logs"
on public.audit_logs
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can insert audit logs" on public.audit_logs;
create policy "Admins can insert audit logs"
on public.audit_logs
for insert
with check (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can view analytics events" on public.analytics_events;
create policy "Admins can view analytics events"
on public.analytics_events
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Authenticated users can insert analytics events" on public.analytics_events;
create policy "Authenticated users can insert analytics events"
on public.analytics_events
for insert
with check (auth.uid() is not null);

-- 10. IMPORTANT FOUNDER STEP:
-- After running this file, insert your own role manually.
-- Replace the uuid below with your real Supabase auth user id.
--
-- insert into public.user_roles (user_id, role)
-- values ('YOUR_AUTH_USER_ID_HERE', 'superadmin')
-- on conflict (user_id, role) do nothing;
