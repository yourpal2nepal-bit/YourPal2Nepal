-- Mark legacy "test mode" bookings as pending payment if they have no Stripe intent id.
-- Safe to re-run.
-- This helps Founder Dashboard show test bookings consistently.

update public.bookings
set payment_status = 'pending'
where stripe_payment_intent_id is null
  and coalesce(payment_status, '') in ('', 'paid')
  and coalesce(status, '') <> 'cancelled';
