-- Published Content Read Policy
-- Run this in Supabase SQL Editor.
-- Goal: mobile app users can read only published content, while admins/hosts still manage everything.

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

alter table if exists public.events enable row level security;
alter table if exists public.experiences enable row level security;
alter table if exists public.communities enable row level security;

-- EVENTS: published rows visible to all authenticated users.
drop policy if exists "events_select_published_for_users" on public.events;
create policy "events_select_published_for_users"
on public.events
for select
using (status = 'published');

-- EXPERIENCES: published rows visible to all authenticated users.
drop policy if exists "experiences_select_published_for_users" on public.experiences;
create policy "experiences_select_published_for_users"
on public.experiences
for select
using (status = 'published');

-- COMMUNITIES: published rows visible to all authenticated users.
drop policy if exists "communities_select_published_for_users" on public.communities;
create policy "communities_select_published_for_users"
on public.communities
for select
using (status = 'published');
