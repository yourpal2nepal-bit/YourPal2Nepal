-- Bulk FAQ import template for YourPal2Nepal.
-- Replace the sample rows below with your own 40–50 FAQs and run in Supabase SQL Editor.

insert into public.faqs (
  question,
  answer,
  category,
  sort_order,
  is_featured,
  status
)
values
  (
    'What is YourPal2Nepal?',
    'YourPal2Nepal is a platform for discovering experiences, events, and community in Nepal so people can connect more easily.',
    'General',
    10,
    true,
    'published'
  ),
  (
    'Who is YourPal2Nepal for?',
    'It is built for travelers, locals, expats, digital nomads, and Nepali diaspora who want Nepal to feel more connected.',
    'General',
    20,
    true,
    'published'
  ),
  (
    'How do I join the waitlist?',
    'Use the waitlist form on the website and we will keep you posted about early access.',
    'Launch',
    30,
    true,
    'published'
  );

-- Tips:
-- 1. Keep 6–10 FAQs as is_featured = true for the homepage.
-- 2. Put the rest in the table with is_featured = false so they are ready for a future full FAQ page.
-- 3. Use sort_order like 10, 20, 30 so it is easy to reorder later.
