-- Allow bookings to reference trainings as well as experiences.
-- Safe to re-run.

alter table if exists public.bookings
  add column if not exists training_id uuid null references public.trainings(id) on delete set null,
  add column if not exists content_type text not null default 'experience'
    check (content_type in ('experience', 'training'));

create index if not exists bookings_training_id_idx on public.bookings(training_id);
create index if not exists bookings_content_type_idx on public.bookings(content_type);

-- Backfill legacy rows as experience bookings.
update public.bookings
set content_type = 'experience'
where content_type is null
   or trim(content_type) = '';
