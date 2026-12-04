const crypto = require('node:crypto');
const {
  PACKAGE_CATALOG,
  SERVICE_CATALOG,
  CITY_TRAVEL_CATALOG,
  UPSELL_CATALOG,
  TOKEN_ADVANCE_INR,
} = require('../validation/schemas');
const { matchArtistRecord } = require('../db/artistMatch');
const { normalizePhone, normalizeName } = require('../scripts/migrate_sqlite_to_pg');
const { serializeBookingPublic, serializeBookingAdmin } = require('./serializers');
const { releaseExpiredHolds } = require('./catalogCalendarRepo');

const DEFAULT_JOURNEY_TEMPLATE = [
  { dayLabel: 'D-30', title: 'Skincare Start', subtitle: 'Hydration + SPF Routine', detail: 'Daily 3L water + barrier-repair serum', sortOrder: 1 },
  { dayLabel: 'D-15', title: 'Facial + Trial Reminder', subtitle: 'Confirm Bridal Look', detail: 'Hydra-Glow Bridal Facial & colour test', sortOrder: 2 },
  { dayLabel: 'D-7', title: 'Final Trial — 25 Jan, 4 PM', subtitle: 'Outfit + Jewellery Sync', detail: 'Bring blouse, dupatta & matha patti', sortOrder: 3 },
  { dayLabel: 'D-1', title: 'Venue: Hotel, Reporting 5:30 AM', subtitle: 'Kit & Team Confirmed', detail: 'Artist arrival 15 mins prior to call time', sortOrder: 4 },
  { dayLabel: 'D-Day', title: 'Dulhan Ready!', subtitle: 'HD / Airbrush Final Lock', detail: 'Touch-up kit handed to bridesmaid', sortOrder: 5 },
  { dayLabel: 'D+1', title: 'Thank You + Review', subtitle: 'Share Your Bridal Glow', detail: 'Unlock loyalty benefits for family', sortOrder: 6 },
];

const PACKAGE_DURATION_MINS = {
  'HD Bridal': 210,
  'Airbrush Bridal': 240,
  Engagement: 150,
  'Party Makeup': 90,
  'Groom Package': 120,
};

function computeAuthoritativePricing({
  package_name,
  service_ids,
  city,
  mode,
}) {
  const isTokenMode = mode === 'token' && Array.isArray(service_ids) && service_ids.length > 0;
  if (isTokenMode) {
    let total = 0;
    const selected = [];
    for (const sid of service_ids) {
      const svc = SERVICE_CATALOG[sid];
      if (!svc) {
        const err = new Error(`Unknown service selected: ${sid}`);
        err.statusCode = 400;
        throw err;
      }
      total += svc.price;
      selected.push({ id: sid, name: svc.name, price: svc.price });
    }
    return {
      isTokenMode: true,
      bookingType: 'daily_token',
      resolvedPackageName: `Daily Salon (${selected.length} Services)`,
      packageLookupName: null,
      travelChargeInr: 0,
      totalPriceInr: total,
      advanceAmountInr: TOKEN_ADVANCE_INR,
      durationMins: Math.max(30, selected.length * 45),
      selectedServices: selected,
    };
  }

  const pkg = PACKAGE_CATALOG[package_name];
  if (!pkg) {
    const err = new Error('Unknown bridal/groom package selected');
    err.statusCode = 400;
    throw err;
  }

  const travelChargeInr = CITY_TRAVEL_CATALOG[city] !== undefined ? CITY_TRAVEL_CATALOG[city] : 0;
  const totalPriceInr = pkg.price + travelChargeInr;
  const isGroom = /groom/i.test(package_name);

  return {
    isTokenMode: false,
    bookingType: isGroom ? 'groom' : 'bridal',
    resolvedPackageName: package_name,
    packageLookupName: package_name,
    travelChargeInr,
    totalPriceInr,
    advanceAmountInr: pkg.advance,
    durationMins: PACKAGE_DURATION_MINS[package_name] || 180,
    selectedServices: [],
  };
}

function buildWindowIst(eventDateStr, durationMins, slotTimeStr = '11:00:00') {
  const startsAt = new Date(`${eventDateStr}T${slotTimeStr}+05:30`);
  const endsAt = new Date(startsAt.getTime() + durationMins * 60 * 1000);
  return {
    eventDate: new Date(`${eventDateStr}T00:00:00.000Z`),
    startsAt,
    endsAt,
  };
}

