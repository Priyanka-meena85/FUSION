const {
  serializeBookingAdmin,
  serializeLead,
  serializeArtist,
  serializeWaitlist,
  serializeReview,
  serializeCampaign,
  serializePrepForm,
  serializeJourneyStep,
} = require('./serializers');
const { normalizePhone, normalizeName } = require('../scripts/migrate_sqlite_to_pg');
const { releaseExpiredHolds } = require('./catalogCalendarRepo');

const DEFAULT_JOURNEY_PREVIEW = [
  { id: 1, booking_id: 0, day_label: 'D-30', title: 'Skincare Start', subtitle: 'Hydration + SPF Routine', detail: 'Daily 3L water + barrier-repair serum', completed: 0, sort_order: 1 },
  { id: 2, booking_id: 0, day_label: 'D-15', title: 'Facial + Trial Reminder', subtitle: 'Confirm Bridal Look', detail: 'Hydra-Glow Bridal Facial & colour test', completed: 0, sort_order: 2 },
  { id: 3, booking_id: 0, day_label: 'D-7', title: 'Final Trial — 25 Jan, 4 PM', subtitle: 'Outfit + Jewellery Sync', detail: 'Bring blouse, dupatta & matha patti', completed: 0, sort_order: 3 },
  { id: 4, booking_id: 0, day_label: 'D-1', title: 'Venue: Hotel, Reporting 5:30 AM', subtitle: 'Kit & Team Confirmed', detail: 'Artist arrival 15 mins prior to call time', completed: 0, sort_order: 4 },
  { id: 5, booking_id: 0, day_label: 'D-Day', title: 'Dulhan Ready!', subtitle: 'HD / Airbrush Final Lock', detail: 'Touch-up kit handed to bridesmaid', completed: 0, sort_order: 5 },
  { id: 6, booking_id: 0, day_label: 'D+1', title: 'Thank You + Review', subtitle: 'Share Your Bridal Glow', detail: 'Unlock loyalty benefits for family', completed: 0, sort_order: 6 },
];

