const { serializeArtist, serializeWaitlist, toIsoDate } = require('./serializers');
const { normalizePhone, normalizeName } = require('../scripts/migrate_sqlite_to_pg');

async function releaseExpiredHolds(prisma, now = new Date()) {
  const result = await prisma.booking.updateMany({
    where: {
      status: { in: ['hold', 'pending_payment'] },
      holdExpiresAt: { not: null, lte: now },
    },
    data: { status: 'expired' },
  });
  return result.count;
}

async function listPublicArtists(prisma) {
  const artists = await prisma.artist.findMany({
    where: { isActive: true },
    include: { leaves: true },
    orderBy: { id: 'asc' },
  });
  return artists.map((a) => serializeArtist(a, false));
}

async function toggleArtistLeave(prisma, artistId, dateStr) {
  const leaveDate = new Date(`${dateStr}T00:00:00.000Z`);
  return prisma.$transaction(async (tx) => {
    const artist = await tx.artist.findUnique({ where: { id: artistId } });
    if (!artist) return null;

    const existing = await tx.artistLeave.findUnique({
      where: { artistId_leaveDate: { artistId, leaveDate } },
    });

    if (existing) {
      await tx.artistLeave.delete({ where: { id: existing.id } });
    } else {
      await tx.artistLeave.create({
        data: { artistId, leaveDate, reason: 'Admin calendar leave toggle' },
      });
    }

    const updated = await tx.artist.findUnique({
      where: { id: artistId },
      include: { leaves: true },
    });
    return serializeArtist(updated, true);
  });
}

async function getPublicCalendar(prisma, yearMonth = '2026-02') {
  await releaseExpiredHolds(prisma);
  const [yearStr, monthStr] = yearMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const start = new Date(`${yearMonth}-01T00:00:00.000Z`);
  const end = new Date(`${yearMonth}-${String(daysInMonth).padStart(2, '0')}T00:00:00.000Z`);

  const [bookings, blockedSlots] = await Promise.all([
    prisma.booking.findMany({
      where: {
        eventDate: { gte: start, lte: end },
        status: { in: ['confirmed', 'hold', 'pending_payment'] },
        bookingType: { not: 'daily_token' },
      },
      select: { eventDate: true, status: true, holdExpiresAt: true },
    }),
    prisma.calendarSlot.findMany({
      where: {
        slotDate: { gte: start, lte: end },
        artistId: null,
        slotStatus: 'blocked',
      },
      select: { slotDate: true },
    }),
  ]);

  const byDate = new Map();
  for (const s of blockedSlots) {
    byDate.set(toIsoDate(s.slotDate), { status: 'blocked', hold_expires_at: null });
  }
  for (const b of bookings) {
    const key = toIsoDate(b.eventDate);
    const mappedStatus = b.status === 'confirmed' ? 'locked' : 'hold';
    const current = byDate.get(key);
    if (!current || mappedStatus === 'locked') {
      byDate.set(key, {
        status: mappedStatus,
        hold_expires_at: b.holdExpiresAt ? b.holdExpiresAt.getTime() : null,
      });
    }
  }

  const dates = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${yearMonth}-${String(day).padStart(2, '0')}`;
    const info = byDate.get(dateStr) || { status: 'available', hold_expires_at: null };
    dates.push({
      date_str: dateStr,
      day_num: day,
      status: info.status,
      hold_expires_at: info.hold_expires_at,
    });
  }

  return { dates, serverTime: Date.now() };
}

async function createWaitlistEntry(prisma, { date_str, bride_name, phone, package_name }) {
  const normName = normalizeName(bride_name);
  const { normalizedPhone, phoneVerified } = normalizePhone(phone, 'waitlist', Date.now());
  const targetDate = new Date(`${date_str}T00:00:00.000Z`);

  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: {
        normalizedPhone_normalizedName: { normalizedPhone, normalizedName: normName },
      },
      update: { fullName: bride_name.trim(), phoneVerified },
      create: {
        fullName: bride_name.trim(),
        normalizedPhone,
        normalizedName: normName,
        phoneVerified,
      },
    });

    const pkg = await tx.package.findFirst({
      where: { name: { equals: package_name, mode: 'insensitive' } },
      select: { id: true },
    });

    const entry = await tx.waitlist.create({
      data: {
        targetDate,
        customerId: customer.id,
        packageId: pkg ? pkg.id : null,
      },
    });

    return { ok: true, id: entry.id, date_str };
  });
}

async function markWaitlistNotified(prisma, id) {
  const existing = await prisma.waitlist.findUnique({ where: { id } });
  if (!existing) return null;
  const updated = await prisma.waitlist.update({
    where: { id },
    data: { notifiedAt: new Date() },
    include: { customer: true, package: true },
  });
  return serializeWaitlist(updated);
}

module.exports = {
  releaseExpiredHolds,
  listPublicArtists,
  toggleArtistLeave,
  getPublicCalendar,
  createWaitlistEntry,
  markWaitlistNotified,
};
