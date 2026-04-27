-- YourPal2Nepal Content Policy Reset
-- Run this in Supabase SQL Editor AFTER:
-- 1) 001_admin_foundation.sql
-- 2) 002_admin_content_policies.sql
--
-- Why this exists:
-- If old/legacy policies still exist on content tables, they can conflict and block inserts.
-- This script removes existing policies on key content tables, then recreates a clean set.

-- Ensure helper exists.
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

-- Ensure RLS is enabled on these tables.
alter table if exists public.events enable row level security;
alter table if exists public.experiences enable row level security;
alter table if exists public.communities enable row level security;
alter table if exists public.hosts enable row level security;

-- Drop ALL existing policies on each table to avoid hidden conflicts.
do $$
declare
  policy_record record;
begin
  for policy_record in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('events', 'experiences', 'communities', 'hosts')
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      policy_record.policyname,
      policy_record.schemaname,
      policy_record.tablename
    );
  end loop;
end $$;

-- EVENTS
create policy "events_select_admin_or_host"
on public.events
for select
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "events_insert_admin_or_host"
on public.events
for insert
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "events_update_admin_or_host"
on public.events
for update
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
)
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

-- EXPERIENCES
create policy "experiences_select_admin_or_host"
on public.experiences
for select
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "experiences_insert_admin_or_host"
on public.experiences
for insert
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "experiences_update_admin_or_host"
on public.experiences
for update
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
)
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

-- COMMUNITIES
create policy "communities_select_admin_or_host"
on public.communities
for select
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "communities_insert_admin_or_host"
on public.communities
for insert
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "communities_update_admin_or_host"
on public.communities
for update
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
)
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

-- HOSTS
create policy "hosts_select_admin_or_host"
on public.hosts
for select
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and user_id = auth.uid())
);

create policy "hosts_insert_superadmin"
on public.hosts
for insert
with check (public.has_role('superadmin'));

create policy "hosts_update_admin_or_host"
on public.hosts
for update
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and user_id = auth.uid())
)
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and user_id = auth.uid())
);
