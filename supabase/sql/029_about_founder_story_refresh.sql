update public.website_content_sections
set
  content = jsonb_build_object(
    'eyebrow', 'Founder story',
    'headline', 'I didn’t build this as a tourist.\nI built it as a local.',
    'body', 'I’m from Nepal.\n\nBut it wasn’t until I traveled that I realized something was missing back home.\n\nIn other places, it felt easy.\nYou could find people. Join something. Be part of something — instantly.'
  ),
  updated_at = timezone('utc'::text, now())
where platform = 'website'
  and page_key = 'about'
  and section_key = 'intro';

update public.website_content_sections
set
  content = jsonb_build_object(
    'body_continued', 'Back in Nepal, I knew that same energy already existed.\nAmazing people. Experiences. Communities.\n\nBut there was no simple way to access it.\n\nYou had to know someone. Or just get lucky.\n\nSo I started building what I wish existed.\n\nA way for people to meet others easily, discover what’s actually happening, and feel connected — not just visit.',
    'closing', 'YourPal2Nepal isn’t just about exploring Nepal.\nIt’s about making it easier to belong here.',
    'signature_prefix', 'your pal,',
    'signature_name', 'pree'
  ),
  updated_at = timezone('utc'::text, now())
where platform = 'website'
  and page_key = 'about'
  and section_key = 'cards';
