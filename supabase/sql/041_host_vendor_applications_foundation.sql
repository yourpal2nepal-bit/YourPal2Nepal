-- Host / creator and vendor application forms foundation
-- Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.experience_creator_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  location text not null,
  experience_title text not null,
  experience_description text not null,
  audience text not null,
  capacity integer,
  duration text not null,
  host_reason text not null,
  has_previous_experience boolean,
  previous_experience_details text,
  location_details text not null,
  price_info text,
  image_urls text[] not null default '{}'::text[],
  source text not null default 'public_web_host_form',
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'shortlisted', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.vendor_partner_applications (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_person text not null,
  email text not null,
  phone text not null,
  location text not null,
  experience_types text[] not null default '{}'::text[],
  offerings_description text not null,
  destinations text not null,
  service_difference text not null,
  price_range text,
  has_online_bookings boolean,
  has_licensed_guides boolean,
  website_or_social text,
  source text not null default 'public_web_vendor_form',
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'shortlisted', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_experience_creator_applications_created_at
  on public.experience_creator_applications (created_at desc);
create index if not exists idx_vendor_partner_applications_created_at
  on public.vendor_partner_applications (created_at desc);
create index if not exists idx_experience_creator_applications_email
  on public.experience_creator_applications (email);
create index if not exists idx_vendor_partner_applications_email
  on public.vendor_partner_applications (email);

alter table public.experience_creator_applications enable row level security;
alter table public.vendor_partner_applications enable row level security;

drop policy if exists "public can insert creator applications" on public.experience_creator_applications;
create policy "public can insert creator applications"
on public.experience_creator_applications
for insert
to public
with check (true);

drop policy if exists "admins can read creator applications" on public.experience_creator_applications;
create policy "admins can read creator applications"
on public.experience_creator_applications
for select
to authenticated
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "admins can update creator applications" on public.experience_creator_applications;
create policy "admins can update creator applications"
on public.experience_creator_applications
for update
to authenticated
using (public.has_role('superadmin') or public.has_role('admin'))
with check (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "public can insert vendor applications" on public.vendor_partner_applications;
create policy "public can insert vendor applications"
on public.vendor_partner_applications
for insert
to public
with check (true);

drop policy if exists "admins can read vendor applications" on public.vendor_partner_applications;
create policy "admins can read vendor applications"
on public.vendor_partner_applications
for select
to authenticated
using (public.has_role('superadmin') or public.has_role('admin'));

drop policy if exists "admins can update vendor applications" on public.vendor_partner_applications;
create policy "admins can update vendor applications"
on public.vendor_partner_applications
for update
to authenticated
using (public.has_role('superadmin') or public.has_role('admin'))
with check (public.has_role('superadmin') or public.has_role('admin'));

-- Storage bucket for optional host photo uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'application-uploads',
  'application-uploads',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
