require('dotenv').config();
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { matchArtistRecord } = require('../db/artistMatch');
const {
  PACKAGE_CATALOG,
  SERVICE_CATALOG,
  UPSELL_CATALOG,
  TOKEN_ADVANCE_INR,
} = require('../validation/schemas');

const SQLITE_PATH = path.join(__dirname, '..', 'fusion_salon.sqlite');

const PACKAGE_META = {
  'HD Bridal': { id: 'pkg-hd-bridal', durationMins: 210, tag: 'Most Popular' },
  'Airbrush Bridal': { id: 'pkg-airbrush-bridal', durationMins: 240, tag: 'Luxury' },
  Engagement: { id: 'pkg-engagement', durationMins: 150, tag: 'Signature' },
  'Party Makeup': { id: 'pkg-party-makeup', durationMins: 90, tag: 'Event' },
  'Groom Package': { id: 'pkg-groom-package', durationMins: 120, tag: 'Groom' },
  'Groom + Party': { id: 'pkg-groom-party', price: 12000, advance: 2000, durationMins: 150, tag: 'Legacy' },
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizePhone(rawPhone, sourceTable, sourceId) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) {
    return { normalizedPhone: `+91${digits}`, phoneVerified: true };
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return { normalizedPhone: `+${digits}`, phoneVerified: true };
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return { normalizedPhone: `+${digits}`, phoneVerified: true };
  }
  return {
    normalizedPhone: `missing:${sourceTable}:${sourceId}`,
    phoneVerified: false,
  };
}

