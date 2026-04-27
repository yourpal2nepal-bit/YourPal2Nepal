update public.website_content_sections
set
  content = jsonb_build_object(
    'eyebrow', 'About',
    'headline', 'I found this while traveling.\nI couldn’t find it in Nepal.',
    'body', 'In other countries, it felt easy.\n\nYou could meet people.\nFind communities.\nBe part of something — without trying too hard.\n\nBack in Nepal, I knew it existed too.\n\nBut it wasn’t easy to access.'
  ),
  updated_at = timezone('utc'::text, now())
where platform = 'website'
  and page_key = 'about'
  and section_key = 'intro';

update public.website_content_sections
set
  content = jsonb_build_object(
    'body_continued', 'You had to know someone.\nOr just get lucky.\n\nSo I decided to build it.\n\nA way to connect, discover, and belong — all in one place.',
    'closing', 'Nepal isn’t just a place you visit.\nIt’s something you’re meant to feel part of.',
    'image_url', 'https://uicgijgekumbtjnyoafd.supabase.co/storage/v1/object/sign/website/24d577a9-ae15-4d44-9b2d-31554234f0be.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV82ZGFmZTE2Mi1kZTFjLTQ5NjYtYTA1NC0xY2RmMjIxNmYwNzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJ3ZWJzaXRlLzI0ZDU3N2E5LWFlMTUtNGQ0NC05YjJkLTMxNTU0MjM0ZjBiZS5wbmciLCJpYXQiOjE3NzY1OTUzNDIsImV4cCI6MzMzMTI1OTUzNDJ9.aDjyDC8sICl6xpmaVztU-4gYYYaqk1tjalMlHu0droA',
    'image_alt', 'Founder visual for YourPal2Nepal with a circular composition',
    'signature_prefix', '—',
    'signature_name', 'Pree'
  ),
  updated_at = timezone('utc'::text, now())
where platform = 'website'
  and page_key = 'about'
  and section_key = 'cards';
