-- Add duration + availability fields for experiences.
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

alter table if exists public.experiences
  add column if not exists duration_days integer,
  add column if not exists is_available boolean not null default true,
  add column if not exists available_from date,
  add column if not exists available_until date,
  add column if not exists unavailable_reason text,
  add column if not exists booking_notice text;