function normalizeName(rawName) {
  return String(rawName || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function mapLegacyBookingStatus(rawStatus) {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (s === 'locked' || s === 'token_locked' || s === 'confirmed') {
    return { status: 'confirmed', legacyStatus: s === 'confirmed' ? null : s };
  }
  if (s === 'hold') return { status: 'hold', legacyStatus: null };
  if (s === 'expired') return { status: 'expired', legacyStatus: null };
  if (s === 'cancelled') return { status: 'cancelled', legacyStatus: null };
  if (s === 'completed') return { status: 'completed', legacyStatus: null };
  return { status: 'pending_payment', legacyStatus: s || null };
}

function mapPaymentStatus(rawStatus) {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (s === 'verified' || s === 'captured') return 'verified';
  if (s === 'failed') return 'failed';
  if (s === 'refunded') return 'refunded';
  return 'created';
}

function parseSqliteDateTime(raw) {
  if (!raw) return null;
  if (typeof raw === 'number') return new Date(raw);
  const str = String(raw).trim();
  if (!str) return null;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
    return new Date(str.replace(' ', 'T') + 'Z');
  }
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
}

function buildWindowIst(eventDateStr, durationMins, slotTimeStr = '11:00:00') {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(String(eventDateStr || ''))
    ? eventDateStr
    : '2026-02-01';
  const startsAt = new Date(`${safeDate}T${slotTimeStr}+05:30`);
  const endsAt = new Date(startsAt.getTime() + Math.max(30, durationMins || 120) * 60 * 1000);
  return {
    eventDate: new Date(`${safeDate}T00:00:00.000Z`),
    startsAt,
    endsAt,
  };
}

function buildCatalogSeed() {
  const packages = [];
  for (const [name, info] of Object.entries(PACKAGE_CATALOG)) {
    const meta = PACKAGE_META[name] || { id: `pkg-${slugify(name)}`, durationMins: 120, tag: null };
    packages.push({
      id: meta.id,
      name,
      priceInr: info.price,
      advanceInr: info.advance,
      durationMins: meta.durationMins,
      tag: meta.tag,
      isActive: true,
    });
  }
  // Legacy SQLite package alias
  packages.push({
    id: PACKAGE_META['Groom + Party'].id,
    name: 'Groom + Party',
    priceInr: PACKAGE_META['Groom + Party'].price,
    advanceInr: PACKAGE_META['Groom + Party'].advance,
    durationMins: PACKAGE_META['Groom + Party'].durationMins,
    tag: PACKAGE_META['Groom + Party'].tag,
    isActive: true,
  });

  const services = [];
  for (const [id, info] of Object.entries(SERVICE_CATALOG)) {
    services.push({
      id,
      category: 'salon',
      name: info.name,
      priceInr: info.price,
      durationMins: 45,
      isActive: true,
    });
  }
  for (const [name, price] of Object.entries(UPSELL_CATALOG)) {
    services.push({
      id: `upsell-${slugify(name)}`,
      category: 'upsell',
      name,
      priceInr: price,
      durationMins: 30,
      isActive: true,
    });
  }

  return { packages, services };
}

function buildMigrationPlan(sqliteDb) {
  const { packages, services } = buildCatalogSeed();
  const packageByName = new Map(packages.map((p) => [p.name.toLowerCase(), p]));
  const serviceByName = new Map(services.map((s) => [s.name.toLowerCase(), s]));

  const sqliteArtists = sqliteDb.prepare('SELECT * FROM artists ORDER BY id').all();
  const sqliteBookings = sqliteDb.prepare('SELECT * FROM bookings ORDER BY id').all();
  const sqlitePayments = sqliteDb.prepare('SELECT * FROM payments ORDER BY id').all();
  const sqliteWebhooks = sqliteDb.prepare('SELECT * FROM webhook_events ORDER BY processed_at').all();
  const sqliteAuditLogs = sqliteDb.prepare('SELECT * FROM payment_audit_logs ORDER BY id').all();
  const sqliteJourney = sqliteDb.prepare('SELECT * FROM journey_steps ORDER BY sort_order, id').all();
  const sqlitePrepForms = sqliteDb.prepare('SELECT * FROM bride_prep_forms ORDER BY id').all();
  const sqliteWaitlist = sqliteDb.prepare('SELECT * FROM waitlist ORDER BY id').all();
  const sqliteLeads = sqliteDb.prepare('SELECT * FROM leads ORDER BY id').all();
  const sqliteReviews = sqliteDb.prepare('SELECT * FROM reviews ORDER BY id').all();
  const sqliteCampaigns = sqliteDb.prepare('SELECT * FROM campaigns ORDER BY id').all();
  const sqliteCalendar = sqliteDb.prepare('SELECT * FROM calendar_dates ORDER BY date_str').all();

  // 1. Artists + ArtistLeaves (comma-separated leave_dates)
  const artists = sqliteArtists.map((a) => ({
    id: a.id,
    name: a.name,
    specialty: a.specialty,
    experience: a.experience,
    phone: a.phone || null,
    rating: Number(a.rating || 5.0),
    isActive: true,
  }));

  const artistLeaves = [];
  for (const a of sqliteArtists) {
    const rawLeaves = String(a.leave_dates || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));
    for (const dateStr of rawLeaves) {
      artistLeaves.push({
        artistId: a.id,
        leaveDate: new Date(`${dateStr}T00:00:00.000Z`),
        reason: 'Migrated from SQLite artists.leave_dates',
      });
    }
  }

  // 2. Customers (deduplicated across bookings, leads, waitlist)
  const customerMap = new Map();
  const customers = [];
  let nextCustomerId = 1;

  function ensureCustomer(fullName, rawPhone, city, sourceTable, sourceId) {
    const cleanName = String(fullName || '').trim() || `Unknown (${sourceTable} #${sourceId})`;
    const normName = normalizeName(cleanName);
    const { normalizedPhone, phoneVerified } = normalizePhone(rawPhone, sourceTable, sourceId);
    const key = `${normalizedPhone}::${normName}`;
    if (customerMap.has(key)) {
      const existing = customerMap.get(key);
      if (!existing.city && city) existing.city = city;
      return existing;
    }
    const cust = {
      id: nextCustomerId++,
      fullName: cleanName,
      normalizedPhone,
      normalizedName: normName,
      phoneVerified,
      city: city || null,
      whatsappOptIn: true,
    };
    customerMap.set(key, cust);
    customers.push(cust);
    return cust;
  }

  for (const b of sqliteBookings) {
    ensureCustomer(b.customer_name, b.phone, b.city, 'bookings', b.id);
  }
  for (const l of sqliteLeads) {
    ensureCustomer(l.name, l.phone, l.city, 'leads', l.id);
  }
  for (const w of sqliteWaitlist) {
    ensureCustomer(w.bride_name, w.phone, null, 'waitlist', w.id);
  }

  // 3. Bookings + BookingServices + Artist Match audit
  const artistWarnings = [];
  const bookings = [];
  const bookingServices = [];

  for (const b of sqliteBookings) {
    const cust = ensureCustomer(b.customer_name, b.phone, b.city, 'bookings', b.id);
    const artistMatch = matchArtistRecord(b.artist_name, sqliteArtists);
    if (artistMatch.status === 'unmatched' || artistMatch.status === 'ambiguous') {
      artistWarnings.push({
        bookingId: b.id,
        status: artistMatch.status,
        originalName: artistMatch.originalName,
        candidates: artistMatch.candidates,
      });
    }

    const pkg = packageByName.get(String(b.package_name || '').trim().toLowerCase()) || null;
    const isToken = Number(b.advance_amount) === TOKEN_ADVANCE_INR || /daily salon/i.test(String(b.package_name || ''));
    const isGroom = /groom/i.test(String(b.package_name || ''));
    const bookingType = isToken ? 'daily_token' : isGroom ? 'groom' : 'bridal';

    const { status, legacyStatus } = mapLegacyBookingStatus(b.status);
    const durationMins = pkg ? pkg.durationMins : isToken ? 60 : 180;
    const { eventDate, startsAt, endsAt } = buildWindowIst(b.event_date, durationMins);

    bookings.push({
      id: b.id,
      customerId: cust.id,
      artistId: artistMatch.artistId,
      packageId: pkg ? pkg.id : null,
      bookingType,
      eventDate,
      startsAt,
      endsAt,
      venueCity: b.city || 'Udaipur',
      travelChargeInr: Number(b.travel_charge || 0),
      totalPriceInr: Number(b.total_price || 0),
      advanceAmountInr: Number(b.advance_amount || 0),
      status,
      legacyStatus,
      legacyArtistName: b.artist_name || null,
      rescheduleCount: Number(b.reschedule_count || 0),
      holdExpiresAt: parseSqliteDateTime(b.hold_expires_at),
      receiptCode: b.receipt_code,
      idempotencyKey: b.idempotency_key || null,
      createdAt: parseSqliteDateTime(b.created_at) || new Date(),
    });

    if (pkg) {
      bookingServices.push({
        bookingId: b.id,
        serviceId: null,
        itemName: pkg.name,
        priceInr: pkg.priceInr,
        durationMins: pkg.durationMins,
        isUpsell: false,
      });
    }

    const upsellItems = String(b.upsells || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const item of upsellItems) {
      const svc = serviceByName.get(item.toLowerCase()) || null;
      bookingServices.push({
        bookingId: b.id,
        serviceId: svc ? svc.id : null,
        itemName: svc ? svc.name : item,
        priceInr: svc ? svc.priceInr : 0,
        durationMins: svc ? svc.durationMins : 30,
        isUpsell: true,
      });
    }
  }

  // 4. Payments, WebhookEvents, PaymentAuditLogs
  const payments = sqlitePayments.map((p) => ({
    id: p.id,
    bookingId: p.booking_id,
    provider: p.provider || 'razorpay',
    orderId: p.order_id,
    paymentId: p.payment_id || null,
    amountInr: Number(p.amount_inr || 0),
    currency: p.currency || 'INR',
    status: mapPaymentStatus(p.status),
    failureReason: p.failure_reason || null,
    verifiedAt: parseSqliteDateTime(p.verified_at),
    createdAt: parseSqliteDateTime(p.created_at) || new Date(),
  }));

  const paymentByOrderId = new Map(payments.map((p) => [p.orderId, p.id]));
  const webhookEvents = sqliteWebhooks.map((w) => ({
    eventId: w.event_id,
    provider: 'razorpay',
    eventType: w.event_type,
    orderId: w.order_id || null,
    paymentId: w.payment_id || null,
    paymentRecordId: w.order_id ? paymentByOrderId.get(w.order_id) || null : null,
    processedAt: parseSqliteDateTime(w.processed_at) || new Date(),
  }));

  const paymentAuditLogs = sqliteAuditLogs.map((a) => ({
    id: a.id,
    bookingId: a.booking_id || null,
    orderId: a.order_id || null,
    paymentId: a.payment_id || null,
    eventType: a.event_type,
    status: a.status,
    message: a.message || null,
    createdAt: parseSqliteDateTime(a.created_at) || new Date(),
  }));

  // 5. Clone global journey_steps template onto active bookings
  // Preserve completed flags for booking_id = 1 (existing primary bride journey)
  const bookingJourneySteps = [];
  for (const b of bookings) {
    if (b.status === 'confirmed' || b.status === 'hold') {
      for (const step of sqliteJourney) {
        bookingJourneySteps.push({
          bookingId: b.id,
          dayLabel: step.day_label,
          title: step.title,
          subtitle: step.subtitle || null,
          detail: step.detail || null,
          completed: b.id === 1 ? Boolean(step.completed) : false,
          sortOrder: Number(step.sort_order || 0),
        });
      }
    }
  }

  // 6. BridePrepForms (preserving descriptive strings verbatim)
  const bookingIdSet = new Set(bookings.map((b) => b.id));
  const bridePrepForms = sqlitePrepForms
    .filter((f) => bookingIdSet.has(f.booking_id))
    .map((f) => ({
      id: f.id,
      bookingId: f.booking_id,
      lehengaColour: f.lehenga_colour || null,
      blouseNote: f.blouse_note || null,
      jewellery: f.jewellery || null,
      lensNeeded: f.lens_needed ?? null,
      extensionNeeded: f.extension_needed ?? null,
      updatedAt: parseSqliteDateTime(f.updated_at) || new Date(),
    }));

  // 7. Waitlist
  const waitlist = sqliteWaitlist.map((w) => {
    const cust = ensureCustomer(w.bride_name, w.phone, null, 'waitlist', w.id);
    const pkg = packageByName.get(String(w.package_name || '').trim().toLowerCase()) || null;
    const createdAt = parseSqliteDateTime(w.created_at) || new Date();
    return {
      id: w.id,
      targetDate: new Date(`${w.date_str}T00:00:00.000Z`),
      customerId: cust.id,
      packageId: pkg ? pkg.id : null,
      notifiedAt: Number(w.notified) === 1 ? createdAt : null,
      createdAt,
    };
  });

  // 8. Leads
  const leads = sqliteLeads.map((l) => {
    const cust = ensureCustomer(l.name, l.phone, l.city, 'leads', l.id);
    const matchedBooking = bookings.find(
      (b) =>
        b.customerId === cust.id &&
        l.event_date &&
        b.eventDate.toISOString().slice(0, 10) === l.event_date
    );
    return {
      id: l.id,
      customerId: cust.id,
      convertedBookingId: matchedBooking ? matchedBooking.id : null,
      name: l.name,
      phone: l.phone,
      source: l.source,
      city: l.city || null,
      eventDate: l.event_date || null,
      makeupType: l.makeup_type || null,
      status: l.status || 'New',
      notes: l.notes || null,
      createdAt: parseSqliteDateTime(l.created_at) || new Date(),
    };
  });

  // 9. Reviews
  const reviews = sqliteReviews.map((r) => {
    const normBride = normalizeName(r.bride_name);
    const custMatches = customers.filter((c) => c.normalizedName === normBride);
    const customerId = custMatches.length === 1 ? custMatches[0].id : null;
    const bookingMatches = customerId
      ? bookings.filter((b) => b.customerId === customerId)
      : [];
    const bookingId = bookingMatches.length === 1 ? bookingMatches[0].id : null;
    return {
      id: r.id,
      bookingId,
      customerId,
      brideName: r.bride_name,
      city: r.city || null,
      lookType: r.look_type || null,
      rating: Number(r.rating || 5),
      comment: r.comment,
      isVerified: Boolean(bookingId),
      createdAt: parseSqliteDateTime(r.created_at) || new Date(),
    };
  });

  // 10. Campaigns
  const campaigns = sqliteCampaigns.map((c) => ({
    id: c.id,
    key: c.key,
    title: c.title,
    subtitle: c.subtitle || null,
    offerText: c.offer_text,
    targetCount: Number(c.target_count || 0),
    enabled: Boolean(c.enabled),
    lastSentAt: parseSqliteDateTime(c.last_sent_at),
  }));

  // 11. CalendarDates -> CalendarSlots (non-booking salon-wide blocks only)
  const calendarSlots = sqliteCalendar
    .filter((d) => d.status === 'blocked')
    .map((d) => {
      const { startsAt, endsAt } = buildWindowIst(d.date_str, 12 * 60, '09:00:00');
      return {
        artistId: null,
        slotDate: new Date(`${d.date_str}T00:00:00.000Z`),
        startsAt,
        endsAt,
        slotStatus: 'blocked',
        reason: 'Migrated from SQLite calendar_dates',
      };
    });

  return {
    sourceCounts: {
      calendar_dates: sqliteCalendar.length,
      bookings: sqliteBookings.length,
      payments: sqlitePayments.length,
      webhook_events: sqliteWebhooks.length,
      payment_audit_logs: sqliteAuditLogs.length,
      artists: sqliteArtists.length,
      waitlist: sqliteWaitlist.length,
      leads: sqliteLeads.length,
      journey_steps: sqliteJourney.length,
      bride_prep_forms: sqlitePrepForms.length,
      reviews: sqliteReviews.length,
      campaigns: sqliteCampaigns.length,
    },
    plan: {
      packages,
      services,
      artists,
      artistLeaves,
      customers,
      bookings,
      bookingServices,
      payments,
      webhookEvents,
      paymentAuditLogs,
      bookingJourneySteps,
      bridePrepForms,
      waitlist,
      leads,
      reviews,
      campaigns,
      calendarSlots,
    },
    artistWarnings,
  };
}

