-- Publish the seeded food blog post if it already exists as a draft.

update public.blog_posts
set
  status = 'published',
  published_at = coalesce(published_at, '2026-04-25T11:00:00+05:45'::timestamptz),
  updated_at = now()
where slug = 'food-you-absolutely-must-try-in-nepal';
