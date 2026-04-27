-- Backfill legacy content rows to published.
-- Run this once in Supabase SQL Editor.
-- Safe to re-run.

update public.experiences
set
  status = 'published',
  published_at = coalesce(published_at, now())
where
  status is null
  or trim(status) = ''
  or lower(trim(status)) = 'live';

update public.events
set
  status = 'published',
  published_at = coalesce(published_at, now())
where
  status is null
  or trim(status) = ''
  or lower(trim(status)) = 'live';

update public.communities
set
  status = 'published',
  published_at = coalesce(published_at, now())
where
  status is null
  or trim(status) = ''
  or lower(trim(status)) = 'live';

update public.trainings
set
  status = 'published',
  published_at = coalesce(published_at, now())
where
  status is null
  or trim(status) = ''
  or lower(trim(status)) = 'live';
