-- YourPal2Nepal Public Published Read Policies
-- Run this AFTER:
-- 1) 001_admin_foundation.sql
-- 2) 002_admin_content_policies.sql or 003_reset_content_policies.sql
--
-- Purpose:
-- Keep admin/host write access intact while allowing the mobile app
-- to read only published events, experiences, and communities.

alter table if exists public.events enable row level security;
alter table if exists public.experiences enable row level security;
alter table if exists public.communities enable row level security;

drop policy if exists "public_can_read_published_events" on public.events;
create policy "public_can_read_published_events"
on public.events
for select
using (status = 'published');

drop policy if exists "public_can_read_published_experiences" on public.experiences;
create policy "public_can_read_published_experiences"
on public.experiences
for select
using (status = 'published');

drop policy if exists "public_can_read_published_communities" on public.communities;
create policy "public_can_read_published_communities"
on public.communities
for select
using (status = 'published');
