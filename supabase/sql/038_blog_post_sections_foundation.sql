-- Add structured blog content sections with optional per-section images.
-- Run after 025_blog_posts_foundation.sql.

alter table public.blog_posts
add column if not exists content_sections jsonb not null default '[]'::jsonb;

comment on column public.blog_posts.content_sections is
  'Structured blog sections with heading, body paragraphs, and optional image URL/alt text.';
