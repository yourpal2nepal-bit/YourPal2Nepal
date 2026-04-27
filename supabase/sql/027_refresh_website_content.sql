-- Refresh selected website CMS seed content after 024_website_cms_foundation.sql.

update public.website_content_sections
set content = jsonb_set(
  coalesce(content, '{}'::jsonb),
  '{items}',
  jsonb_build_array('Travelers', 'Expats', 'Digital nomads', 'Nepali diaspora', 'Curious locals')
)
where platform = 'website'
  and page_key = 'homepage'
  and section_key = 'identity_strip';

update public.website_content_sections
set content = jsonb_set(
  coalesce(content, '{}'::jsonb),
  '{intro}',
  to_jsonb('I’m from Nepal — someone who loves traveling, meeting new people, and sharing experiences that feel real.'::text)
)
where platform = 'website'
  and page_key = 'homepage'
  and section_key = 'founder_preview';

update public.website_content_sections
set content = jsonb_set(
  coalesce(content, '{}'::jsonb),
  '{body}',
  to_jsonb('Find out what’s happening in Nepal through stories, guides, and local perspectives from people who actually know it.'::text)
)
where platform = 'website'
  and page_key = 'homepage'
  and section_key = 'final_cta';

update public.website_content_sections
set content = jsonb_build_object(
  'eyebrow', 'About',
  'headline', 'This started with a simple question:' || E'\n' || '“Why is it so hard to connect while traveling?”',
  'body', 'I’ve traveled, moved, and explored — and every time, the same thing kept happening. I could find places and itineraries, but I couldn’t easily find people, real experiences, or the communities already around me.'
)
where platform = 'website'
  and page_key = 'about'
  and section_key = 'intro';

update public.website_content_sections
set content = jsonb_build_object(
  'card_1_meta', 'The problem',
  'card_1_title', 'No clear way to connect',
  'card_1_body', 'There was no simple way to meet like-minded travelers, discover local experiences, or know what was actually happening around me.',
  'card_2_meta', 'The idea',
  'card_2_title', 'A platform where travel feels social again',
  'card_2_body', 'So I started building what I wished existed: a place where experiences are human, events are visible, and connection happens naturally.',
  'card_3_meta', 'Local perspective',
  'card_3_title', 'Built from Nepal, not just about Nepal',
  'card_3_body', 'I knew Nepal already had the energy, warmth, and community. What was missing was the bridge that made it easier to access online.',
  'card_4_meta', 'Vision',
  'card_4_title', 'Less searching. More living.',
  'card_4_body', 'Travel is not just about ticking places off a list. It’s about the people you meet, the stories you share, and the moments you didn’t plan.'
)
where platform = 'website'
  and page_key = 'about'
  and section_key = 'cards';

update public.website_content_sections
set content = jsonb_build_object(
  'eyebrow', 'Blog',
  'headline', 'Stories, insights, and real perspectives on traveling Nepal — beyond the obvious.',
  'body', 'Find out what’s hot in Nepal through blogs, guides, and local perspectives written with real context.',
  'categories', jsonb_build_array(
    'Travel Tips',
    'Culture & Local Life',
    'Experiences',
    'Social Travel',
    'Hidden Gems'
  )
)
where platform = 'website'
  and page_key = 'blog'
  and section_key = 'intro';

update public.website_content_sections
set content = jsonb_build_object(
  'eyebrow', 'Contact',
  'headline', 'Let’s talk.',
  'body', 'Got a question? Want to collaborate? Or just curious about what we’re building? We’d love to hear from you.',
  'email', 'yourpal2nepal@gmail.com'
)
where platform = 'website'
  and page_key = 'contact'
  and section_key = 'intro';
