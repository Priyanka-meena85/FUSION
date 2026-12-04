-- =============================================================================
-- Supabase / PostgreSQL Row Level Security (RLS) Policy Script
-- Execute in Supabase SQL Editor after running `npx prisma migrate deploy`
-- Locks down all PII, payment, admin, and operational tables against direct
-- PostgREST `anon` / `authenticated` access while permitting `service_role`.
-- =============================================================================

-- 1. Enable RLS across all application tables
ALTER TABLE IF EXISTS customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS artist_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS services ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS upsell_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS city_travel_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS booking_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS booking_upsells ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS calendar_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS payment_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bride_prep_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS booking_journey_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Revoke direct table access from Supabase public roles on sensitive PII tables
REVOKE ALL ON customers, admin_users, bookings, payments, payment_audit_logs,
  webhook_events, leads, waitlist, bride_prep_forms, booking_journey_steps,
  referrals, loyalty_transactions, notifications, audit_logs FROM anon, authenticated;

-- 3. Service-role full access policies (used by Express + Prisma server backend)
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'customers','admin_users','artists','artist_leaves','services','packages',
    'upsell_items','city_travel_rates','bookings','booking_services','booking_upsells',
    'calendar_slots','payments','payment_audit_logs','webhook_events','leads',
    'waitlist','bride_prep_forms','booking_journey_steps','reviews','campaigns',
    'referrals','loyalty_transactions','notifications','audit_logs'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "service_role_all_%s" ON %I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "service_role_all_%s" ON %I FOR ALL TO service_role USING (true) WITH CHECK (true);',
      tbl, tbl
    );
  END LOOP;
END $$;

-- 4. Safe public read-only policies for non-PII catalog & published reviews
DROP POLICY IF EXISTS "public_read_services" ON services;
CREATE POLICY "public_read_services" ON services FOR SELECT TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "public_read_packages" ON packages;
CREATE POLICY "public_read_packages" ON packages FOR SELECT TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "public_read_reviews" ON reviews;
CREATE POLICY "public_read_reviews" ON reviews FOR SELECT TO anon, authenticated USING (true);
