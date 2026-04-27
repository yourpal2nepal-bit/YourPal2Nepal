-- Public website leads and inquiries foundation.
-- Run after 001_admin_foundation.sql.

create extension if not exists pgcrypto;

create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  audience_type text not null default 'traveler',
  source text,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  source text,
  created_at timestamptz not null default now()
);

comment on table public.waitlist_signups is
  'Lead capture for the YourPal2Nepal public website waitlist.';

comment on table public.contact_inquiries is
  'Contact form submissions from the YourPal2Nepal public website.';

create index if not exists waitlist_signups_created_at_idx
  on public.waitlist_signups (created_at desc);

create index if not exists contact_inquiries_created_at_idx
  on public.contact_inquiries (created_at desc);

alter table public.waitlist_signups enable row level security;
alter table public.contact_inquiries enable row level security;

drop policy if exists "admins can read waitlist signups" on public.waitlist_signups;
create policy "admins can read waitlist signups"
on public.waitlist_signups
for select
to authenticated
using (public.has_role('admin') or public.has_role('superadmin'));

drop policy if exists "service role can insert waitlist signups" on public.waitlist_signups;
create policy "service role can insert waitlist signups"
on public.waitlist_signups
for insert
to authenticated
with check (public.has_role('admin') or public.has_role('superadmin'));

drop policy if exists "admins can read contact inquiries" on public.contact_inquiries;
create policy "admins can read contact inquiries"
on public.contact_inquiries
for select
to authenticated
using (public.has_role('admin') or public.has_role('superadmin'));

drop policy if exists "service role can insert contact inquiries" on public.contact_inquiries;
create policy "service role can insert contact inquiries"
on public.contact_inquiries
for insert
to authenticated
with check (public.has_role('admin') or public.has_role('superadmin'));