async function reconcileCountsAndTotals(tx, migrationData) {
  const { plan } = migrationData;
  const errors = [];

  const [
    pgArtists,
    pgLeaves,
    pgCustomers,
    pgBookings,
    pgPayments,
    pgWebhooks,
    pgAuditLogs,
    pgJourneySteps,
    pgPrepForms,
    pgWaitlist,
    pgLeads,
    pgReviews,
    pgCampaigns,
  ] = await Promise.all([
    tx.artist.count(),
    tx.artistLeave.count(),
    tx.customer.count(),
    tx.booking.findMany({ select: { id: true, status: true, totalPriceInr: true, advanceAmountInr: true, artistId: true } }),
    tx.payment.findMany({ select: { id: true, bookingId: true, status: true, amountInr: true } }),
    tx.webhookEvent.count(),
    tx.paymentAuditLog.count(),
    tx.bookingJourneyStep.count(),
    tx.bridePrepForm.count(),
    tx.waitlist.count(),
    tx.lead.count(),
    tx.review.count(),
    tx.campaign.count(),
  ]);

  if (pgArtists < plan.artists.length) errors.push(`artists count ${pgArtists} < ${plan.artists.length}`);
  if (pgLeaves < plan.artistLeaves.length) errors.push(`artist_leaves count ${pgLeaves} < ${plan.artistLeaves.length}`);
  if (pgCustomers < plan.customers.length) errors.push(`customers count ${pgCustomers} < ${plan.customers.length}`);
  if (pgBookings.length !== plan.bookings.length) errors.push(`bookings count ${pgBookings.length} !== ${plan.bookings.length}`);
  if (pgPayments.length !== plan.payments.length) errors.push(`payments count ${pgPayments.length} !== ${plan.payments.length}`);
  if (pgWebhooks !== plan.webhookEvents.length) errors.push(`webhook_events count ${pgWebhooks} !== ${plan.webhookEvents.length}`);
  if (pgAuditLogs !== plan.paymentAuditLogs.length) errors.push(`payment_audit_logs count ${pgAuditLogs} !== ${plan.paymentAuditLogs.length}`);
  if (pgJourneySteps < plan.bookingJourneySteps.length) errors.push(`booking_journey_steps count ${pgJourneySteps} < ${plan.bookingJourneySteps.length}`);
  if (pgPrepForms !== plan.bridePrepForms.length) errors.push(`bride_prep_forms count ${pgPrepForms} !== ${plan.bridePrepForms.length}`);
  if (pgWaitlist !== plan.waitlist.length) errors.push(`waitlist count ${pgWaitlist} !== ${plan.waitlist.length}`);
  if (pgLeads !== plan.leads.length) errors.push(`leads count ${pgLeads} !== ${plan.leads.length}`);
  if (pgReviews !== plan.reviews.length) errors.push(`reviews count ${pgReviews} !== ${plan.reviews.length}`);
  if (pgCampaigns < plan.campaigns.length) errors.push(`campaigns count ${pgCampaigns} < ${plan.campaigns.length}`);

  const expectedTotalInr = plan.bookings.reduce((s, b) => s + b.totalPriceInr, 0);
  const actualTotalInr = pgBookings.reduce((s, b) => s + b.totalPriceInr, 0);
  if (actualTotalInr !== expectedTotalInr) {
    errors.push(`bookings totalPriceInr sum ${actualTotalInr} !== ${expectedTotalInr}`);
  }

  const expectedAdvInr = plan.bookings.reduce((s, b) => s + b.advanceAmountInr, 0);
  const actualAdvInr = pgBookings.reduce((s, b) => s + b.advanceAmountInr, 0);
  if (actualAdvInr !== expectedAdvInr) {
    errors.push(`bookings advanceAmountInr sum ${actualAdvInr} !== ${expectedAdvInr}`);
  }

  const verifiedByBooking = new Map();
  for (const p of pgPayments) {
    if (p.status === 'verified') {
      verifiedByBooking.set(p.bookingId, (verifiedByBooking.get(p.bookingId) || 0) + 1);
    }
  }
  for (const [bId, cnt] of verifiedByBooking.entries()) {
    if (cnt > 1) errors.push(`booking ${bId} has ${cnt} verified payments`);
  }

  if (errors.length > 0) {
    throw new Error(`Reconciliation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    pgArtists,
    pgLeaves,
    pgCustomers,
    pgBookingsCount: pgBookings.length,
    actualTotalInr,
    actualAdvInr,
    pgPaymentsCount: pgPayments.length,
    pgWebhooks,
    pgAuditLogs,
    pgJourneySteps,
    pgPrepForms,
    pgWaitlist,
    pgLeads,
    pgReviews,
    pgCampaigns,
  };
}

async function syncSequences(tx) {
  const tables = [
    'customers',
    'artists',
    'artist_leaves',
    'bookings',
    'booking_services',
    'payments',
    'payment_audit_logs',
    'booking_journey_steps',
    'bride_prep_forms',
    'waitlist',
    'leads',
    'reviews',
    'campaigns',
    'calendar_slots',
  ];
  for (const table of tables) {
    await tx.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1), true)`
    );
  }
}