async function createBookingWithOrder(prisma, input, { idempotencyKey = null, createOrderFn }) {
  await releaseExpiredHolds(prisma);

  const pricing = computeAuthoritativePricing(input);
  const { eventDate, startsAt, endsAt } = buildWindowIst(input.event_date, pricing.durationMins);

  // Check idempotency key before creating a new order
  if (idempotencyKey) {
    const existing = await prisma.booking.findUnique({
      where: { idempotencyKey },
      include: {
        customer: true,
        artist: true,
        package: true,
        bookingServices: true,
        payments: { orderBy: { id: 'desc' }, take: 1 },
      },
    });
    if (existing) {
      return {
        idempotentReplay: true,
        booking: serializeBookingPublic(existing),
        order: existing.payments[0]
          ? {
              orderId: existing.payments[0].orderId,
              amount: existing.payments[0].amountInr * 100,
              currency: existing.payments[0].currency,
            }
          : null,
      };
    }
  }

  const initialStatus = input.mode === 'hold' ? 'hold' : 'pending_payment';
  const holdExpiresAt =
    input.mode === 'hold'
      ? new Date(Date.now() + 48 * 3600 * 1000)
      : new Date(Date.now() + 30 * 60 * 1000);
  const receiptCode = pricing.isTokenMode
    ? `TOK-${crypto.randomInt(1000, 9999)}`
    : input.mode === 'hold'
      ? `HOLD-${crypto.randomInt(1000, 9999)}`
      : `PEND-${crypto.randomInt(1000, 9999)}`;

  const created = await prisma.$transaction(
    async (tx) => {
      if (!pricing.isTokenMode) {
        const conflict = await tx.booking.findFirst({
          where: {
            eventDate,
            bookingType: { not: 'daily_token' },
            status: { in: ['confirmed', 'hold', 'pending_payment'] },
          },
          select: { id: true },
        });
        if (conflict) {
          const err = new Error('Selected date is already locked or on hold.');
          err.statusCode = 409;
          throw err;
        }
      }

      const normName = normalizeName(input.customer_name);
      const { normalizedPhone, phoneVerified } = normalizePhone(input.phone, 'bookings', Date.now());
      const customer = await tx.customer.upsert({
        where: { normalizedPhone_normalizedName: { normalizedPhone, normalizedName: normName } },
        update: { fullName: input.customer_name.trim(), city: input.city, phoneVerified },
        create: {
          fullName: input.customer_name.trim(),
          normalizedPhone,
          normalizedName: normName,
          phoneVerified,
          city: input.city,
        },
      });

      const artists = await tx.artist.findMany({ where: { isActive: true }, select: { id: true, name: true } });
      const artistMatch = matchArtistRecord(input.artist_name, artists);

      if (artistMatch.artistId) {
        const onLeave = await tx.artistLeave.findUnique({
          where: { artistId_leaveDate: { artistId: artistMatch.artistId, leaveDate: eventDate } },
        });
        if (onLeave) {
          const err = new Error(`${artistMatch.matchedName || input.artist_name} is on leave on ${input.event_date}.`);
          err.statusCode = 409;
          throw err;
        }
        const artistConflict = await tx.booking.findFirst({
          where: {
            artistId: artistMatch.artistId,
            eventDate,
            status: { in: ['confirmed', 'hold', 'pending_payment'] },
          },
          select: { id: true },
        });
        if (artistConflict) {
          const err = new Error(`${artistMatch.matchedName || input.artist_name} already has a booking on ${input.event_date}. Double-booking blocked!`);
          err.statusCode = 409;
          throw err;
        }
      }

      const pkg = pricing.packageLookupName
        ? await tx.package.findUnique({ where: { name: pricing.packageLookupName } })
        : null;

      const booking = await tx.booking.create({
        data: {
          customerId: customer.id,
          artistId: artistMatch.artistId,
          packageId: pkg ? pkg.id : null,
          bookingType: pricing.bookingType,
          eventDate,
          startsAt,
          endsAt,
          venueCity: input.city,
          travelChargeInr: pricing.travelChargeInr,
          totalPriceInr: pricing.totalPriceInr,
          advanceAmountInr: pricing.advanceAmountInr,
          status: initialStatus,
          legacyArtistName: input.artist_name || null,
          holdExpiresAt,
          receiptCode,
          idempotencyKey,
        },
      });

      await tx.lead.create({
        data: {
          customerId: customer.id,
          convertedBookingId: booking.id,
          name: input.customer_name.trim(),
          phone: input.phone,
          source: 'Website',
          city: input.city,
          eventDate: input.event_date,
          makeupType: pricing.resolvedPackageName,
          status: input.mode === 'hold' ? '48-Hr Hold' : 'Pending Payment',
          notes: `${input.lehenga_colour || 'Red'} + ${input.jewellery || 'Kundan'} · Receipt ${receiptCode}`,
        },
      });

      if (pricing.isTokenMode) {
        await tx.bookingService.createMany({
          data: pricing.selectedServices.map((s) => ({
            bookingId: booking.id,
            serviceId: s.id,
            itemName: s.name,
            priceInr: s.price,
            durationMins: 45,
            isUpsell: false,
          })),
        });
      } else if (pkg) {
        await tx.bookingService.create({
          data: {
            bookingId: booking.id,
            itemName: pkg.name,
            priceInr: pkg.priceInr,
            durationMins: pkg.durationMins,
            isUpsell: false,
          },
        });
      }

      await tx.bookingJourneyStep.createMany({
        data: DEFAULT_JOURNEY_TEMPLATE.map((s) => ({
          bookingId: booking.id,
          ...s,
          completed: false,
        })),
      });

      const fullBooking = await tx.booking.findUnique({
        where: { id: booking.id },
        include: { customer: true, artist: true, package: true, bookingServices: true },
      });
      return fullBooking;
    },
    { isolationLevel: 'Serializable' }
  );

  let payment = null;
  if (typeof createOrderFn === 'function') {
    try {
      payment = await createOrderFn({
        bookingId: created.id,
        amountInInr: pricing.advanceAmountInr,
        receiptCode,
        customerName: input.customer_name,
      });
      await prisma.payment.create({
        data: {
          bookingId: created.id,
          provider: payment.provider || 'local-simulation',
          orderId: payment.orderId,
          amountInr: pricing.advanceAmountInr,
          currency: 'INR',
          status: 'created',
        },
      });
      await prisma.paymentAuditLog.create({
        data: {
          bookingId: created.id,
          orderId: payment.orderId,
          eventType: 'order.created',
          status: 'created',
          message: `Created payment order for ₹${pricing.advanceAmountInr}`,
        },
      });
    } catch {
      if (created.status === 'pending_payment') {
        await prisma.booking.update({
          where: { id: created.id },
          data: { status: 'expired', holdExpiresAt: null, idempotencyKey: null },
        });
      }
      await prisma.paymentAuditLog.create({
        data: {
          bookingId: created.id,
          eventType: 'order.failed',
          status: 'expired',
          message: 'Razorpay order creation failed; temporary hold released',
        },
      });
      const err = new Error('Payment gateway unavailable. Temporary hold released.');
      err.statusCode = 502;
      throw err;
    }
  }

  return {
    idempotentReplay: false,
    booking: serializeBookingPublic(created),
    receiptCode,
    payment,
    order: payment,
  };
}

