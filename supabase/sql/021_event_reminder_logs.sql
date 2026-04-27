-- Logs for automated event reminder emails.
-- Prevents duplicate sends per event/user/reminder type/date.
-- Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.event_reminder_logs (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reminder_type text not null check (reminder_type in ('day_before', 'day_of')),
  event_date_snapshot date not null,
  recipient_email_snapshot text,
  sent_at timestamptz not null default now(),
  unique (event_id, user_id, reminder_type, event_date_snapshot)
);

create index if not exists idx_event_reminder_logs_event_id on public.event_reminder_logs(event_id);
create index if not exists idx_event_reminder_logs_user_id on public.event_reminder_logs(user_id);
create index if not exists idx_event_reminder_logs_sent_at on public.event_reminder_logs(sent_at desc);

alter table public.event_reminder_logs enable row level security;

drop policy if exists "event_reminder_logs_admin_read" on public.event_reminder_logs;
create policy "event_reminder_logs_admin_read"
on public.event_reminder_logs
for select
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "event_reminder_logs_admin_insert" on public.event_reminder_logs;
create policy "event_reminder_logs_admin_insert"
on public.event_reminder_logs
for insert
with check (public.has_role('superadmin') or public.has_role('admin'));

grant select, insert on public.event_reminder_logs to authenticated;
