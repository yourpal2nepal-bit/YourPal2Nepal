-- Add optional WhatsApp invite link to communities.
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

alter table if exists public.communities
  add column if not exists whatsapp_link text;