async function executeMigration(prisma, migrationData) {
  const { plan } = migrationData;

  return prisma.$transaction(
    async (tx) => {
      for (const pkg of plan.packages) {
        await tx.package.upsert({
          where: { id: pkg.id },
          update: {
            name: pkg.name,
            priceInr: pkg.priceInr,
            advanceInr: pkg.advanceInr,
            durationMins: pkg.durationMins,
            tag: pkg.tag,
            isActive: pkg.isActive,
          },
          create: pkg,
        });
      }

      for (const svc of plan.services) {
        await tx.service.upsert({
          where: { id: svc.id },
          update: {
            category: svc.category,
            name: svc.name,
            priceInr: svc.priceInr,
            durationMins: svc.durationMins,
            isActive: svc.isActive,
          },
          create: svc,
        });
      }

      for (const artist of plan.artists) {
        await tx.artist.upsert({
          where: { id: artist.id },
          update: {
            name: artist.name,
            specialty: artist.specialty,
            experience: artist.experience,
            phone: artist.phone,
            rating: artist.rating,
          },
          create: artist,
        });
      }

      for (const leave of plan.artistLeaves) {
        await tx.artistLeave.upsert({
          where: {
            artistId_leaveDate: {
              artistId: leave.artistId,
              leaveDate: leave.leaveDate,
            },
          },
          update: { reason: leave.reason },
          create: leave,
        });
      }

      for (const cust of plan.customers) {
        await tx.customer.upsert({
          where: {
            normalizedPhone_normalizedName: {
              normalizedPhone: cust.normalizedPhone,
              normalizedName: cust.normalizedName,
            },
          },
          update: {
            fullName: cust.fullName,
            city: cust.city,
            phoneVerified: cust.phoneVerified,
          },
          create: cust,
        });
      }

      for (const b of plan.bookings) {
        await tx.booking.upsert({
          where: { id: b.id },
          update: {
            customerId: b.customerId,
            artistId: b.artistId,
            packageId: b.packageId,
            bookingType: b.bookingType,
            eventDate: b.eventDate,
            startsAt: b.startsAt,
            endsAt: b.endsAt,
            venueCity: b.venueCity,
            travelChargeInr: b.travelChargeInr,
            totalPriceInr: b.totalPriceInr,
            advanceAmountInr: b.advanceAmountInr,
            status: b.status,
            legacyStatus: b.legacyStatus,
            legacyArtistName: b.legacyArtistName,
            rescheduleCount: b.rescheduleCount,
            holdExpiresAt: b.holdExpiresAt,
            receiptCode: b.receiptCode,
            idempotencyKey: b.idempotencyKey,
          },
          create: b,
        });
      }

      // Idempotent booking_services sync per booking
      for (const b of plan.bookings) {
        const existingSvcs = await tx.bookingService.count({ where: { bookingId: b.id } });
        if (existingSvcs === 0) {
          const items = plan.bookingServices.filter((s) => s.bookingId === b.id);
          if (items.length > 0) {
            await tx.bookingService.createMany({ data: items });
          }
        }
      }

      for (const p of plan.payments) {
        await tx.payment.upsert({
          where: { orderId: p.orderId },
          update: {
            paymentId: p.paymentId,
            status: p.status,
            failureReason: p.failureReason,
            verifiedAt: p.verifiedAt,
          },
          create: p,
        });
      }

      for (const w of plan.webhookEvents) {
        await tx.webhookEvent.upsert({
          where: { eventId: w.eventId },
          update: {},
          create: w,
        });
      }

      for (const a of plan.paymentAuditLogs) {
        await tx.paymentAuditLog.upsert({
          where: { id: a.id },
          update: {},
          create: a,
        });
      }

      for (const step of plan.bookingJourneySteps) {
        await tx.bookingJourneyStep.upsert({
          where: {
            bookingId_dayLabel: {
              bookingId: step.bookingId,
              dayLabel: step.dayLabel,
            },
          },
          update: {
            title: step.title,
            subtitle: step.subtitle,
            detail: step.detail,
            completed: step.completed,
            sortOrder: step.sortOrder,
          },
          create: step,
        });
      }

      for (const form of plan.bridePrepForms) {
        await tx.bridePrepForm.upsert({
          where: { bookingId: form.bookingId },
          update: {
            lehengaColour: form.lehengaColour,
            blouseNote: form.blouseNote,
            jewellery: form.jewellery,
            lensNeeded: form.lensNeeded,
            extensionNeeded: form.extensionNeeded,
          },
          create: form,
        });
      }

      for (const w of plan.waitlist) {
        await tx.waitlist.upsert({
          where: { id: w.id },
          update: {
            targetDate: w.targetDate,
            customerId: w.customerId,
            packageId: w.packageId,
            notifiedAt: w.notifiedAt,
          },
          create: w,
        });
      }

      for (const l of plan.leads) {
        await tx.lead.upsert({
          where: { id: l.id },
          update: {
            customerId: l.customerId,
            convertedBookingId: l.convertedBookingId,
            status: l.status,
            notes: l.notes,
          },
          create: l,
        });
      }

      for (const r of plan.reviews) {
        await tx.review.upsert({
          where: { id: r.id },
          update: {
            bookingId: r.bookingId,
            customerId: r.customerId,
            isVerified: r.isVerified,
          },
          create: r,
        });
      }

      for (const c of plan.campaigns) {
        await tx.campaign.upsert({
          where: { key: c.key },
          update: {
            title: c.title,
            subtitle: c.subtitle,
            offerText: c.offerText,
            targetCount: c.targetCount,
            enabled: c.enabled,
            lastSentAt: c.lastSentAt,
          },
          create: c,
        });
      }

      for (const slot of plan.calendarSlots) {
        const exists = await tx.calendarSlot.findFirst({
          where: { slotDate: slot.slotDate, artistId: null, slotStatus: 'blocked' },
        });
        if (!exists) {
          await tx.calendarSlot.create({ data: slot });
        }
      }

      await syncSequences(tx);
      const reconciliation = await reconcileCountsAndTotals(tx, migrationData);
      return reconciliation;
    },
    { timeout: 60000 }
  );
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const isExecute = args.has('--execute');
  const mode = isExecute ? 'execute' : 'dry-run';

  const sqliteDb = new DatabaseSync(SQLITE_PATH, { readOnly: true });
  let migrationData;
  try {
    migrationData = buildMigrationPlan(sqliteDb);
  } finally {
    sqliteDb.close();
  }

  const { sourceCounts, plan, artistWarnings } = migrationData;
  const summary = {
    mode,
    sqliteSourceCounts: sourceCounts,
    targetPlannedCounts: {
      packages: plan.packages.length,
      services: plan.services.length,
      artists: plan.artists.length,
      artist_leaves: plan.artistLeaves.length,
      customers: plan.customers.length,
      bookings: plan.bookings.length,
      booking_services: plan.bookingServices.length,
      payments: plan.payments.length,
      webhook_events: plan.webhookEvents.length,
      payment_audit_logs: plan.paymentAuditLogs.length,
      booking_journey_steps: plan.bookingJourneySteps.length,
      bride_prep_forms: plan.bridePrepForms.length,
      waitlist: plan.waitlist.length,
      leads: plan.leads.length,
      reviews: plan.reviews.length,
      campaigns: plan.campaigns.length,
      calendar_slots: plan.calendarSlots.length,
    },
    financialSummary: {
      totalPriceInr: plan.bookings.reduce((s, b) => s + b.totalPriceInr, 0),
      advanceAmountInr: plan.bookings.reduce((s, b) => s + b.advanceAmountInr, 0),
    },
    artistWarnings,
  };

  if (!isExecute) {
    console.log(JSON.stringify(summary, null, 2));
    console.log('\nDRY-RUN COMPLETE: No rows were written to PostgreSQL and SQLite was read-only.');
    return;
  }

  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('placeholder')) {
    throw new Error('DATABASE_URL is missing or placeholder. Configure .env before running --execute.');
  }

  const { prisma, disconnectPrisma } = require('../db/prisma');
  try {
    const reconciliation = await executeMigration(prisma, migrationData);
    console.log(JSON.stringify({ ...summary, reconciliation }, null, 2));
    console.log('\nMIGRATION + RECONCILIATION SUCCEEDED.');
  } finally {
    await disconnectPrisma();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('MIGRATION FAILED:', err.message);
    process.exit(1);
  });
}

module.exports = {
  normalizePhone,
  normalizeName,
  mapLegacyBookingStatus,
  mapPaymentStatus,
  buildMigrationPlan,
  reconcileCountsAndTotals,
  executeMigration,
};
