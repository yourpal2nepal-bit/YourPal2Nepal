-- Track "Join" button clicks for communities.
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

create table if not exists public.community_join_clicks (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  source text,
  whatsapp_link text,
  clicked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_community_join_clicks_community_id
  on public.community_join_clicks(community_id);

create index if not exists idx_community_join_clicks_clicked_at
  on public.community_join_clicks(clicked_at desc);

create index if not exists idx_community_join_clicks_user_id
  on public.community_join_clicks(user_id);

alter table public.community_join_clicks enable row level security;
grant select, insert on table public.community_join_clicks to authenticated;

drop policy if exists "community_join_clicks_insert_authenticated" on public.community_join_clicks;
create policy "community_join_clicks_insert_authenticated"
on public.community_join_clicks
for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1 from public.communities c where c.id = community_id
  )
);

drop policy if exists "community_join_clicks_select_admin_or_host" on public.community_join_clicks;
create policy "community_join_clicks_select_admin_or_host"
on public.community_join_clicks
for select
to authenticated
using (
  exists (
    select 1
    from public.communities c
    where c.id = community_id
      and (
        public.has_role('superadmin')
        or public.has_role('admin')
        or (public.has_role('host') and c.host_user_id = auth.uid())
      )
  )
);

notify pgrst, 'reload schema';
