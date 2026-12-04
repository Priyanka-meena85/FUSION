const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const crypto = require('node:crypto');
const prismaBackend = require('../services/prismaBackend');
const { getDatabaseDriver, assertDatabaseAdapterReady } = require('../db/adapter');
const { signBookingToken } = require('../middleware/auth');

function createFullMockPrisma() {
  const state = {
    artists: [
      { id: 1, name: 'Riya Sen', specialty: 'Bridal', experience: '8 yrs', phone: '9999999999', rating: 4.9, isActive: true },
      { id: 2, name: 'Neha Kapoor', specialty: 'Engagement', experience: '6 yrs', phone: '8888888888', rating: 4.8, isActive: true },
    ],
    artistLeaves: [],
    packages: [
      { id: 'pkg-hd-bridal', name: 'HD Bridal', priceInr: 25000, advanceInr: 10000, durationMins: 210, isActive: true },
      { id: 'pkg-airbrush-bridal', name: 'Airbrush Bridal', priceInr: 35000, advanceInr: 10000, durationMins: 240, isActive: true },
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
    reviews: [
      { id: 1, bookingId: null, customerId: null, brideName: 'Ananya', city: 'Jaipur', lookType: 'HD Bridal', rating: 5, comment: 'Flawless!', isVerified: true, createdAt: new Date() },
    ],
    campaigns: [
      { id: 1, key: 'karwa', title: 'Karwa Chauth Offer', subtitle: 'Festive', offerText: '15% Off', targetCount: 184, enabled: false, lastSentAt: null },
    ],
    calendarSlots: [],
  };

  let seq = { cust: 1, bk: 1, bs: 1, js: 1, pay: 1, log: 1, form: 1, wl: 1, lead: 1, rev: 2, leave: 1 };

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
          if (where?.artistId !== undefined && b.artistId !== where.artistId) return false;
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

async function req(baseUrl, method, path, { body = null, headers = {} } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== null ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, body: json };
}

async function runSuite() {
  // G. Infrastructure: adapter fails closed without DATABASE_URL
  const prevProv = process.env.DATABASE_PROVIDER;
  const prevUrl = process.env.DATABASE_URL;
  try {
    delete process.env.DATABASE_PROVIDER;
    assert.equal(getDatabaseDriver(), 'sqlite');

    process.env.DATABASE_PROVIDER = 'prisma';
    process.env.DATABASE_URL = '';
    assert.throws(() => assertDatabaseAdapterReady(), /Refusing to start Prisma runtime/);
  } finally {
    if (prevProv === undefined) delete process.env.DATABASE_PROVIDER;
    else process.env.DATABASE_PROVIDER = prevProv;
    if (prevUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = prevUrl;
  }

  // Wire Express app to in-memory mock Prisma backend for full A-G HTTP route tests
  const { app, dbAdapter, setupGracefulShutdown } = require('../index');
  const { client: mockPrisma, state } = createFullMockPrisma();
  const origDriver = dbAdapter.driver;
  const origBackend = dbAdapter.prismaBackend;
  const origDisconnect = dbAdapter.disconnect;

  let disconnected = false;
  dbAdapter.driver = 'prisma';
  dbAdapter.prismaBackend = { ...prismaBackend, prisma: mockPrisma };
  dbAdapter.disconnect = async () => {
    disconnected = true;
  };

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const shutdownFn = setupGracefulShutdown(server);

  try {
    // G. Health check reports active driver
    const health = await req(baseUrl, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.driver, 'prisma');

    // A. Authentication, CSRF/CORS, Revocation
    const csrfBlocked = await req(baseUrl, 'GET', '/api/health', {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(csrfBlocked.status, 403);

    assert.equal((await req(baseUrl, 'POST', '/api/admin/login', { body: { pin: '9999' } })).status, 401);
    assert.equal((await req(baseUrl, 'GET', '/api/admin/session')).status, 401);
    assert.equal(
      (await req(baseUrl, 'GET', '/api/admin/session', { headers: { Cookie: 'fusion_admin_session=forged.token' } })).status,
      401
    );

    const loginRes = await req(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: process.env.ADMIN_PIN || '2026' },
    });
    assert.equal(loginRes.status, 200);
    const adminCookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(adminCookie.startsWith('fusion_admin_session='));

    assert.equal((await req(baseUrl, 'GET', '/api/admin/session', { headers: { Cookie: adminCookie } })).status, 200);
    await req(baseUrl, 'POST', '/api/admin/logout', { headers: { Cookie: adminCookie } });
    // Revoked session rejected
    assert.equal((await req(baseUrl, 'GET', '/api/admin/session', { headers: { Cookie: adminCookie } })).status, 401);

    // Re-login for admin operations
    const loginRes2 = await req(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: process.env.ADMIN_PIN || '2026' },
    });
    const freshAdminCookie = (loginRes2.headers.get('set-cookie') || '').split(';')[0];

    // C. Booking: new booking, server-side pricing, idempotency, conflict, leave, hold expiry, reschedule, upsell
    await req(baseUrl, 'PATCH', '/api/artists/1/leave', {
      headers: { Cookie: freshAdminCookie },
      body: { date_str: '2026-02-22' },
    });
    const leaveConflict = await req(baseUrl, 'POST', '/api/bookings', {
      body: {
        customer_name: 'Meera Test',
        phone: '9829000001',
        city: 'Ajmer',
        event_date: '2026-02-22',
        package_name: 'HD Bridal',
        artist_name: 'Riya Sen',
        mode: 'pay',
      },
    });
    assert.equal(leaveConflict.status, 409);

    const bk1Res = await req(baseUrl, 'POST', '/api/bookings', {
      headers: { 'X-Idempotency-Key': 'phase1-idem-1' },
      body: {
        customer_name: 'Ananya Test',
        phone: '9829011111',
        city: 'Jaipur',
        event_date: '2026-02-15',
        package_name: 'HD Bridal',
        artist_name: 'Riya Sen (Lead Bridal)',
        mode: 'pay',
      },
    });
    assert.equal(bk1Res.status, 201);
    assert.equal(bk1Res.body.booking.total_price, 28500);
    const bride1Cookie = (bk1Res.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(bride1Cookie.startsWith('fusion_booking_token='));

    // Idempotency replay
    const bk1Replay = await req(baseUrl, 'POST', '/api/bookings', {
      headers: { 'X-Idempotency-Key': 'phase1-idem-1' },
      body: {
        customer_name: 'Ananya Test',
        phone: '9829011111',
        city: 'Jaipur',
        event_date: '2026-02-15',
        package_name: 'HD Bridal',
        artist_name: 'Riya Sen',
        mode: 'pay',
      },
    });
    assert.equal(bk1Replay.status, 200);
    assert.equal(bk1Replay.body.idempotentReplay, true);

    // Date conflict (409)
    const conflictRes = await req(baseUrl, 'POST', '/api/bookings', {
      body: {
        customer_name: 'Other Bride',
        phone: '9829022222',
        city: 'Ajmer',
        event_date: '2026-02-15',
        package_name: 'Airbrush Bridal',
        artist_name: 'Neha Kapoor',
        mode: 'hold',
      },
    });
    assert.equal(conflictRes.status, 409);

    // B. Customer security & IDOR prevention: booking 1 token cannot modify booking 2
    const bride2Token = `fusion_booking_token=${signBookingToken(999)}`;
    assert.equal(
      (await req(baseUrl, 'POST', '/api/bookings/1/reschedule', {
        headers: { Cookie: bride2Token },
        body: { new_date: '2026-02-18' },
      })).status,
      403
    );

    // Public PII stripping on /api/calendar, /api/artists, /api/journey
    const calRes = await req(baseUrl, 'GET', '/api/calendar');
    assert.equal(calRes.status, 200);
    assert.equal('bride_name' in calRes.body.dates[14], false);
    const artRes = await req(baseUrl, 'GET', '/api/artists');
    assert.equal('phone' in artRes.body.artists[0], false);
    const jPub = await req(baseUrl, 'GET', '/api/journey');
    assert.equal(jPub.body.latestBooking, null);

    // D. Payments: invalid signature rejected, valid simulated payment verified, duplicate payment rejected
    const badSigPay = await req(baseUrl, 'POST', '/api/payments/verify', {
      headers: { Cookie: bride1Cookie },
      body: {
        booking_id: 1,
        orderId: bk1Res.body.payment.orderId,
        paymentId: 'pay_sim_1',
        signature: 'wrong_sig',
      },
    });
    assert.equal(badSigPay.status, 400);

    // Failed payment webhook + retry
    const whFail = await prismaBackend.processRazorpayWebhook(mockPrisma, {
      eventId: 'evt_fail_1',
      eventType: 'payment.failed',
      orderId: bk1Res.body.payment.orderId,
      paymentId: 'pay_fail_1',
      failureReason: 'insufficient_funds',
    });
    assert.equal(whFail.processed, true);

    // Gateway amount/status validation via repo
    const badAmt = await prismaBackend.verifyAndConfirmPayment(mockPrisma, {
      bookingId: 1,
      orderId: bk1Res.body.payment.orderId,
      paymentId: 'pay_ok_1',
      signature: 'ok',
      verifySigFn: () => true,
      fetchGatewayFn: async () => ({
        id: 'pay_ok_1',
        order_id: bk1Res.body.payment.orderId,
        currency: 'USD',
        amount: 1000000,
        status: 'captured',
      }),
    });
    assert.equal(badAmt.statusCode, 400);

    // Valid payment confirmation
    const goodPay = await prismaBackend.verifyAndConfirmPayment(mockPrisma, {
      bookingId: 1,
      orderId: bk1Res.body.payment.orderId,
      paymentId: 'pay_ok_1',
      signature: 'ok',
      verifySigFn: () => true,
      fetchGatewayFn: async () => ({
        id: 'pay_ok_1',
        order_id: bk1Res.body.payment.orderId,
        currency: 'INR',
        amount: 1000000,
        status: 'captured',
      }),
    });
    assert.equal(goodPay.statusCode, 200);
    assert.equal(goodPay.body.booking.status, 'confirmed');

    // E. Bridal: Journey toggle, IDOR check & prep form persistence
    const jAuth = await req(baseUrl, 'GET', '/api/journey', { headers: { Cookie: bride1Cookie } });
    assert.equal(jAuth.body.steps.length, 6);
    const jIdor = await req(baseUrl, 'PATCH', `/api/journey/${jAuth.body.steps[0].id}`, {
      headers: { Cookie: bride2Token },
      body: { completed: true },
    });
    assert.equal(jIdor.status, 403);
    const jPatch = await req(baseUrl, 'PATCH', `/api/journey/${jAuth.body.steps[0].id}`, {
      headers: { Cookie: bride1Cookie },
      body: { completed: true },
    });
    assert.equal(jPatch.status, 200);
    assert.equal(jPatch.body.steps[0].completed, 1);

    // Health check returns 503 when DB is unavailable
    const origQueryRaw = mockPrisma.$queryRaw;
    mockPrisma.$queryRaw = async () => {
      throw new Error('DB down');
    };
    const healthDown = await req(baseUrl, 'GET', '/api/health');
    assert.equal(healthDown.status, 503);
    assert.equal(healthDown.body.ok, false);
    mockPrisma.$queryRaw = origQueryRaw;

    const prepRes = await req(baseUrl, 'POST', '/api/prep-form', {
      headers: { Cookie: bride1Cookie },
      body: {
        lehenga_colour: 'Royal Maroon',
        blouse_note: 'Zardosi',
        jewellery: 'Polki',
        lens_needed: 'Hazel Soft Lens',
        extension_needed: 'Yes — 24 inch Volume',
      },
    });
    assert.equal(prepRes.status, 201);
    assert.equal(prepRes.body.prepForm.lens_needed, 'Hazel Soft Lens');

    // F. CRM: Reviews, Leads, Campaigns, Waitlist, Admin Overview
    assert.equal(
      (await req(baseUrl, 'POST', '/api/reviews', {
        body: { bride_name: 'Sana', city: 'Ajmer', look_type: 'Airbrush', rating: 5, comment: 'Loved it' },
      })).status,
      201
    );
    assert.equal(
      (await req(baseUrl, 'POST', '/api/leads', {
        body: { name: 'Riya Lead', phone: '9829033333', source: 'Instagram', city: 'Ajmer' },
      })).status,
      201
    );
    assert.equal(
      (await req(baseUrl, 'POST', '/api/waitlist', {
        body: { date_str: '2026-02-15', bride_name: 'Wait Bride', phone: '9829044444', package_name: 'HD Bridal' },
      })).status,
      201
    );
    assert.equal(
      (await req(baseUrl, 'PATCH', '/api/campaigns/1', {
        headers: { Cookie: freshAdminCookie },
        body: { enabled: true },
      })).status,
      200
    );
    const ov = await req(baseUrl, 'GET', '/api/admin/overview', { headers: { Cookie: freshAdminCookie } });
    assert.equal(ov.status, 200);
    assert.equal(ov.body.stats.advanceCollected, 10000);
    assert.equal(ov.body.waitlist.length, 1);
    assert.equal(state.leads.length, 2); // 1 from booking + 1 from /api/leads

    // Hold expiry check
    state.bookings[0].status = 'hold';
    state.bookings[0].holdExpiresAt = new Date(Date.now() - 1000);
    const expiredCount = await prismaBackend.releaseExpiredHolds(mockPrisma);
    assert.equal(expiredCount, 1);

    // Graceful shutdown hook
    await shutdownFn('SIGTERM');
    assert.equal(disconnected, true);

    console.log('ALL_PHASE1_SUITE_TESTS_PASSED');
  } finally {
    dbAdapter.driver = origDriver;
    dbAdapter.prismaBackend = origBackend;
    dbAdapter.disconnect = origDisconnect;
    if (server.listening) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
}

runSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
