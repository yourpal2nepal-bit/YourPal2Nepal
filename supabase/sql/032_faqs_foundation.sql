-- Public website FAQs foundation.
-- Run after 001_admin_foundation.sql and 024_website_cms_foundation.sql.

create extension if not exists pgcrypto;

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  sort_order integer not null default 100,
  is_featured boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_by_user_id uuid references auth.users(id) on delete set null,
  updated_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.faqs is
  'SEO-friendly FAQs for the YourPal2Nepal public website and future FAQ pages.';

create index if not exists faqs_status_idx
  on public.faqs (status, is_featured, sort_order asc);

drop trigger if exists set_faqs_updated_at on public.faqs;
create trigger set_faqs_updated_at
before update on public.faqs
for each row execute procedure public.set_updated_at();

alter table public.faqs enable row level security;

drop policy if exists "admin can read faqs" on public.faqs;
create policy "admin can read faqs"
on public.faqs
for select
to authenticated
using (public.has_role('admin') or public.has_role('superadmin'));

drop policy if exists "superadmin can insert faqs" on public.faqs;
create policy "superadmin can insert faqs"
on public.faqs
for insert
to authenticated
with check (public.has_role('superadmin'));

drop policy if exists "superadmin can update faqs" on public.faqs;
create policy "superadmin can update faqs"
on public.faqs
for update
to authenticated
using (public.has_role('superadmin'))
with check (public.has_role('superadmin'));

drop policy if exists "public can read published faqs" on public.faqs;
create policy "public can read published faqs"
on public.faqs
for select
to public
using (status = 'published');

insert into public.website_content_sections (platform, page_key, section_key, status, content)
values (
  'website',
  'faq',
  'homepage_intro',
  'published',
  jsonb_build_object(
    'eyebrow', 'FAQs',
    'headline', 'Questions people ask about YourPal2Nepal',
    'body', 'Helpful answers for travelers, locals, and anyone curious about how the platform works.'
  )
)
on conflict (platform, page_key, section_key) do nothing;

insert into public.faqs (question, answer, category, sort_order, is_featured, status)
values
  (
    'What is YourPal2Nepal?',
    'YourPal2Nepal is a platform for discovering experiences, events, and community in Nepal so people can connect more easily, not just travel through it.',
    'General',
    10,
    true,
    'published'
  ),
  (
    'Who is YourPal2Nepal for?',
    'It is built for travelers, expats, digital nomads, Nepali diaspora, curious locals, and anyone who wants Nepal to feel more social and connected.',
    'General',
    20,
    true,
    'published'
  ),
  (
    'Can I join the waitlist before launch?',
    'Yes. You can join the waitlist now to get early access, launch updates, and invitations before the public rollout.',
    'Launch',
    30,
    true,
    'published'
  )
on conflict do nothing;
