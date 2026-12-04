const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { getDatabaseDriver, assertDatabaseAdapterReady } = require('../db/adapter');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

async function request(baseUrl, method, path, { body = null, headers = {} } = {}) {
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

async function runContractTests() {
  // 1. Adapter safety checks
  const prevDriver = process.env.DB_DRIVER;
  const prevUrl = process.env.DATABASE_URL;
  try {
    delete process.env.DB_DRIVER;
    assert.equal(getDatabaseDriver(), 'sqlite');

    process.env.DB_DRIVER = 'prisma';
    process.env.DATABASE_URL = '';
    assert.throws(
      () => assertDatabaseAdapterReady(),
      /Refusing to start Prisma runtime without a verified database connection/
    );
  } finally {
    if (prevDriver === undefined) delete process.env.DB_DRIVER;
    else process.env.DB_DRIVER = prevDriver;
    if (prevUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = prevUrl;
  }

  // 2. Real Express app HTTP contract tests (default SQLite runtime, non-mutating)
  const { app, dbAdapter } = require('../index');
  assert.equal(dbAdapter.driver, 'sqlite');

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const sqlitePath = 'd:/salon/server/fusion_salon.sqlite';
  const beforeHash = sha256(sqlitePath);

  try {
    // Public endpoints across all 8 frontend routes
    const health = await request(baseUrl, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.ok, true);
    assert.equal(health.body.driver, 'sqlite');

    const artists = await request(baseUrl, 'GET', '/api/artists');
    assert.equal(artists.status, 200);
    assert.ok(Array.isArray(artists.body.artists) && artists.body.artists.length >= 1);
    assert.equal('phone' in artists.body.artists[0], false);

    const cal = await request(baseUrl, 'GET', '/api/calendar');
    assert.equal(cal.status, 200);
    assert.equal(cal.body.dates.length, 28);
    assert.equal('bride_name' in cal.body.dates[0], false);

    const journeyPublic = await request(baseUrl, 'GET', '/api/journey');
    assert.equal(journeyPublic.status, 200);
    assert.equal(journeyPublic.body.steps.length, 6);
    assert.equal(journeyPublic.body.latestBooking, null);
    assert.equal(journeyPublic.body.prepForm, null);

    const reviews = await request(baseUrl, 'GET', '/api/reviews');
    assert.equal(reviews.status, 200);
    assert.ok(Array.isArray(reviews.body.reviews));

    const campaigns = await request(baseUrl, 'GET', '/api/campaigns');
    assert.equal(campaigns.status, 200);
    assert.ok(Array.isArray(campaigns.body.campaigns));

    // Auth & RBAC enforcement
    const adminUnauth = await request(baseUrl, 'GET', '/api/admin/overview');
    assert.equal(adminUnauth.status, 401);

    const leaveUnauth = await request(baseUrl, 'PATCH', '/api/artists/1/leave', {
      body: { date_str: '2026-02-20' },
    });
    assert.equal(leaveUnauth.status, 401);

    const prepUnauth = await request(baseUrl, 'POST', '/api/prep-form', {
      body: { lehenga_colour: 'Red', jewellery: 'Kundan' },
    });
    assert.equal(prepUnauth.status, 403);

    const reschUnauth = await request(baseUrl, 'POST', '/api/bookings/1/reschedule', {
      body: { new_date: '2026-02-20' },
    });
    assert.equal(reschUnauth.status, 403);

    const upsellUnauth = await request(baseUrl, 'POST', '/api/bookings/1/upsell', {
      body: { item_name: 'Pre-Bridal Hydra Facial' },
    });
    assert.equal(upsellUnauth.status, 403);

    const payVerifyUnauth = await request(baseUrl, 'POST', '/api/payments/verify', {
      body: { booking_id: 1, orderId: 'order_test_12345', paymentId: 'pay_test_12345', signature: 'a'.repeat(64) },
    });
    assert.equal(payVerifyUnauth.status, 403);

    // Validation enforcement (non-mutating 400s)
    const badBooking = await request(baseUrl, 'POST', '/api/bookings', {
      body: { customer_name: 'A', phone: '12' },
    });
    assert.equal(badBooking.status, 400);

    const badLead = await request(baseUrl, 'POST', '/api/leads', {
      body: { name: 'A' },
    });
    assert.equal(badLead.status, 400);

    const badReview = await request(baseUrl, 'POST', '/api/reviews', {
      body: { bride_name: 'A' },
    });
    assert.equal(badReview.status, 400);

    const badLogin = await request(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: '0000' },
    });
    assert.equal(badLogin.status, 401);

    const devPin = process.env.ADMIN_PIN || '2026';
    const goodLogin = await request(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: devPin },
    });
    assert.equal(goodLogin.status, 200);
    const setCookie = goodLogin.headers.get('set-cookie') || '';
    const cookiePair = setCookie.split(';')[0];
    assert.ok(cookiePair.startsWith('fusion_admin_session='));

    const sessionRes = await request(baseUrl, 'GET', '/api/admin/session', {
      headers: { Cookie: cookiePair },
    });
    assert.equal(sessionRes.status, 200);
    assert.equal(sessionRes.body.authenticated, true);

    const overviewRes = await request(baseUrl, 'GET', '/api/admin/overview', {
      headers: { Cookie: cookiePair },
    });
    assert.equal(overviewRes.status, 200);
    assert.ok(overviewRes.body.stats && Array.isArray(overviewRes.body.bookings));

    const logoutRes = await request(baseUrl, 'POST', '/api/admin/logout', {
      headers: { Cookie: cookiePair },
    });
    assert.equal(logoutRes.status, 200);

    // Ensure SQLite DB was not mutated by contract tests
    const afterHash = sha256(sqlitePath);
    assert.equal(afterHash, beforeHash);

    console.log('ALL_API_CONTRACT_TESTS_PASSED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runContractTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
