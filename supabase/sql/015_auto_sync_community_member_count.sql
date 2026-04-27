-- Auto-sync communities.member_count from community_members.
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

create unique index if not exists community_members_unique_user_per_community
  on public.community_members (community_id, user_id);

create or replace function public.refresh_community_member_count(p_community_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.communities c
  set member_count = (
    select count(*)::int
    from public.community_members cm
    where cm.community_id = p_community_id
  )
  where c.id = p_community_id;
$$;

create or replace function public.sync_community_member_count_trigger()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.refresh_community_member_count(new.community_id);
    return new;
  elsif tg_op = 'DELETE' then
    perform public.refresh_community_member_count(old.community_id);
    return old;
  elsif tg_op = 'UPDATE' then
    if new.community_id is distinct from old.community_id then
      perform public.refresh_community_member_count(old.community_id);
      perform public.refresh_community_member_count(new.community_id);
    else
      perform public.refresh_community_member_count(new.community_id);
    end if;
    return new;
  end if;

  return null;
end;
$$;

drop trigger if exists trg_sync_community_member_count on public.community_members;

create trigger trg_sync_community_member_count
after insert or update or delete on public.community_members
for each row execute procedure public.sync_community_member_count_trigger();

update public.communities c
set member_count = (
  select count(*)::int
  from public.community_members cm
  where cm.community_id = c.id
);

notify pgrst, 'reload schema';
