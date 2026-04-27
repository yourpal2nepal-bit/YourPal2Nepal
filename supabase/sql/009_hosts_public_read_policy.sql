-- Hosts public read policy for mobile app
-- Run this in Supabase SQL Editor.

alter table if exists public.hosts enable row level security;

grant usage on schema public to anon, authenticated;
grant select on table public.hosts to anon, authenticated;

drop policy if exists "hosts_mobile_read" on public.hosts;
create policy "hosts_mobile_read"
on public.hosts
for select
to anon, authenticated
using (true);
