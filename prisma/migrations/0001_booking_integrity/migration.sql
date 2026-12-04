-- FUSION Phase 1: PostgreSQL Booking & Payment Integrity Constraints
-- Apply after initial Prisma schema tables exist on PostgreSQL.

-- 1. Enable btree_gist for scalar + range exclusion constraints
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 2. Prevent overlapping active bookings for the same assigned artist.
-- Nullable artist_id values are excluded so unassigned bookings never falsely block each other.
-- Completed, cancelled, and expired bookings do not block future availability.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'no_overlapping_artist_bookings'
  ) THEN
    ALTER TABLE "bookings"
    ADD CONSTRAINT "no_overlapping_artist_bookings"
    EXCLUDE USING gist (
      "artist_id" WITH =,
      tstzrange("starts_at", "ends_at", '[)') WITH &&
    )
    WHERE (
      "artist_id" IS NOT NULL
      AND "status" IN (
        'pending_payment'::"BookingStatus",
        'hold'::"BookingStatus",
        'confirmed'::"BookingStatus"
      )
    );
  END IF;
END
$$;

-- 3. Allow multiple payment attempts per booking while guaranteeing at most one verified payment.
CREATE UNIQUE INDEX IF NOT EXISTS "uq_one_verified_payment_per_booking"
ON "payments" ("booking_id")
WHERE ("status" = 'verified'::"PaymentStatus");

-- 4. Replay protection & booking idempotency uniqueness (also declared in schema.prisma).
CREATE UNIQUE INDEX IF NOT EXISTS "uq_webhook_events_event_id"
ON "webhook_events" ("event_id");

CREATE UNIQUE INDEX IF NOT EXISTS "uq_bookings_idempotency_key"
ON "bookings" ("idempotency_key")
WHERE ("idempotency_key" IS NOT NULL);
