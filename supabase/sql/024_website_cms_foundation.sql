-- Website CMS foundation for YourPal2Nepal public-web.
-- Run after 001_admin_foundation.sql and 002_admin_content_policies.sql.

create extension if not exists pgcrypto;

create table if not exists public.website_content_sections (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('website', 'mobile_app')),
  page_key text not null,
  section_key text not null,
  status text not null default 'published' check (status in ('draft', 'published')),
  content jsonb not null default '{}'::jsonb,
  updated_by_user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (platform, page_key, section_key)
);

comment on table public.website_content_sections is
  'Editable section-based CMS content for the public website and future mobile app content areas.';

create index if not exists website_content_sections_platform_idx
  on public.website_content_sections (platform, page_key, section_key);

drop trigger if exists set_website_content_sections_updated_at on public.website_content_sections;
create trigger set_website_content_sections_updated_at
before update on public.website_content_sections
for each row execute procedure public.set_updated_at();

alter table public.website_content_sections enable row level security;

drop policy if exists "admin can read website cms" on public.website_content_sections;
create policy "admin can read website cms"
on public.website_content_sections
for select
to authenticated
using (public.has_role('admin') or public.has_role('superadmin'));

drop policy if exists "superadmin can insert website cms" on public.website_content_sections;
create policy "superadmin can insert website cms"
on public.website_content_sections
for insert
to authenticated
with check (public.has_role('superadmin'));

drop policy if exists "superadmin can update website cms" on public.website_content_sections;
create policy "superadmin can update website cms"
on public.website_content_sections
for update
to authenticated
using (public.has_role('superadmin'))
with check (public.has_role('superadmin'));

drop policy if exists "public can read published website cms" on public.website_content_sections;
create policy "public can read published website cms"
on public.website_content_sections
for select
to public
using (platform = 'website' and status = 'published');

