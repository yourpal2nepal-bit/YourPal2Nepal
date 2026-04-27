# YourPal2Nepal Admin Web

This is the first scaffold for the separate admin dashboard.

## What it already does

- Uses the same Supabase project as the mobile app
- Lets you sign in with the same auth system
- Reads current rows from:
  - `experiences`
  - `events`
  - `communities`
  - `users`
  - `bookings`
- Shows a first founder dashboard

## Before it will fully work

1. Run the SQL file at `../supabase/sql/001_admin_foundation.sql` in Supabase SQL Editor.
2. Add yourself to `user_roles` as `superadmin`.
3. Copy `.env.example` to `.env.local`.
4. Run `npm install`.
5. Run `npm run dev`.

## Why a separate app

This keeps the mobile app simple and gives the team a proper desktop-friendly admin experience.
