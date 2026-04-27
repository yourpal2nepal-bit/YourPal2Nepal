-- Force published read access for mobile app users (anon + authenticated)
-- Run this in Supabase SQL Editor.
-- This is a hardening pass to avoid policy drift/conflicts.

-- Make sure base roles can access public schema/tables.
grant usage on schema public to anon, authenticated;
grant select on table public.events to anon, authenticated;
grant select on table public.experiences to anon, authenticated;
grant select on table public.communities to anon, authenticated;

-- Ensure RLS is on.
alter table if exists public.events enable row level security;
alter table if exists public.experiences enable row level security;
alter table if exists public.communities enable row level security;

-- Remove older "published read" policies so we don't accumulate duplicates.
drop policy if exists "events_select_published_for_users" on public.events;
drop policy if exists "experiences_select_published_for_users" on public.experiences;
drop policy if exists "communities_select_published_for_users" on public.communities;

-- Recreate explicit read policies for both anon + authenticated roles.
create policy "events_select_published_for_users"
on public.events
for select
to anon, authenticated
using (status = 'published');

create policy "experiences_select_published_for_users"
on public.experiences
for select
to anon, authenticated
using (status = 'published');

create policy "communities_select_published_for_users"
on public.communities
for select
to anon, authenticated
using (status = 'published');
