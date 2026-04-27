-- Public website blog posts foundation.
-- Run after 001_admin_foundation.sql and 024_website_cms_foundation.sql.

create extension if not exists pgcrypto;

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  category text not null default 'Insights',
  author_name text not null default 'YourPal2Nepal Team',
  read_time text not null default '3 min read',
  cover_image_url text,
  cover_image_alt text,
  content_blocks jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_by_user_id uuid references auth.users(id) on delete set null,
  updated_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.blog_posts is
  'Blog posts for the YourPal2Nepal public website, editable from admin-web.';

create index if not exists blog_posts_status_idx
  on public.blog_posts (status, published_at desc);

create index if not exists blog_posts_slug_idx
  on public.blog_posts (slug);

drop trigger if exists set_blog_posts_updated_at on public.blog_posts;
create trigger set_blog_posts_updated_at
before update on public.blog_posts
for each row execute procedure public.set_updated_at();

alter table public.blog_posts enable row level security;

drop policy if exists "admin can read blog posts" on public.blog_posts;
create policy "admin can read blog posts"
on public.blog_posts
for select
to authenticated
using (public.has_role('admin') or public.has_role('superadmin'));

drop policy if exists "superadmin can insert blog posts" on public.blog_posts;
create policy "superadmin can insert blog posts"
on public.blog_posts
for insert
to authenticated
with check (public.has_role('superadmin'));

drop policy if exists "superadmin can update blog posts" on public.blog_posts;
create policy "superadmin can update blog posts"
on public.blog_posts
for update
to authenticated
using (public.has_role('superadmin'))
with check (public.has_role('superadmin'));

drop policy if exists "public can read published blog posts" on public.blog_posts;
create policy "public can read published blog posts"
on public.blog_posts
for select
to public
using (status = 'published');

insert into public.blog_posts (
  slug,
  title,
  excerpt,
  category,
  author_name,
  read_time,
  status,
  published_at,
  content_blocks
)
values
  (
    'what-travelers-dont-realize-about-nepal',
    'What travelers don’t realize about Nepal',
    'Nepal isn’t just mountains and temples. It’s early morning tea with strangers, unexpected conversations, and moments that never make it onto itineraries.',
    'Culture & Local Life',
    'YourPal2Nepal Team',
    '3 min read',
    'published',
    '2026-04-10T08:00:00+07',
    jsonb_build_array(
      'Nepal isn’t just mountains and temples.',
      'It’s early morning tea with strangers. It’s conversations that go deeper than expected. It’s moments that don’t show up on itineraries.',
      'Most travelers come for Everest. But what they remember is everything else.'
    )
  ),
  (
    'how-to-actually-meet-people-while-traveling',
    'How to actually meet people while traveling',
    'Hostels help. Tours help. But real connection is different. The trick is not just proximity, it’s shared intention.',
    'Social Travel',
    'YourPal2Nepal Team',
    '4 min read',
    'published',
    '2026-04-12T08:00:00+07',
    jsonb_build_array(
      'Let’s be honest, it’s harder than it looks.',
      'Hostels help. Tours help. But real connection is different.',
      'When you show up where people are open to connect, everything changes.'
    )
  ),
  (
    'why-nepal-is-more-than-just-mountains',
    'Why Nepal is more than just mountains',
    'The Himalayas are breathtaking, but Nepal is also Kathmandu chaos, Pokhara calm, festivals, food, and everyday culture.',
    'Hidden Gems',
    'YourPal2Nepal Team',
    '5 min read',
    'published',
    '2026-04-15T08:00:00+07',
    jsonb_build_array(
      'Yes, the Himalayas are breathtaking.',
      'But Nepal is also chaotic city life in Kathmandu, quiet lakes in Pokhara, festivals, food, and everyday culture.',
      'If you only see the mountains, you’re only seeing half the story.'
    )
  )
on conflict (slug) do nothing;
