-- MOBILE READ HOTFIX
-- Run this in Supabase SQL Editor.
-- Purpose: guarantee mobile app can read visible content rows.

grant usage on schema public to anon, authenticated;
grant select on table public.events to anon, authenticated;
grant select on table public.experiences to anon, authenticated;
grant select on table public.communities to anon, authenticated;

alter table if exists public.events enable row level security;
alter table if exists public.experiences enable row level security;
alter table if exists public.communities enable row level security;

drop policy if exists "mobile_read_events" on public.events;
drop policy if exists "mobile_read_experiences" on public.experiences;
drop policy if exists "mobile_read_communities" on public.communities;

create policy "mobile_read_events"
on public.events
for select
to anon, authenticated
using (status in ('published', 'live') or status is null);

create policy "mobile_read_experiences"
on public.experiences
for select
to anon, authenticated
using (status in ('published', 'live') or status is null);

create policy "mobile_read_communities"
on public.communities
for select
to anon, authenticated
using (status in ('published', 'live') or status is null);
