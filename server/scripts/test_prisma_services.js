const assert = require('node:assert/strict');
const prismaBackend = require('../services/prismaBackend');

function createMockPrisma() {
  const state = {
    artists: [
      { id: 1, name: 'Riya Sen', specialty: 'Bridal', experience: '8 yrs', phone: '9999999999', rating: 4.9, isActive: true },
    ],
    artistLeaves: [],
    packages: [
      { id: 'pkg-hd-bridal', name: 'HD Bridal', priceInr: 25000, advanceInr: 10000, durationMins: 210, isActive: true },
    ],
    customers: [],
    bookings: [],
    bookingServices: [],
    bookingJourneySteps: [],
    payments: [],
    webhookEvents: [],
    paymentAuditLogs: [],
    bridePrepForms: [],
    waitlist: [],
    leads: [],
    reviews: [],
    campaigns: [
      { id: 1, key: 'karwa', title: 'Karwa Chauth Offer', subtitle: 'Festive', offerText: '15% Off', targetCount: 184, enabled: false, lastSentAt: null },
    ],
    calendarSlots: [],
  };

  let seq = { cust: 1, bk: 1, bs: 1, js: 1, pay: 1, log: 1, form: 1, wl: 1, lead: 1, rev: 1, leave: 1 };

  function hydrateBooking(b) {
    if (!b) return null;
    return {
      ...b,
      customer: state.customers.find((c) => c.id === b.customerId) || null,
      artist: state.artists.find((a) => a.id === b.artistId) || null,
      package: state.packages.find((p) => p.id === b.packageId) || null,
      bookingServices: state.bookingServices.filter((s) => s.bookingId === b.id),
      payments: state.payments.filter((p) => p.bookingId === b.id),
    };
  }

  const client = {
    $queryRaw: async () => [{ '?column?': 1 }],
    $transaction: async (fn) => fn(client),
    artist: {
      findMany: async ({ where } = {}) => {
        const list = where?.isActive ? state.artists.filter((a) => a.isActive) : state.artists;
        return list.map((a) => ({ ...a, leaves: state.artistLeaves.filter((l) => l.artistId === a.id) }));
      },
      findUnique: async ({ where }) => {
        const a = state.artists.find((x) => x.id === where.id);
        if (!a) return null;
        return { ...a, leaves: state.artistLeaves.filter((l) => l.artistId === a.id) };
      },
    },
    artistLeave: {
      findUnique: async ({ where }) => {
        const k = where.artistId_leaveDate;
        return state.artistLeaves.find(
          (l) => l.artistId === k.artistId && l.leaveDate.getTime() === k.leaveDate.getTime()
        ) || null;
      },
      create: async ({ data }) => {
        const row = { id: seq.leave++, ...data };
        state.artistLeaves.push(row);
        return row;
      },
      delete: async ({ where }) => {
        const idx = state.artistLeaves.findIndex((l) => l.id === where.id);
        if (idx >= 0) state.artistLeaves.splice(idx, 1);
      },
    },
    package: {
      findUnique: async ({ where }) => state.packages.find((p) => p.name === where.name || p.id === where.id) || null,
      findFirst: async ({ where }) => state.packages.find((p) => p.name.toLowerCase() === String(where?.name?.equals || '').toLowerCase()) || null,
    },
    customer: {
      upsert: async ({ where, update, create }) => {
        const k = where.normalizedPhone_normalizedName;
        let found = state.customers.find(
          (c) => c.normalizedPhone === k.normalizedPhone && c.normalizedName === k.normalizedName
        );
        if (found) {
          Object.assign(found, update);
          return found;
        }
        found = { id: seq.cust++, ...create };
        state.customers.push(found);
        return found;
      },
    },
    booking: {
      findMany: async ({ where } = {}) => {
        let rows = [...state.bookings];
        if (where?.status?.in) rows = rows.filter((b) => where.status.in.includes(b.status));
        if (where?.bookingType?.not) rows = rows.filter((b) => b.bookingType !== where.bookingType.not);
        if (where?.eventDate?.gte && where?.eventDate?.lte) {
          rows = rows.filter((b) => b.eventDate >= where.eventDate.gte && b.eventDate <= where.eventDate.lte);
        }
        return rows.map(hydrateBooking);
      },
      findFirst: async ({ where } = {}) => {
        const rows = state.bookings.filter((b) => {
          if (where?.id?.not !== undefined && b.id === where.id.not) return false;
          if (where?.eventDate && b.eventDate.getTime() !== where.eventDate.getTime()) return false;
          if (where?.bookingType?.not && b.bookingType === where.bookingType.not) return false;
          if (where?.status?.in && !where.status.in.includes(b.status)) return false;
          return true;
        });
        return hydrateBooking(rows[0] || null);
      },
      findUnique: async ({ where }) => {
        const b = state.bookings.find((x) => (where.id ? x.id === where.id : x.idempotencyKey === where.idempotencyKey));
        return hydrateBooking(b);
      },
      create: async ({ data }) => {
        const row = { id: seq.bk++, rescheduleCount: 0, createdAt: new Date(), ...data };
        state.bookings.push(row);
        return row;
      },
      update: async ({ where, data }) => {
        const b = state.bookings.find((x) => x.id === where.id);
        if (!b) return null;
        if (data.rescheduleCount?.increment) {
          b.rescheduleCount += data.rescheduleCount.increment;
          const rest = { ...data };
          delete rest.rescheduleCount;
          Object.assign(b, rest);
        } else if (data.totalPriceInr?.increment) {
          b.totalPriceInr += data.totalPriceInr.increment;
          const rest = { ...data };
          delete rest.totalPriceInr;
          Object.assign(b, rest);
        } else {
          Object.assign(b, data);
        }
        return hydrateBooking(b);
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const b of state.bookings) {
          if (where.status.in.includes(b.status) && b.holdExpiresAt && b.holdExpiresAt <= where.holdExpiresAt.lte) {
            Object.assign(b, data);
            count++;
          }
        }
        return { count };
      },
    },
    bookingService: {
      create: async ({ data }) => {
        const row = { id: seq.bs++, ...data };
        state.bookingServices.push(row);
        return row;
      },
      createMany: async ({ data }) => {
        for (const d of data) state.bookingServices.push({ id: seq.bs++, ...d });
        return { count: data.length };
      },
    },
    bookingJourneyStep: {
      createMany: async ({ data }) => {
        for (const d of data) state.bookingJourneySteps.push({ id: seq.js++, ...d });
        return { count: data.length };
      },
      findMany: async ({ where }) =>
        state.bookingJourneySteps.filter((s) => s.bookingId === where.bookingId).sort((a, b) => a.sortOrder - b.sortOrder),
      findUnique: async ({ where }) => state.bookingJourneySteps.find((s) => s.id === where.id) || null,
      update: async ({ where, data }) => {
        const s = state.bookingJourneySteps.find((x) => x.id === where.id);
        if (s) Object.assign(s, data);
        return s;
      },
    },
    payment: {
      create: async ({ data }) => {
        const row = { id: seq.pay++, createdAt: new Date(), ...data };
        state.payments.push(row);
        return row;
      },
      findFirst: async ({ where }) =>
        state.payments.find((p) => {
          if (where.bookingId !== undefined && p.bookingId !== where.bookingId) return false;
          if (where.orderId !== undefined && p.orderId !== where.orderId) return false;
          if (where.status !== undefined && p.status !== where.status) return false;
          if (where.id?.not !== undefined && p.id === where.id.not) return false;
          return true;
        }) || null,
      findUnique: async ({ where }) =>
        state.payments.find((p) => p.orderId === where.orderId || p.id === where.id) || null,
      update: async ({ where, data }) => {
        const p = state.payments.find((x) => x.id === where.id);
        if (p) Object.assign(p, data);
        return p;
      },
    },
    webhookEvent: {
      findUnique: async ({ where }) => state.webhookEvents.find((w) => w.eventId === where.eventId) || null,
      create: async ({ data }) => {
        const row = { processedAt: new Date(), ...data };
        state.webhookEvents.push(row);
        return row;
      },
    },
    paymentAuditLog: {
      create: async ({ data }) => {
        const row = { id: seq.log++, createdAt: new Date(), ...data };
        state.paymentAuditLogs.push(row);
        return row;
      },
    },
    bridePrepForm: {
      upsert: async ({ where, update, create }) => {
        let f = state.bridePrepForms.find((x) => x.bookingId === where.bookingId);
        if (f) {
          Object.assign(f, update, { updatedAt: new Date() });
          return f;
        }
        f = { id: seq.form++, updatedAt: new Date(), ...create };
        state.bridePrepForms.push(f);
        return f;
      },
      findUnique: async ({ where }) => state.bridePrepForms.find((x) => x.bookingId === where.bookingId) || null,
    },
    waitlist: {
      create: async ({ data }) => {
        const row = { id: seq.wl++, notifiedAt: null, createdAt: new Date(), ...data };
        state.waitlist.push(row);
        return row;
      },
      findUnique: async ({ where }) => state.waitlist.find((x) => x.id === where.id) || null,
      update: async ({ where, data }) => {
        const w = state.waitlist.find((x) => x.id === where.id);
        if (!w) return null;
        Object.assign(w, data);
        return {
          ...w,
          customer: state.customers.find((c) => c.id === w.customerId) || null,
          package: state.packages.find((p) => p.id === w.packageId) || null,
        };
      },
      findMany: async () =>
        state.waitlist.map((w) => ({
          ...w,
          customer: state.customers.find((c) => c.id === w.customerId) || null,
          package: state.packages.find((p) => p.id === w.packageId) || null,
        })),
    },
    lead: {
      create: async ({ data }) => {
        const row = { id: seq.lead++, createdAt: new Date(), ...data };
        state.leads.push(row);
        return row;
      },
      findMany: async () => [...state.leads],
    },
    review: {
      create: async ({ data }) => {
        const row = { id: seq.rev++, isVerified: false, createdAt: new Date(), ...data };
        state.reviews.push(row);
        return row;
      },
      findMany: async () => [...state.reviews],
    },
    campaign: {
      findMany: async () => [...state.campaigns],
      findUnique: async ({ where }) => state.campaigns.find((c) => c.id === where.id) || null,
      update: async ({ where, data }) => {
        const c = state.campaigns.find((x) => x.id === where.id);
        if (c) Object.assign(c, data);
        return c;
      },
    },
    calendarSlot: {
      findMany: async () => [...state.calendarSlots],
    },
  };

  return { client, state };
}

