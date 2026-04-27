-- YourPal2Nepal Admin Content Policies
-- Run this in Supabase SQL Editor AFTER 001_admin_foundation.sql.
-- Purpose: allow superadmin/admin to create and edit core content tables.

-- Ensure helper exists (safe to re-run).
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

-- Enable RLS where needed.
alter table if exists public.events enable row level security;
alter table if exists public.experiences enable row level security;
alter table if exists public.communities enable row level security;
alter table if exists public.hosts enable row level security;

-- EVENTS
drop policy if exists "Admins can read events" on public.events;
create policy "Admins can read events"
on public.events
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can insert events" on public.events;
create policy "Admins can insert events"
on public.events
for insert
with check (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can update events" on public.events;
create policy "Admins can update events"
on public.events
for update
using (public.has_role('superadmin') or public.has_role('admin'))
with check (public.has_role('superadmin') or public.has_role('admin'));

-- EXPERIENCES
drop policy if exists "Admins can read experiences" on public.experiences;
create policy "Admins can read experiences"
on public.experiences
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can insert experiences" on public.experiences;
create policy "Admins can insert experiences"
on public.experiences
for insert
with check (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can update experiences" on public.experiences;
create policy "Admins can update experiences"
on public.experiences
for update
using (public.has_role('superadmin') or public.has_role('admin'))
with check (public.has_role('superadmin') or public.has_role('admin'));

-- COMMUNITIES
drop policy if exists "Admins can read communities" on public.communities;
create policy "Admins can read communities"
on public.communities
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can insert communities" on public.communities;
create policy "Admins can insert communities"
on public.communities
for insert
with check (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Admins can update communities" on public.communities;
create policy "Admins can update communities"
on public.communities
for update
using (public.has_role('superadmin') or public.has_role('admin'))
with check (public.has_role('superadmin') or public.has_role('admin'));

-- HOSTS
drop policy if exists "Admins can read hosts" on public.hosts;
create policy "Admins can read hosts"
on public.hosts
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "Superadmins can insert hosts" on public.hosts;
create policy "Superadmins can insert hosts"
on public.hosts
for insert
with check (public.has_role('superadmin'));

drop policy if exists "Admins can update hosts" on public.hosts;
create policy "Admins can update hosts"
on public.hosts
for update
using (public.has_role('superadmin') or public.has_role('admin'))
with check (public.has_role('superadmin') or public.has_role('admin'));

-- Optional safety for admin portal while we build:
-- no delete policies are added yet.
