-- Create trainings table and policies for YourPal2Nepal.
-- Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.trainings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid null references public.hosts(id) on delete set null,
  host_user_id uuid null,
  title text not null,
  description text null,
  location text null,
  duration_text text null,
  duration_days integer null,
  category text null,
  price numeric null,
  currency text null default 'USD',
  max_people integer null,
  next_date date null,
  emoji text null,
  gradient_from text null,
  gradient_to text null,
  rating numeric null,
  total_reviews integer null,
  is_featured boolean not null default false,
  status text not null default 'draft',
  created_at timestamp without time zone not null default now(),
  image_url text null,
  capacity integer null,
  scheduled_publish_at timestamp with time zone null,
  published_at timestamp with time zone null,
  archived_at timestamp with time zone null,
  created_by_user_id uuid null,
  updated_by_user_id uuid null,
  published_by_user_id uuid null,
  archived_by_user_id uuid null,
  updated_at timestamp with time zone not null default now()
);

create index if not exists trainings_status_idx on public.trainings(status);
create index if not exists trainings_host_user_id_idx on public.trainings(host_user_id);
create index if not exists trainings_next_date_idx on public.trainings(next_date);

grant select on table public.trainings to anon, authenticated;

alter table public.trainings enable row level security;

drop policy if exists "trainings_select_admin_or_host" on public.trainings;
drop policy if exists "trainings_insert_admin_or_host" on public.trainings;
drop policy if exists "trainings_update_admin_or_host" on public.trainings;
drop policy if exists "trainings_select_published_for_users" on public.trainings;

create policy "trainings_select_admin_or_host"
on public.trainings
for select
using (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "trainings_insert_admin_or_host"
on public.trainings
for insert
with check (
  public.has_role('superadmin')
  or public.has_role('admin')
  or (public.has_role('host') and host_user_id = auth.uid())
);

create policy "trainings_update_admin_or_host"
on public.trainings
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

create policy "trainings_select_published_for_users"
on public.trainings
for select
to anon, authenticated
using (status = 'published');
