-- Tiered pricing for experiences (price per person by guest range).
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

create table if not exists public.experience_price_tiers (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences(id) on delete cascade,
  min_people integer not null,
  max_people integer,
  price_per_person numeric not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_price_tiers_people_check check (
    min_people >= 1 and (max_people is null or max_people >= min_people)
  ),
  constraint experience_price_tiers_price_check check (price_per_person >= 0)
);

create index if not exists idx_experience_price_tiers_experience_id
  on public.experience_price_tiers(experience_id);

create index if not exists idx_experience_price_tiers_min_people
  on public.experience_price_tiers(min_people);

create or replace function public.set_experience_price_tiers_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_experience_price_tiers_updated_at
on public.experience_price_tiers;

create trigger set_experience_price_tiers_updated_at
before update on public.experience_price_tiers
for each row execute procedure public.set_experience_price_tiers_updated_at();

alter table public.experience_price_tiers enable row level security;
grant select on table public.experience_price_tiers to anon, authenticated;
grant insert, update, delete on table public.experience_price_tiers to authenticated;

drop policy if exists "experience_price_tiers_select_admin_or_host" on public.experience_price_tiers;
create policy "experience_price_tiers_select_admin_or_host"
on public.experience_price_tiers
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

drop policy if exists "experience_price_tiers_insert_admin_or_host" on public.experience_price_tiers;
create policy "experience_price_tiers_insert_admin_or_host"
on public.experience_price_tiers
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

drop policy if exists "experience_price_tiers_update_admin_or_host" on public.experience_price_tiers;
create policy "experience_price_tiers_update_admin_or_host"
on public.experience_price_tiers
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

drop policy if exists "experience_price_tiers_delete_admin_or_host" on public.experience_price_tiers;
create policy "experience_price_tiers_delete_admin_or_host"
on public.experience_price_tiers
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

drop policy if exists "experience_price_tiers_select_published_for_users" on public.experience_price_tiers;
create policy "experience_price_tiers_select_published_for_users"
on public.experience_price_tiers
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
