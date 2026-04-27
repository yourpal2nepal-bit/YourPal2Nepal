-- Refresh PostgREST schema cache after adding new columns.
-- Run this in Supabase SQL Editor right after 010 if needed.

notify pgrst, 'reload schema';
