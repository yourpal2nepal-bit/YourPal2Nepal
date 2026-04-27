-- Add experience-like booking controls for trainings:
-- 1) availability window columns on public.trainings
-- 2) multiple date ranges table
-- 3) tier pricing table
-- Safe to re-run.

alter table if exists public.trainings
  add column if not exists is_available boolean not null default true,
  add column if not exists available_from date null,
  add column if not exists available_until date null,
  add column if not exists unavailable_reason text null,
  add column if not exists booking_notice text null;

create table if not exists public.training_availability_ranges (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references public.trainings(id) on delete cascade,
  starts_on date not null,
  ends_on date null,
  is_open boolean not null default true,
  note text null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create index if not exists training_availability_ranges_training_id_idx
  on public.training_availability_ranges(training_id);
create index if not exists training_availability_ranges_starts_on_idx
  on public.training_availability_ranges(starts_on);

alter table public.training_availability_ranges enable row level security;

drop policy if exists "training_ranges_select_admin_or_host" on public.training_availability_ranges;
drop policy if exists "training_ranges_select_published_for_users" on public.training_availability_ranges;
drop policy if exists "training_ranges_insert_admin_or_host" on public.training_availability_ranges;
drop policy if exists "training_ranges_update_admin_or_host" on public.training_availability_ranges;
drop policy if exists "training_ranges_delete_admin_or_host" on public.training_availability_ranges;

create policy "training_ranges_select_admin_or_host"
on public.training_availability_ranges
for select
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

create policy "training_ranges_select_published_for_users"
on public.training_availability_ranges
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and t.status = 'published'
  )
);

create policy "training_ranges_insert_admin_or_host"
on public.training_availability_ranges
for insert
with check (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

create policy "training_ranges_update_admin_or_host"
on public.training_availability_ranges
for update
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
)
with check (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

create policy "training_ranges_delete_admin_or_host"
on public.training_availability_ranges
for delete
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

grant select on public.training_availability_ranges to anon, authenticated;
grant insert, update, delete on public.training_availability_ranges to authenticated;

create table if not exists public.training_price_tiers (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references public.trainings(id) on delete cascade,
  min_people integer not null check (min_people > 0),
  max_people integer null check (max_people is null or max_people >= min_people),
  price_per_person numeric not null check (price_per_person >= 0),
  is_active boolean not null default true,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create index if not exists training_price_tiers_training_id_idx
  on public.training_price_tiers(training_id);
create index if not exists training_price_tiers_min_people_idx
  on public.training_price_tiers(min_people);

alter table public.training_price_tiers enable row level security;

drop policy if exists "training_tiers_select_admin_or_host" on public.training_price_tiers;
drop policy if exists "training_tiers_select_published_for_users" on public.training_price_tiers;
drop policy if exists "training_tiers_insert_admin_or_host" on public.training_price_tiers;
drop policy if exists "training_tiers_update_admin_or_host" on public.training_price_tiers;
drop policy if exists "training_tiers_delete_admin_or_host" on public.training_price_tiers;

create policy "training_tiers_select_admin_or_host"
on public.training_price_tiers
for select
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

create policy "training_tiers_select_published_for_users"
on public.training_price_tiers
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and t.status = 'published'
  )
);

create policy "training_tiers_insert_admin_or_host"
on public.training_price_tiers
for insert
with check (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

create policy "training_tiers_update_admin_or_host"
on public.training_price_tiers
for update
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
)
with check (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

create policy "training_tiers_delete_admin_or_host"
on public.training_price_tiers
for delete
using (
  exists (
    select 1
    from public.trainings t
    where t.id = training_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and t.host_user_id = auth.uid())
      )
  )
);

grant select on public.training_price_tiers to anon, authenticated;
grant insert, update, delete on public.training_price_tiers to authenticated;
