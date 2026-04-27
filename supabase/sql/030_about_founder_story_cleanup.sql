update public.website_content_sections
set
  content = jsonb_build_object(
    'eyebrow', 'Founder story',
    'headline', 'This started when I was traveling.',
    'body', 'In other countries, it felt easy.\nYou could meet people, find communities, and be part of something — almost instantly.\n\nIt wasn’t planned. It just happened.\n\nBack in Nepal, I knew that same energy already existed.\n\nAmazing people.\nReal experiences.\nSmall communities doing interesting things.\n\nBut there was no simple way to find it.'
  ),
  updated_at = timezone('utc'::text, now())
where platform = 'website'
  and page_key = 'about'
  and section_key = 'intro';

update public.website_content_sections
set
  content = jsonb_build_object(
    'body_continued', 'You had to know someone.\nOr get lucky.\n\nSo I decided to build it.\n\nA way to bring people, experiences, and communities into one place —\nso it’s easier to connect, not just explore.',
    'closing', 'YourPal2Nepal isn’t just about traveling in Nepal.\n\nIt’s about making it easier to belong here.',
    'signature_prefix', '—',
    'signature_name', 'Pree'
  ),
  updated_at = timezone('utc'::text, now())
where platform = 'website'
  and page_key = 'about'
  and section_key = 'cards';