async function adminMarkBookingPaid(prisma, bookingId) {
  const existing = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!existing) return null;

  const receiptCode = `FUS-${crypto.randomInt(1000, 9999)}`;
  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: 'confirmed',
      holdExpiresAt: null,
      receiptCode,
    },
    include: { customer: true, artist: true, package: true, bookingServices: true },
  });
  return { booking: serializeBookingAdmin(updated), receiptCode };
}

async function rescheduleBooking(prisma, bookingId, newDateStr) {
  return prisma.$transaction(
    async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!booking) {
        const err = new Error('Booking not found');
        err.statusCode = 404;
        throw err;
      }
      if (booking.rescheduleCount >= 1) {
        const err = new Error('Free 1-time reschedule already used. Contact salon desk.');
        err.statusCode = 400;
        throw err;
      }

      const durationMins = Math.max(
        30,
        Math.round((booking.endsAt.getTime() - booking.startsAt.getTime()) / 60000)
      );
      const { eventDate, startsAt, endsAt } = buildWindowIst(newDateStr, durationMins);

      const conflict = await tx.booking.findFirst({
        where: {
          id: { not: bookingId },
          eventDate,
          bookingType: { not: 'daily_token' },
          status: { in: ['confirmed', 'hold', 'pending_payment'] },
        },
        select: { id: true },
      });
      if (conflict) {
        const err = new Error('Selected new date is not available.');
        err.statusCode = 409;
        throw err;
      }

      const updated = await tx.booking.update({
        where: { id: bookingId },
        data: {
          eventDate,
          startsAt,
          endsAt,
          rescheduleCount: { increment: 1 },
        },
        include: { customer: true, artist: true, package: true, bookingServices: true },
      });

      return serializeBookingPublic(updated);
    },
    { isolationLevel: 'Serializable' }
  );
}

async function addBookingUpsell(prisma, bookingId, itemName) {
  const serverPrice = UPSELL_CATALOG[itemName];
  if (serverPrice === undefined) {
    const err = new Error('Unknown upsell item');
    err.statusCode = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!existing) return null;

    await tx.bookingService.create({
      data: {
        bookingId,
        itemName,
        priceInr: serverPrice,
        durationMins: 30,
        isUpsell: true,
      },
    });

    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { totalPriceInr: { increment: serverPrice } },
      include: { customer: true, artist: true, package: true, bookingServices: true },
    });
    return serializeBookingPublic(updated);
  });
}

module.exports = {
  computeAuthoritativePricing,
  createBookingWithOrder,
  adminMarkBookingPaid,
  rescheduleBooking,
  addBookingUpsell,
};
