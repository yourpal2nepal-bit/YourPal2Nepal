# YourPal2Nepal Public Web

Separate Next.js launch website for YourPal2Nepal.

## Recommended folder structure

```text
public-web/
  app/
    about/page.tsx
    api/waitlist/route.ts
    blog/page.tsx
    blog/[slug]/page.tsx
    contact/page.tsx
    globals.css
    layout.tsx
    page.tsx
    robots.ts
    sitemap.ts
  components/
    preview-card.tsx
    section-heading.tsx
    site-footer.tsx
    site-header.tsx
    waitlist-form.tsx
  lib/
    blog.ts
    site.ts
    supabase.ts
  .env.example
  next.config.ts
  package.json
  tsconfig.json
```

## Route structure

- `/` Homepage with coming soon hero, waitlist, app launch, product story, and previews
- `/blog` Blog index
- `/blog/[slug]` Blog post template
- `/about` About page
- `/contact` Contact and partner inquiry page

## Notes on architecture

- `lib/blog.ts` is seeded static content for Phase 1.
- The route structure is already compatible with fetching posts from Supabase later.
- `app/api/waitlist/route.ts` already supports optional Supabase persistence if env vars are connected.
- This app is intentionally separate from the Expo app and `admin-web`, but designed to share the same backend.

## Supabase-ready data model suggestion

### `waitlist_signups`

- `id uuid primary key default gen_random_uuid()`
- `created_at timestamptz not null default now()`
- `full_name text not null`
- `email text not null unique`
- `audience_type text not null`
- `source text not null default 'public_web_launch_site'`
- `notes text null`

### `blog_posts`

- `id uuid primary key default gen_random_uuid()`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- `published_at timestamptz null`
- `title text not null`
- `slug text not null unique`
- `excerpt text not null`
- `cover_image_url text null`
- `content_json jsonb not null`
- `category text null`
- `author_name text null`
- `seo_title text null`
- `seo_description text null`
- `status text not null default 'draft'`

## Future admin integration plan

- Add a `blog_posts` manager to `admin-web`
- Publish only rows with `status = 'published'`
- Fetch blog index and post detail from Supabase in `public-web`
- Reuse `slug`, `excerpt`, SEO fields, and `published_at` directly for metadata

## Local run instructions

1. `cd /Users/pree/YourPal2Nepal/public-web`
2. `npm install`
3. Copy `.env.example` to `.env.local`
4. `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

For live waitlist/contact storage:

1. Copy `.env.example` to `.env.local`
2. Set `NEXT_PUBLIC_SUPABASE_URL`
3. Set `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Optionally set `SUPABASE_SERVICE_ROLE_KEY`

If the service role key is not present, the public website can still write leads using the publishable anon key as long as you run:

- `supabase/sql/026_public_leads_foundation.sql`
- `supabase/sql/028_public_leads_insert_policies.sql`
- `notify pgrst, 'reload schema';`
