const assert = require('node:assert/strict');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const {
  normalizePhone,
  mapLegacyBookingStatus,
  buildMigrationPlan,
  reconcileCountsAndTotals,
} = require('./migrate_sqlite_to_pg');

async function runTests() {
  // 1. Phone normalization tests
  assert.deepEqual(normalizePhone('+91 98290 44120', 'bookings', 1), {
    normalizedPhone: '+919829044120',
    phoneVerified: true,
  });
  assert.deepEqual(normalizePhone('9829044120', 'leads', 2), {
    normalizedPhone: '+919829044120',
    phoneVerified: true,
  });
  assert.deepEqual(normalizePhone('', 'leads', 99), {
    normalizedPhone: 'missing:leads:99',
    phoneVerified: false,
  });

  // 2. Legacy status mapping
  assert.deepEqual(mapLegacyBookingStatus('locked'), { status: 'confirmed', legacyStatus: 'locked' });
  assert.deepEqual(mapLegacyBookingStatus('token_locked'), { status: 'confirmed', legacyStatus: 'token_locked' });
  assert.deepEqual(mapLegacyBookingStatus('hold'), { status: 'hold', legacyStatus: null });

  // 3. Real SQLite read-only plan check
  const sqlitePath = path.join(__dirname, '..', 'fusion_salon.sqlite');
  const db = new DatabaseSync(sqlitePath, { readOnly: true });
  let data;
  try {
    data = buildMigrationPlan(db);
  } finally {
    db.close();
  }

  assert.equal(data.sourceCounts.bookings, 5);
  assert.equal(data.plan.bookings.length, 5);
  assert.equal(data.plan.customers.length, 8);
  assert.equal(data.plan.artists.length, 4);
  assert.equal(data.plan.artistLeaves.length, 3);
  assert.equal(data.plan.bridePrepForms.length, 1);
  assert.equal(data.plan.bridePrepForms[0].lensNeeded, 'Hazel Soft Lens');
  assert.equal(data.plan.bridePrepForms[0].extensionNeeded, 'Yes — 24 inch Volume');
  assert.equal(data.artistWarnings.length, 0);
  assert.equal(data.plan.bookings[0].legacyArtistName, 'Riya Sen (Lead Bridal)');
  assert.equal(data.plan.bookings[0].artistId, 1);

  // 4. Mock transaction reconciliation pass & mismatch failure test
  const mockTx = {
    artist: { count: async () => data.plan.artists.length },
    artistLeave: { count: async () => data.plan.artistLeaves.length },
    customer: { count: async () => data.plan.customers.length },
    booking: { findMany: async () => data.plan.bookings },
    payment: { findMany: async () => data.plan.payments },
    webhookEvent: { count: async () => data.plan.webhookEvents.length },
    paymentAuditLog: { count: async () => data.plan.paymentAuditLogs.length },
    bookingJourneyStep: { count: async () => data.plan.bookingJourneySteps.length },
    bridePrepForm: { count: async () => data.plan.bridePrepForms.length },
    waitlist: { count: async () => data.plan.waitlist.length },
    lead: { count: async () => data.plan.leads.length },
    review: { count: async () => data.plan.reviews.length },
    campaign: { count: async () => data.plan.campaigns.length },
  };
  const rec = await reconcileCountsAndTotals(mockTx, data);
  assert.equal(rec.actualTotalInr, 112000);
  assert.equal(rec.actualAdvInr, 42000);

  const badTx = {
    ...mockTx,
    booking: { findMany: async () => data.plan.bookings.slice(0, 4) },
  };
  await assert.rejects(() => reconcileCountsAndTotals(badTx, data), /Reconciliation failed/);

  console.log('ALL_MIGRATION_TESTS_PASSED');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
