-- Allow public website lead forms to insert rows with the publishable anon key.
-- Run after 026_public_leads_foundation.sql, then reload PostgREST schema.

drop policy if exists "public can insert waitlist signups" on public.waitlist_signups;
create policy "public can insert waitlist signups"
on public.waitlist_signups
for insert
to anon, authenticated
with check (true);

drop policy if exists "public can insert contact inquiries" on public.contact_inquiries;
create policy "public can insert contact inquiries"
on public.contact_inquiries
for insert
to anon, authenticated
with check (true);