async function getJourneyPortal(prisma, { bookingId = null, isOwner = false }) {
  let activeBooking = null;

  if (bookingId) {
    activeBooking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: true, artist: true, package: true, bookingServices: true },
    });
  } else if (isOwner) {
    activeBooking = await prisma.booking.findFirst({
      where: { status: { in: ['confirmed', 'hold', 'pending_payment'] } },
      orderBy: { id: 'desc' },
      include: { customer: true, artist: true, package: true, bookingServices: true },
    });
  }

  let steps = DEFAULT_JOURNEY_PREVIEW;
  let prepForm = null;

  if (activeBooking) {
    const [stepRows, formRow] = await Promise.all([
      prisma.bookingJourneyStep.findMany({
        where: { bookingId: activeBooking.id },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.bridePrepForm.findUnique({
        where: { bookingId: activeBooking.id },
      }),
    ]);
    if (stepRows.length > 0) {
      steps = stepRows.map(serializeJourneyStep);
    }
    prepForm = serializePrepForm(formRow);
  }

  return {
    steps,
    prepForm,
    latestBooking: activeBooking ? serializeBookingAdmin(activeBooking) : null,
  };
}

async function toggleJourneyStep(prisma, stepId, completed, access = { isOwner: true, bookingId: null }) {
  const step = await prisma.bookingJourneyStep.findUnique({ where: { id: stepId } });
  if (!step) return null;

  if (!access.isOwner && step.bookingId !== access.bookingId) {
    return { forbidden: true };
  }

  await prisma.bookingJourneyStep.update({
    where: { id: stepId },
    data: { completed: Boolean(completed) },
  });

  const steps = await prisma.bookingJourneyStep.findMany({
    where: { bookingId: step.bookingId },
    orderBy: { sortOrder: 'asc' },
  });
  return { steps: steps.map(serializeJourneyStep) };
}

async function saveBridePrepForm(prisma, bookingId, data) {
  const form = await prisma.bridePrepForm.upsert({
    where: { bookingId },
    update: {
      lehengaColour: data.lehenga_colour,
      blouseNote: data.blouse_note || '',
      jewellery: data.jewellery,
      lensNeeded: data.lens_needed || '',
      extensionNeeded: data.extension_needed || '',
    },
    create: {
      bookingId,
      lehengaColour: data.lehenga_colour,
      blouseNote: data.blouse_note || '',
      jewellery: data.jewellery,
      lensNeeded: data.lens_needed || '',
      extensionNeeded: data.extension_needed || '',
    },
  });
  return { prepForm: serializePrepForm(form) };
}

async function listReviews(prisma) {
  const reviews = await prisma.review.findMany({ orderBy: { id: 'desc' } });
  return { reviews: reviews.map(serializeReview) };
}

async function createReview(prisma, { bride_name, city, look_type, rating, comment }) {
  const review = await prisma.review.create({
    data: {
      brideName: bride_name,
      city,
      lookType: look_type,
      rating: Number(rating),
      comment,
    },
  });
  return { review: serializeReview(review) };
}

async function listCampaigns(prisma) {
  const campaigns = await prisma.campaign.findMany({ orderBy: { id: 'asc' } });
  return { campaigns: campaigns.map(serializeCampaign) };
}

async function toggleCampaign(prisma, id, enabled) {
  const existing = await prisma.campaign.findUnique({ where: { id } });
  if (!existing) return null;
  const updated = await prisma.campaign.update({
    where: { id },
    data: {
      enabled: Boolean(enabled),
      lastSentAt: enabled ? new Date() : null,
    },
  });
  return { campaign: serializeCampaign(updated) };
}

async function createLead(prisma, { name, phone, source, city, event_date, makeup_type, status, notes }) {
  const normName = normalizeName(name);
  const { normalizedPhone, phoneVerified } = normalizePhone(phone, 'leads', Date.now());

  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: { normalizedPhone_normalizedName: { normalizedPhone, normalizedName: normName } },
      update: { fullName: name.trim(), city: city || null, phoneVerified },
      create: {
        fullName: name.trim(),
        normalizedPhone,
        normalizedName: normName,
        phoneVerified,
        city: city || null,
      },
    });

    const lead = await tx.lead.create({
      data: {
        customerId: customer.id,
        name,
        phone,
        source,
        city: city || null,
        eventDate: event_date || null,
        makeupType: makeup_type || null,
        status: status || 'New',
        notes: notes || null,
      },
    });

    return { ok: true, id: lead.id };
  });
}

async function getAdminOverview(prisma) {
  await releaseExpiredHolds(prisma);

  const [bookingsRaw, leadsRaw, artistsRaw, waitlistRaw] = await Promise.all([
    prisma.booking.findMany({
      orderBy: { id: 'desc' },
      include: { customer: true, artist: true, package: true, bookingServices: true },
    }),
    prisma.lead.findMany({ orderBy: { id: 'desc' } }),
    prisma.artist.findMany({ include: { leaves: true }, orderBy: { id: 'asc' } }),
    prisma.waitlist.findMany({
      orderBy: { id: 'desc' },
      include: { customer: true, package: true },
    }),
  ]);

  const bookings = bookingsRaw.map(serializeBookingAdmin);
  const pendingTimers = bookings.filter(
    (b) => (b.status === 'hold' || b.status === 'pending_payment') && b.hold_expires_at
  );
  const advanceCollected = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + Number(b.advance_amount || 0), 0);
  const totalRevenueProjected = bookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0);

  const pkgCounts = {};
  for (const b of bookings) {
    if (b.package_name) {
      pkgCounts[b.package_name] = (pkgCounts[b.package_name] || 0) + 1;
    }
  }
  const topPackage = Object.entries(pkgCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'HD Bridal';

  return {
    stats: {
      todayBookings: bookings.length,
      advanceCollected,
      pendingTimersCount: pendingTimers.length,
      totalRevenueProjected,
      topPackage,
      referralConversions: 4,
    },
    pendingTimers,
    bookings,
    leads: leadsRaw.map(serializeLead),
    artists: artistsRaw.map((a) => serializeArtist(a, true)),
    waitlist: waitlistRaw.map(serializeWaitlist),
    serverTime: Date.now(),
  };
}

module.exports = {
  getJourneyPortal,
  toggleJourneyStep,
  saveBridePrepForm,
  listReviews,
  createReview,
  listCampaigns,
  toggleCampaign,
  createLead,
  getAdminOverview,
};
