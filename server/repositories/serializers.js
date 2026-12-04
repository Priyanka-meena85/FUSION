/**
 * Response serializers matching existing SQLite API contracts for Phase 1 parity.
 */

function toIsoDate(d) {
  if (!d) return null;
  if (typeof d === 'string') return d.slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function serializeBookingPublic(b) {
  if (!b) return null;
  const upsells = (b.bookingServices || [])
    .filter((s) => s.isUpsell)
    .map((s) => s.itemName)
    .join(', ');
  return {
    id: b.id,
    customer_name: b.customer?.fullName || b.customerName || '',
    city: b.venueCity,
    event_date: toIsoDate(b.eventDate),
    package_name: b.package?.name || b.packageName || '',
    artist_name: b.artist?.name || b.legacyArtistName || null,
    travel_charge: b.travelChargeInr,
    total_price: b.totalPriceInr,
    advance_amount: b.advanceAmountInr,
    status: b.status,
    reschedule_count: b.rescheduleCount,
    upsells,
    hold_expires_at: b.holdExpiresAt ? b.holdExpiresAt.getTime() : null,
    receipt_code: b.receiptCode,
    created_at: b.createdAt ? b.createdAt.toISOString() : null,
  };
}

function serializeBookingAdmin(b) {
  const base = serializeBookingPublic(b);
  if (!base) return null;
  return {
    ...base,
    phone: b.customer?.normalizedPhone || '',
    legacy_status: b.legacyStatus || null,
    legacy_artist_name: b.legacyArtistName || null,
  };
}

function serializeArtist(a, includePhone = false) {
  if (!a) return null;
  const leaveDates = (a.leaves || [])
    .map((l) => toIsoDate(l.leaveDate))
    .filter(Boolean)
    .sort()
    .join(',');
  const out = {
    id: a.id,
    name: a.name,
    specialty: a.specialty,
    experience: a.experience,
    rating: a.rating,
    leave_dates: leaveDates,
  };
  if (includePhone) {
    out.phone = a.phone || '';
  }
  return out;
}

function serializeWaitlist(w) {
  if (!w) return null;
  return {
    id: w.id,
    date_str: toIsoDate(w.targetDate),
    bride_name: w.customer?.fullName || '',
    phone: w.customer?.normalizedPhone || '',
    package_name: w.package?.name || '',
    notified: w.notifiedAt ? 1 : 0,
    created_at: w.createdAt ? w.createdAt.toISOString() : null,
  };
}

function serializeLead(l) {
  if (!l) return null;
  return {
    id: l.id,
    name: l.name,
    phone: l.phone,
    source: l.source,
    city: l.city || '',
    event_date: l.eventDate || null,
    makeup_type: l.makeupType || null,
    status: l.status,
    notes: l.notes || null,
    created_at: l.createdAt ? l.createdAt.toISOString() : null,
  };
}

function serializeReview(r) {
  if (!r) return null;
  return {
    id: r.id,
    bride_name: r.brideName,
    city: r.city || '',
    look_type: r.lookType || '',
    rating: r.rating,
    comment: r.comment,
    is_verified: r.isVerified,
    created_at: r.createdAt ? r.createdAt.toISOString() : null,
  };
}

function serializeCampaign(c) {
  if (!c) return null;
  return {
    id: c.id,
    key: c.key,
    title: c.title,
    subtitle: c.subtitle || '',
    offer_text: c.offerText,
    target_count: c.targetCount,
    enabled: c.enabled ? 1 : 0,
    last_sent_at: c.enabled && c.lastSentAt
      ? `WhatsApp blast queued · ${c.targetCount} clients`
      : null,
  };
}

function serializePrepForm(f) {
  if (!f) return null;
  return {
    id: f.id,
    booking_id: f.bookingId,
    lehenga_colour: f.lehengaColour || '',
    blouse_note: f.blouseNote || '',
    jewellery: f.jewellery || '',
    lens_needed: f.lensNeeded || '',
    extension_needed: f.extensionNeeded || '',
    updated_at: f.updatedAt ? f.updatedAt.toISOString() : null,
  };
}

function serializeJourneyStep(s) {
  if (!s) return null;
  return {
    id: s.id,
    booking_id: s.bookingId,
    day_label: s.dayLabel,
    title: s.title,
    subtitle: s.subtitle || '',
    detail: s.detail || '',
    completed: s.completed ? 1 : 0,
    sort_order: s.sortOrder,
  };
}

module.exports = {
  toIsoDate,
  serializeBookingPublic,
  serializeBookingAdmin,
  serializeArtist,
  serializeWaitlist,
  serializeLead,
  serializeReview,
  serializeCampaign,
  serializePrepForm,
  serializeJourneyStep,
};