async function runTests() {
  const { client, state } = createMockPrisma();

  // 1. Health check
  const hc = await prismaBackend.healthCheck(client);
  assert.equal(hc.ok, true);

  // 2. Public artists omits phone & toggles leave
  const artists0 = await prismaBackend.listPublicArtists(client);
  assert.equal(artists0.length, 1);
  assert.equal('phone' in artists0[0], false);

  const toggled = await prismaBackend.toggleArtistLeave(client, 1, '2026-02-20');
  assert.equal(toggled.leave_dates, '2026-02-20');

  // 3. Create booking with server-side pricing & idempotency
  const created = await prismaBackend.createBookingWithOrder(
    client,
    {
      customer_name: 'Aditi Rathore',
      phone: '9829012345',
      city: 'Jaipur',
      event_date: '2026-02-15',
      package_name: 'HD Bridal',
      artist_name: 'Riya Sen (Lead Bridal)',
      mode: 'pay',
    },
    {
      idempotencyKey: 'idem-001',
      createOrderFn: async ({ amountInr }) => ({
        orderId: 'order_test_1',
        amount: amountInr * 100,
        currency: 'INR',
        mode: 'simulated',
      }),
    }
  );

  assert.equal(created.idempotentReplay, false);
  assert.equal(created.booking.total_price, 28500); // 25000 + 3500 Jaipur travel
  assert.equal(created.booking.advance_amount, 10000);
  assert.equal(created.booking.artist_name, 'Riya Sen');
  assert.equal(state.bookingJourneySteps.length, 6);

  // Idempotent replay returns same booking & order without creating duplicate
  const replay = await prismaBackend.createBookingWithOrder(
    client,
    {
      customer_name: 'Aditi Rathore',
      phone: '9829012345',
      city: 'Jaipur',
      event_date: '2026-02-15',
      package_name: 'HD Bridal',
      artist_name: 'Riya Sen',
      mode: 'pay',
    },
    { idempotencyKey: 'idem-001' }
  );
  assert.equal(replay.idempotentReplay, true);
  assert.equal(state.bookings.length, 1);

  // 4. Verify payment confirms booking & rejects mismatched/duplicate payments
  const verifyRes = await prismaBackend.verifyAndConfirmPayment(client, {
    bookingId: 1,
    orderId: 'order_test_1',
    paymentId: 'pay_test_1',
    signature: 'sig_ok',
    verifySigFn: () => true,
    fetchGatewayFn: async () => ({
      id: 'pay_test_1',
      order_id: 'order_test_1',
      currency: 'INR',
      amount: 1000000,
      status: 'captured',
    }),
  });
  assert.equal(verifyRes.statusCode, 200);
  assert.equal(verifyRes.body.booking.status, 'confirmed');
  assert.match(verifyRes.body.receiptCode, /^FUS-/);

  // Idempotent retry
  const verifyRetry = await prismaBackend.verifyAndConfirmPayment(client, {
    bookingId: 1,
    orderId: 'order_test_1',
    paymentId: 'pay_test_1',
    signature: 'sig_ok',
    verifySigFn: () => true,
    fetchGatewayFn: async () => ({}),
  });
  assert.equal(verifyRetry.statusCode, 200);
  assert.equal(verifyRetry.body.alreadyVerified, true);

  // Different paymentId rejected with 409
  const verifyConflict = await prismaBackend.verifyAndConfirmPayment(client, {
    bookingId: 1,
    orderId: 'order_test_1',
    paymentId: 'pay_other',
    signature: 'sig_ok',
    verifySigFn: () => true,
    fetchGatewayFn: async () => ({}),
  });
  assert.equal(verifyConflict.statusCode, 409);

  // 5. Webhook replay protection
  const wh1 = await prismaBackend.processRazorpayWebhook(client, {
    eventId: 'evt_1',
    eventType: 'payment.captured',
    orderId: 'order_test_1',
    paymentId: 'pay_test_1',
    amountPaise: 1000000,
    currency: 'INR',
  });
  assert.equal(wh1.duplicate, false);

  const wh2 = await prismaBackend.processRazorpayWebhook(client, {
    eventId: 'evt_1',
    eventType: 'payment.captured',
    orderId: 'order_test_1',
    paymentId: 'pay_test_1',
    amountPaise: 1000000,
    currency: 'INR',
  });
  assert.equal(wh2.duplicate, true);

  // 6. Calendar strips PII & shows locked date
  const cal = await prismaBackend.getPublicCalendar(client, '2026-02');
  assert.equal(cal.dates.length, 28);
  assert.equal(cal.dates[14].status, 'locked'); // 2026-02-15
  assert.equal('bride_name' in cal.dates[14], false);

  // 7. Reschedule once succeeds, second time rejected
  const resch = await prismaBackend.rescheduleBooking(client, 1, '2026-02-18');
  assert.equal(resch.event_date, '2026-02-18');
  assert.equal(resch.reschedule_count, 1);

  await assert.rejects(
    () => prismaBackend.rescheduleBooking(client, 1, '2026-02-19'),
    /Free 1-time reschedule already used/
  );

  // 8. Upsell increments total price
  const upsold = await prismaBackend.addBookingUpsell(client, 1, 'Pre-Bridal Hydra Facial');
  assert.equal(upsold.total_price, 29999);

  // 9. Bride prep form preserves descriptive strings
  const prep = await prismaBackend.saveBridePrepForm(client, 1, {
    lehenga_colour: 'Crimson Red',
    blouse_note: 'Zardosi',
    jewellery: 'Kundan',
    lens_needed: 'Hazel Soft Lens',
    extension_needed: 'Yes — 24 inch Volume',
  });
  assert.equal(prep.prepForm.lens_needed, 'Hazel Soft Lens');
  assert.equal(prep.prepForm.extension_needed, 'Yes — 24 inch Volume');

  // 10. CRM overview & campaign toggle
  await prismaBackend.toggleCampaign(client, 1, true);
  const overview = await prismaBackend.getAdminOverview(client);
  assert.equal(overview.stats.todayBookings, 1);
  assert.equal(overview.stats.advanceCollected, 10000);
  assert.equal(overview.stats.totalRevenueProjected, 29999);

  console.log('ALL_PRISMA_SERVICE_TESTS_PASSED');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
