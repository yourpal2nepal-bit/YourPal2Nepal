-- Event RSVP foundation table + policies.
-- Safe to re-run.
-- Purpose:
-- 1) mobile users can RSVP/un-RSVP to events
-- 2) admin can see all RSVPs in backend
-- 3) reminder cron can read attendees for each event

create extension if not exists pgcrypto;

create table if not exists public.event_attendees (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- If the table already existed from earlier app work, make sure required
-- columns are present before creating indexes/policies.
alter table if exists public.event_attendees
  add column if not exists created_at timestamptz not null default now();

create index if not exists idx_event_attendees_event_id on public.event_attendees(event_id);
create index if not exists idx_event_attendees_user_id on public.event_attendees(user_id);
create index if not exists idx_event_attendees_created_at on public.event_attendees(created_at desc);

alter table public.event_attendees enable row level security;

drop policy if exists "event_attendees_select_own_or_admin" on public.event_attendees;
create policy "event_attendees_select_own_or_admin"
on public.event_attendees
for select
using (
  auth.uid() = user_id
  or public.has_role('superadmin')
  or public.has_role('admin')
);

drop policy if exists "event_attendees_insert_own" on public.event_attendees;
create policy "event_attendees_insert_own"
on public.event_attendees
for insert
with check (auth.uid() = user_id);

drop policy if exists "event_attendees_delete_own_or_admin" on public.event_attendees;
create policy "event_attendees_delete_own_or_admin"
on public.event_attendees
for delete
using (
  auth.uid() = user_id
  or public.has_role('superadmin')
  or public.has_role('admin')
);

grant select, insert, delete on public.event_attendees to authenticated;
