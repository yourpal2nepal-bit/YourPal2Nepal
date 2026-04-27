-- Add multi-range availability support for experiences.
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

create table if not exists public.experience_availability_ranges (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences(id) on delete cascade,
  starts_on date not null,
  ends_on date,
  is_open boolean not null default true,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_availability_ranges_dates_check check (
    ends_on is null or ends_on >= starts_on
  )
);

create index if not exists idx_experience_availability_ranges_experience_id
  on public.experience_availability_ranges(experience_id);

create index if not exists idx_experience_availability_ranges_starts_on
  on public.experience_availability_ranges(starts_on);

create index if not exists idx_experience_availability_ranges_ends_on
  on public.experience_availability_ranges(ends_on);

create or replace function public.set_experience_availability_ranges_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_experience_availability_ranges_updated_at
on public.experience_availability_ranges;

create trigger set_experience_availability_ranges_updated_at
before update on public.experience_availability_ranges
for each row execute procedure public.set_experience_availability_ranges_updated_at();

alter table public.experience_availability_ranges enable row level security;
grant select on table public.experience_availability_ranges to anon, authenticated;
grant insert, update, delete on table public.experience_availability_ranges to authenticated;

drop policy if exists "experience_ranges_select_admin_or_host" on public.experience_availability_ranges;
create policy "experience_ranges_select_admin_or_host"
on public.experience_availability_ranges
for select
using (
  exists (
    select 1
    from public.experiences e
    where e.id = experience_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and e.host_user_id = auth.uid())
      )
  )
);

drop policy if exists "experience_ranges_insert_admin_or_host" on public.experience_availability_ranges;
create policy "experience_ranges_insert_admin_or_host"
on public.experience_availability_ranges
for insert
with check (
  exists (
    select 1
    from public.experiences e
    where e.id = experience_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and e.host_user_id = auth.uid())
      )
  )
);

drop policy if exists "experience_ranges_update_admin_or_host" on public.experience_availability_ranges;
create policy "experience_ranges_update_admin_or_host"
on public.experience_availability_ranges
for update
using (
  exists (
    select 1
    from public.experiences e
    where e.id = experience_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and e.host_user_id = auth.uid())
      )
  )
)
with check (
  exists (
    select 1
    from public.experiences e
    where e.id = experience_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and e.host_user_id = auth.uid())
      )
  )
);

drop policy if exists "experience_ranges_delete_admin_or_host" on public.experience_availability_ranges;
create policy "experience_ranges_delete_admin_or_host"
on public.experience_availability_ranges
for delete
using (
  exists (
    select 1
    from public.experiences e
    where e.id = experience_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and e.host_user_id = auth.uid())
      )
  )
);

drop policy if exists "experience_ranges_select_published_for_users" on public.experience_availability_ranges;
create policy "experience_ranges_select_published_for_users"
on public.experience_availability_ranges
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.experiences e
    where e.id = experience_id
      and e.status = 'published'
  )
);

notify pgrst, 'reload schema';