insert into public.website_content_sections (platform, page_key, section_key, status, content)
values
  (
    'website',
    'homepage',
    'hero',
    'published',
    jsonb_build_object(
      'eyebrow', 'YourPal2Nepal',
      'headline', 'Find your people in Nepal.',
      'description', 'See what’s happening. Join what matters.' || E'\n' || 'Experiences, events, and community — all in one place.',
      'primary_cta_label', 'Join the waitlist',
      'primary_cta_href', '/waitlist',
      'secondary_cta_label', 'See what’s coming',
      'secondary_cta_href', '#identity-strip',
      'trust_line', 'Early access for travelers, locals, and community hosts.'
    )
  ),
  (
    'website',
    'homepage',
    'hero_visual',
    'published',
    jsonb_build_object(
      'image_url', 'https://uicgijgekumbtjnyoafd.supabase.co/storage/v1/object/sign/website/ChatGPT%20Image%20Apr%2019,%202026,%2002_52_13%20PM.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV82ZGFmZTE2Mi1kZTFjLTQ5NjYtYTA1NC0xY2RmMjIxNmYwNzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJ3ZWJzaXRlL0NoYXRHUFQgSW1hZ2UgQXByIDE5LCAyMDI2LCAwMl81Ml8xMyBQTS5wbmciLCJpYXQiOjE3NzY1ODU1MzIsImV4cCI6NDkzMDE4NTUzMn0.acptDcJSbFwD7HVzamhKl0mKAWxihcvK9wAEZGBy07U',
      'image_alt', 'People gathering and connecting in Nepal as part of the YourPal2Nepal community',
      'eyebrow', 'What’s actually happening',
      'headline', 'Not everyone is in the same place.' || E'\n' || 'That’s the point.',
      'description', 'Different conversations. Different people.' || E'\n' || 'All happening at once.' || E'\n\n' || 'You just need to know where to go.'
    )
  ),
  (
    'website',
    'homepage',
    'identity_strip',
    'published',
    jsonb_build_object(
      'label', 'Made for',
      'items', jsonb_build_array('Travelers', 'Expats', 'Digital nomads', 'Returnees', 'Curious locals')
    )
  ),
  (
    'website',
    'homepage',
    'problem',
    'published',
    jsonb_build_object(
      'eyebrow', 'The problem',
      'headline', 'Nepal has always had the people.' || E'\n' || 'It just never had the platform.',
      'bullets', jsonb_build_array(
        'Where do I meet people?',
        'What’s actually worth doing?',
        'What’s happening tonight?'
      ),
      'closing', 'You don’t miss out because nothing’s happening.' || E'\n' || 'You miss out because the right things are scattered.'
    )
  ),
  (
    'website',
    'homepage',
    'solution',
    'published',
    jsonb_build_object(
      'eyebrow', 'The solution',
      'headline', 'One place to experience Nepal socially.',
      'subtext', 'Less searching. More living.',
      'card_1_label', 'Experiences',
      'card_1_title', 'Curated things to do',
      'card_1_description', 'With real people',
      'card_2_label', 'Events',
      'card_2_title', 'See what’s happening',
      'card_2_description', 'Right now',
      'card_3_label', 'Community',
      'card_3_title', 'Meet people',
      'card_3_description', 'You’d actually want to know'
    )
  ),
  (
    'website',
    'homepage',
    'differentiation',
    'published',
    jsonb_build_object(
      'eyebrow', 'Why this feels different',
      'headline', 'A more social way to experience Nepal.',
      'body', 'YourPal2Nepal helps you meet, explore, and belong more easily through experiences, events, and community.',
      'bullets', jsonb_build_array(
        'Designed around people, not just places.',
        'Built locally, for how Nepal actually feels.',
        'Made to connect locals and global explorers.'
      )
    )
  ),
  (
    'website',
    'homepage',
    'founder_preview',
    'published',
    jsonb_build_object(
      'eyebrow', 'Founder story',
      'headline', 'Built from a local perspective.',
      'intro', 'I’m from Nepal.',
      'line_1', 'When I traveled, I saw how easy it was to meet people and discover communities in other places.',
      'line_2', 'Back home, I knew that same energy already existed — it just wasn’t easy to access.',
      'line_3', 'So I started building the bridge.',
      'link_label', 'Read the story',
      'link_href', '/about'
    )
  ),
  (
    'website',
    'homepage',
    'how_it_works',
    'published',
    jsonb_build_object(
      'eyebrow', 'How it works',
      'headline', 'Open. Discover. Join. Connect.',
      'step_1_number', '01',
      'step_1_title', 'See what’s happening around you',
      'step_2_number', '02',
      'step_2_title', 'Join an experience or event',
      'step_3_number', '03',
      'step_3_title', 'Meet people and make it real'
    )
  ),
  (
    'website',
    'homepage',
    'early_wave',
    'published',
    jsonb_build_object(
      'eyebrow', 'Join the first wave',
      'headline', 'Join the first wave.',
      'body', 'Travelers, locals, and creators shaping a new way to experience Nepal.',
      'cta_label', 'Join the waitlist',
      'cta_href', '/waitlist',
      'note', 'Early access is opening carefully.'
    )
  ),
  (
    'website',
    'homepage',
    'final_cta',
    'published',
    jsonb_build_object(
      'eyebrow', 'Early access',
      'headline', 'Be part of something early.',
      'body', 'Get early access, curated experiences, and invites before public launch.',
      'primary_cta_label', 'Join the waitlist',
      'primary_cta_href', '/waitlist',
      'secondary_cta_label', 'See what’s happening',
      'secondary_cta_href', '/blog'
    )
  ),
  (
    'website',
    'about',
    'intro',
    'published',
    jsonb_build_object(
      'eyebrow', 'About',
      'headline', 'This started with a simple question:' || E'\n' || '“Why is it so hard to connect while traveling?”',
      'body', 'I’ve traveled, moved, explored and every time, the same thing kept happening. I could find places. I could find itineraries. But I couldn’t easily find people.'
    )
  ),
  (
    'website',
    'about',
    'cards',
    'published',
    jsonb_build_object(
      'card_1_meta', 'The problem',
      'card_1_title', 'No clear way to connect',
      'card_1_body', 'There was no clear way to meet like-minded travelers, discover real local experiences, or know what was actually happening around me.',
      'card_2_meta', 'The idea',
      'card_2_title', 'A platform where travel feels social again',
      'card_2_body', 'So I started building what I wished existed: a place where experiences are human, events are visible, and connection happens naturally.',
      'card_3_meta', 'Vision',
      'card_3_title', 'Travel is more than ticking places off a list',
      'card_3_body', 'It’s about the people you meet, the stories you share, and the moments you didn’t plan. YourPal2Nepal is built to make that easier.',
      'card_4_meta', 'What makes this different',
      'card_4_title', 'Less searching. More living.',
      'card_4_body', 'This isn’t just another travel app. It’s not just bookings or content. It’s a layer on top of Nepal that helps you experience it better.'
    )
  ),
  (
    'website',
    'blog',
    'intro',
    'published',
    jsonb_build_object(
      'eyebrow', 'Blog',
      'headline', 'Stories, insights, and real perspectives on traveling Nepal — beyond the obvious.',
      'body', 'Travel Tips, Culture & Local Life, Experiences, Social Travel, and Hidden Gems.',
      'categories', jsonb_build_array(
        'Travel Tips',
        'Culture & Local Life',
        'Experiences',
        'Social Travel',
        'Hidden Gems'
      )
    )
  ),
  (
    'website',
    'contact',
    'intro',
    'published',
    jsonb_build_object(
      'eyebrow', 'Contact',
      'headline', 'Let’s talk.',
      'body', 'Got a question? Want to collaborate? Or just curious about what we’re building? We’d love to hear from you.',
      'email', 'hello@yourpal2nepal.com'
    )
  ),
  (
    'website',
    'waitlist',
    'intro',
    'published',
    jsonb_build_object(
      'eyebrow', 'Waitlist',
      'headline', 'Get early access to a better way to experience Nepal.',
      'body', 'Be part of the first community redefining how people travel, meet, and explore.',
      'benefits', jsonb_build_array(
        '🌍 Early access to the platform',
        '🎉 Invitations to exclusive events',
        '🧭 Curated experiences before public launch',
        '🤝 First access to the community'
      ),
      'support_text', 'We’re building a platform where you don’t just visit Nepal. You experience it — with people.'
    )
  )
on conflict (platform, page_key, section_key) do nothing;
