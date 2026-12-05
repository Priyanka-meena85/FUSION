import React, { useEffect, useRef, useState } from 'react';
import { FALLBACK_ARTISTS, PACKAGES, buildFallbackMonthDates } from '../data/salonData';
import { useLang } from '../context/LangContext';
import { useSettings } from '../context/SettingsContext';
import { trackEvent } from '../utils/analytics';
import { safeJsonFetch } from '../utils/api';
import { openBridalReceiptPrint } from '../utils/printReceipt';
import { openUpiCheckout } from '../utils/upiCheckout';
import { CssCalendar, CssCheck, CssClock, CssLock, CssSparkle } from './CssIcons';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDayMonthLabel(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '18 Dec';
  const [, mm, dd] = dateStr.split('-').map(Number);
  return `${dd} ${SHORT_MONTHS[(mm - 1) % 12] || 'Dec'}`;
}

const MONTHS_2026 = [
  { value: '2026-12', label: 'December 2026 (Winter Peak)' },
  { value: '2027-01', label: 'January 2027 (Lohri & Saaya)' },
  { value: '2027-02', label: 'February 2027 (Peak Saaya)' },
  { value: '2027-03', label: 'March 2027' },
  { value: '2027-04', label: 'April 2027 (Akshaya Muhurat)' },
  { value: '2027-05', label: 'May 2027 (Summer Saaya)' },
  { value: '2027-06', label: 'June 2027' },
  { value: '2027-07', label: 'July 2027' },
  { value: '2027-08', label: 'August 2027' },
  { value: '2027-09', label: 'September 2027' },
  { value: '2027-10', label: 'October 2027 (Festive)' },
  { value: '2027-11', label: 'November 2027 (Dev Uthani Saaya)' },
];

const SHIFTS = [
  { id: 'Morning', label: 'Morning Phera (5 AM – 1 PM)' },
  { id: 'Evening', label: 'Evening Reception (2 PM – 9 PM)' },
];

const CITY_TRAVEL = [
  { city: 'Ajmer', charge: 0 },
  { city: 'Kishangarh', charge: 1500 },
  { city: 'Pushkar', charge: 1500 },
  { city: 'Jaipur', charge: 3500 },
  { city: 'Udaipur', charge: 5000 },
];

function formatCountdown(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function BookingFlow({ preselectedLook, selectedArtist, onBookingSuccess }) {
  const { t } = useLang();
  const { settings: siteSettings, waLink } = useSettings();
  const bookingsPaused = !siteSettings.booking.accepting;
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [selectedShift, setSelectedShift] = useState('Morning');
  const [dates, setDates] = useState(() => buildFallbackMonthDates('2026-12'));
  const [artistsList, setArtistsList] = useState(FALLBACK_ARTISTS);
  const [localArtist, setLocalArtist] = useState(selectedArtist || 'Riya Sen');
  const [selectedDate, setSelectedDate] = useState('2026-12-18');
  const [selectedPkg, setSelectedPkg] = useState(PACKAGES.find((p) => p.name === 'HD Bridal') || PACKAGES[0]);
  const [brideName, setBrideName] = useState('');
  const [cityObj, setCityObj] = useState(CITY_TRAVEL[3]); // Jaipur default
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState(1);
  const [holdExpiresAt, setHoldExpiresAt] = useState(() => Date.now() + (47 * 3600 + 12 * 60) * 1000);
  const [now, setNow] = useState(Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [waitlistTargetDate, setWaitlistTargetDate] = useState(null);
  const [waitlistJoined, setWaitlistJoined] = useState(false);
  const [upsellAdded, setUpsellAdded] = useState([]);
  const pendingAttemptRef = useRef(null);

  const activeArtist = localArtist || selectedArtist || preselectedLook?.artist?.split(' (')[0] || 'Riya Sen';

  const fetchCalendar = async (monthVal = selectedMonth, artistVal = activeArtist) => {
    try {
      const [calRes, artRes] = await Promise.all([
        fetch(`/api/calendar?month=${encodeURIComponent(monthVal)}&artist=${encodeURIComponent(artistVal)}`),
        fetch('/api/artists'),
      ]);
      if (calRes.ok) {
        const calData = await calRes.json();
        if (calData?.dates?.length) setDates(calData.dates);
        else setDates(buildFallbackMonthDates(monthVal));
      } else {
        setDates(buildFallbackMonthDates(monthVal));
      }
      if (artRes.ok) {
        const artData = await artRes.json();
        if (artData?.artists?.length) setArtistsList(artData.artists);
      }
    } catch {
      setDates(buildFallbackMonthDates(monthVal));
    }
  };

  useEffect(() => {
    fetchCalendar(selectedMonth, activeArtist);
  }, [selectedMonth, activeArtist]);

  useEffect(() => {
    if (selectedArtist) setLocalArtist(selectedArtist);
  }, [selectedArtist]);

  useEffect(() => {
    if (preselectedLook) {
      const matched = PACKAGES.find((p) => p.name === preselectedLook.packageName) || PACKAGES.find((p) => p.name === 'HD Bridal') || PACKAGES[0];
      setSelectedPkg(matched);
      if (preselectedLook.artist) {
        setLocalArtist(preselectedLook.artist.split(' (')[0]);
      }
      setStep(2);
    }
  }, [preselectedLook]);

  const activeArtistObj = artistsList.find((a) => a.name === activeArtist);
  const activeArtistLeaves = (activeArtistObj?.leave_dates || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingMs = Math.max(0, holdExpiresAt - now);
  const isLastHour = remainingMs > 0 && remainingMs <= 3600 * 1000;
  const grandTotal = selectedPkg.price + cityObj.charge;

  const handleDateClick = (d) => {
    if (d.status === 'locked') {
      setWaitlistTargetDate(d);
      setWaitlistJoined(false);
      return;
    }
    setWaitlistTargetDate(null);
    setSelectedDate(d.date_str);
    setErrorMsg('');
    trackEvent('DateChecked', { date: d.date_str, artist: activeArtist, shift: selectedShift });
    if (d.status === 'hold' && d.hold_expires_at) {
      setHoldExpiresAt(d.hold_expires_at);
    }
    setStep(2);
  };

  const handleJoinWaitlist = async () => {
    if (!waitlistTargetDate) return;
    if (brideName.trim().length < 2 || phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Enter your name and 10-digit WhatsApp number before joining the waitlist.');
      return;
    }
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date_str: waitlistTargetDate.date_str,
          bride_name: brideName.trim(),
          phone: phone.trim(),
          package_name: selectedPkg.name,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || 'Could not join waitlist for this date.');
        return;
      }
      setErrorMsg('');
      setWaitlistJoined(true);
      if (onBookingSuccess) onBookingSuccess();
    } catch {
      setWaitlistJoined(true);
    }
  };

  const handlePayAdvance = async (mode = 'pay') => {
    if (isSubmitting) return;
    if (bookingsPaused) {
      setErrorMsg(siteSettings.booking.closedMessage || 'Online bookings are currently paused.');
      return;
    }
    if (brideName.trim().length < 2) {
      setErrorMsg('Please enter the bride / client name (minimum 2 characters).');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit WhatsApp phone number.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    setUpsellAdded([]);

    const attemptSignature = `${selectedDate}|${selectedPkg.id}|${cityObj.city}|${mode}|${brideName}|${phone}|${activeArtist}`;
    if (!pendingAttemptRef.current || pendingAttemptRef.current.signatureKey !== attemptSignature) {
      pendingAttemptRef.current = {
        signatureKey: attemptSignature,
        idempotencyKey: crypto.randomUUID(),
      };
    }
    const idempotencyKey = pendingAttemptRef.current.idempotencyKey;

    trackEvent('InitiateCheckout', { package: selectedPkg.name, amount: selectedPkg.advance, mode });
    try {
      const { res, data } = await safeJsonFetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          customer_name: brideName,
          phone,
          city: cityObj.city,
          event_date: selectedDate,
          package_name: selectedPkg.name,
          makeup_type: `${selectedPkg.name.includes('Airbrush') ? 'Airbrush' : 'HD'} (${selectedShift} Shift)`,
          lehenga_colour: preselectedLook?.lehenga || 'Red',
          jewellery: preselectedLook?.jewellery || 'Kundan',
          artist_name: activeArtist,
          shift: selectedShift,
          mode,
        }),
      });
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete booking');
      } else {
        let finalBooking = data.booking;
        let finalReceipt = data.receiptCode;
        let verifyPending = false;

        if (mode === 'pay') {
          const upiResponse = await openUpiCheckout({
            payment: data.payment,
            description: `${selectedPkg.name} Advance (${selectedDate})`,
            prefill: { name: brideName, contact: phone },
          });

          const { res: verifyRes, data: verifyData } = await safeJsonFetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              booking_id: data.booking.id,
              orderId: upiResponse.orderId,
              paymentId: upiResponse.paymentId,
            }),
          });
          if (!verifyRes.ok) {
            setErrorMsg(verifyData.error || 'Payment verification failed; date held for 48 hours.');
            setIsSubmitting(false);
            return;
          }
          finalBooking = verifyData.booking;
          finalReceipt = verifyData.receiptCode;
          verifyPending = Boolean(verifyData.pendingConfirmation);
        }

        pendingAttemptRef.current = null;
        trackEvent('Purchase', { receipt: finalReceipt, total: finalBooking.total_price });
        setConfirmation({ ...finalBooking, receiptCode: finalReceipt, mode, paymentPending: verifyPending });
        await fetchCalendar(selectedMonth, activeArtist);
        if (onBookingSuccess) onBookingSuccess();
      }
    } catch (err) {
      if (err?.message === 'STATIC_HOST_NO_API') {
        const demoReceipt = `${mode === 'hold' ? 'HOLD' : 'ZOV'}-${selectedDate.replace(/-/g, '').slice(2)}`;
        setConfirmation({
          id: Date.now(),
          customer_name: brideName,
          city: cityObj.city,
          event_date: selectedDate,
          package_name: selectedPkg.name,
          artist_name: activeArtist,
          total_price: grandTotal,
          advance_amount: selectedPkg.advance,
          receiptCode: demoReceipt,
          mode,
          isStaticDemo: true,
        });
      } else {
        setErrorMsg(err?.message || 'Payment or server connection error.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddUpsell = async (name, price) => {
    if (!confirmation || upsellAdded.includes(name)) return;
    const res = await fetch(`/api/bookings/${confirmation.id}/upsell`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ item_name: name }),
    });
    const data = await res.json();
    if (res.ok) {
      setConfirmation((prev) => ({ ...prev, ...data.booking }));
      setUpsellAdded((prev) => [...prev, name]);
      if (onBookingSuccess) onBookingSuccess();
    }
  };

  const formattedDateLabel = formatDayMonthLabel(selectedDate);

  return (
    <section id="book" className="reveal-section py-16 sm:py-20 px-4 bg-[#F5F5F7] border-y border-[#111111]/8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-white px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssCalendar /> Lock Your Date in 3 Clicks
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            3-Click Bridal Booking &amp; 48-Hr Lock
          </h2>
          <p className="text-sm text-[#111111]/60 mt-1.5">
            White = Available · Dark Lock = Booked (Tap to Join Waitlist) · Gold = 48-Hr Hold
          </p>
        </div>

        {/* Live 48-Hr Countdown Banner */}
        <div
          className={`mb-8 rounded-2xl p-4 sm:px-6 border flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors shadow-sm ${
            isLastHour
              ? 'bg-[#111111] text-white border-[#C59B38]'
              : 'bg-[#111111] text-white border-[#C59B38]/40'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 border border-[#C59B38]/50 flex items-center justify-center text-[#C59B38]">
              <CssClock />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">48-Hour Auto-Release Rule</div>
              <p className="text-xs text-white/80">
                Unpaid holds release automatically after 48 hours and notify the next waitlisted bride.
              </p>
            </div>
          </div>
          <div className="text-center sm:text-right">
            <div className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-[#C59B38]">
              {formatCountdown(remainingMs)}
            </div>
            <span className="text-[10px] uppercase tracking-widest text-white/65">
              Artist: {activeArtist}
            </span>
          </div>
        </div>

        {/* 3-Step Indicator */}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {[
            { num: 1, label: t('bookStep1') },
            { num: 2, label: t('bookStep2') },
            { num: 3, label: t('bookStep3') },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`press-bounce py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                step === s.num
                  ? 'bg-[#111111] text-white border-[#C59B38] shadow-sm'
                  : 'bg-white text-[#111111]/65 border-[#111111]/10 hover:border-[#C59B38]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* CLICK 1: Rolling 12-Month Muhurat Calendar + Shift & Per-Artist View */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-[#111111]/10 shadow-[0_14px_40px_-18px_rgba(17,17,17,0.07)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <select
                value={selectedMonth}
                onChange={(e) => {
                  const nextM = e.target.value;
                  setSelectedMonth(nextM);
                  setSelectedDate(`${nextM}-18`);
                }}
                aria-label="Select Wedding Month"
                className="font-display text-sm sm:text-base font-bold text-[#111111] bg-[#F5F5F7] border border-[#111111]/10 rounded-xl px-2.5 py-1.5 cursor-pointer"
              >
                {MONTHS_2026.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <span className="text-[10px] font-semibold text-[#111111] bg-[#F5F5F7] px-2.5 py-1 rounded-full border border-[#C59B38]/40">
                ★ = Muhurat Saaya
              </span>
            </div>

            {/* Shift Selector (Morning vs Evening) */}
            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {SHIFTS.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => setSelectedShift(sh.id)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold border cursor-pointer transition ${
                    selectedShift === sh.id
                      ? 'bg-[#111111] text-[#C59B38] border-[#C59B38]'
                      : 'bg-[#F5F5F7] text-[#111111]/65 border-[#111111]/10'
                  }`}
                >
                  {sh.label}
                </button>
              ))}
            </div>

            {/* Per-Artist Filter Selector */}
            <div className="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-[#111111]/8">
              {['Mini Jain', 'Riya Sen', 'Neha Kapoor', 'Simran Verma', 'Arjun Mehta'].map((aName) => (
                <button
                  key={aName}
                  type="button"
                  onClick={() => setLocalArtist(aName)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer transition ${
                    activeArtist === aName
                      ? 'bg-[#111111] text-[#C59B38] border-[#111111]'
                      : 'bg-[#F5F5F7] text-[#111111]/65 border-[#111111]/10 hover:border-[#C59B38]'
                  }`}
                >
                  {aName}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-[#111111]/45 mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {dates.map((d) => {
                const isSelected = selectedDate === d.date_str;
                const isLocked = d.status === 'locked';
                const isHold = d.status === 'hold';
                const isArtistLeave = Boolean(d.artistLeave) || activeArtistLeaves.includes(d.date_str);
                const isMuhurat = Boolean(d.isMuhurat);
                return (
                  <button
                    key={d.date_str}
                    type="button"
                    onClick={() => {
                      if (isArtistLeave && !isLocked) {
                        setErrorMsg(`${activeArtist} is on scheduled leave on ${d.date_str} — choose another date or switch artist.`);
                        return;
                      }
                      handleDateClick(d);
                    }}
                    title={
                      isArtistLeave
                        ? `${activeArtist} Leave / Off`
                        : isLocked
                        ? `Booked: ${d.bride_name || 'Locked'} (Tap to join Waitlist)`
                        : isHold
                        ? `48-Hr Hold`
                        : `${activeArtist} Available${isMuhurat ? ' · Auspicious Muhurat Saaya' : ''}`
                    }
                    className={`press-bounce relative h-10 rounded-xl text-xs font-bold flex flex-col items-center justify-center border transition cursor-pointer ${
                      isArtistLeave
                        ? 'bg-[#F5F5F7] text-[#111111]/25 border-[#111111]/8 line-through'
                        : isLocked
                        ? 'bg-[#111111] text-white/85 border-[#111111]'
                        : isHold
                        ? 'bg-[#C59B38]/15 text-[#111111] border-[#C59B38]'
                        : 'bg-white text-[#111111] border-[#111111]/12 hover:border-[#C59B38]'
                    } ${isSelected ? 'ring-2 ring-[#C59B38] gold-ring-pulse -translate-y-0.5 shadow-md' : ''}`}
                  >
                    <span>{d.day_num}</span>
                    {isLocked ? (
                      <CssLock className="scale-[0.6] -mt-0.5 text-[#C59B38]" />
                    ) : (
                      isMuhurat && <span className="text-[8px] leading-none text-[#C59B38]">★</span>
                    )}
                  </button>
                );
              })}
            </div>

            {waitlistTargetDate && (
              <div className="mt-4 rounded-2xl bg-[#F5F5F7] border border-[#C59B38] p-3 text-xs space-y-2">
                <div className="font-bold text-[#111111]">
                  {formatDayMonthLabel(waitlistTargetDate.date_str)} is currently Locked ({waitlistTargetDate.bride_name})
                </div>
                <p className="text-[11px] text-[#111111]/65">
                  Join Waitlist: if any hold releases, WhatsApp alerts you first!
                </p>
                <button
                  type="button"
                  onClick={handleJoinWaitlist}
                  disabled={waitlistJoined}
                  className="press-bounce w-full py-2 rounded-full bg-[#111111] text-white font-bold text-[11px] cursor-pointer disabled:bg-[#C59B38] disabled:text-[#111111]"
                >
                  {waitlistJoined ? 'Added to Waitlist!' : `Join Waitlist for ${formatDayMonthLabel(waitlistTargetDate.date_str)}`}
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-[#111111]/8 text-[11px] text-[#111111]/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#111111]/30" /> Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" /> Booked Lock
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C59B38]" /> 48-Hr Hold
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#111111]/25" /> Artist Leave
              </span>
            </div>
            <div className="mt-3 rounded-xl bg-[#F5F5F7] border border-[#111111]/10 px-3 py-2 text-[10px] text-[#111111]/65">
              <strong className="text-[#111111]">Team Backup Guarantee:</strong> If {activeArtist} has an unforeseen emergency, a Mini Jain-certified director steps in at ₹0 extra cost.
            </div>
          </div>

          {/* CLICK 2: Package Select */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-[#111111]/10 shadow-[0_14px_40px_-18px_rgba(17,17,17,0.07)] flex flex-col justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-[#111111] mb-3">Select Package</h3>
              <div className="space-y-2">
                {PACKAGES.map((pkg) => {
                  const active = selectedPkg.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setSelectedPkg(pkg);
                        setStep(3);
                      }}
                      className={`press-bounce w-full text-left p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                        active
                          ? 'border-[#C59B38] bg-[#111111] text-white shadow-sm'
                          : 'border-[#111111]/10 bg-[#F5F5F7] text-[#111111] hover:border-[#C59B38]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">{pkg.name}</div>
                        <div className={`text-[10px] ${active ? 'text-white/70' : 'text-[#111111]/55'}`}>
                          {pkg.duration} · {pkg.tag}
                        </div>
                      </div>
                      <div className={`font-display text-sm font-bold ${active ? 'text-[#C59B38]' : 'text-[#111111]'}`}>
                        ₹{pkg.price.toLocaleString('en-IN')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#111111]/8">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#111111]/55 mb-1.5">
                Venue City (Outstation Travel Clear)
              </label>
              <select
                value={cityObj.city}
                onChange={(e) => setCityObj(CITY_TRAVEL.find((c) => c.city === e.target.value) || CITY_TRAVEL[0])}
                className="w-full px-3 py-2 rounded-xl border border-[#111111]/10 bg-[#F5F5F7] text-xs font-semibold"
              >
                {CITY_TRAVEL.map((c) => (
                  <option key={c.city} value={c.city}>
                    {c.city} ({c.charge === 0 ? 'No Travel Charge' : `+₹${c.charge.toLocaleString('en-IN')} Travel`})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* CLICK 3: Payment & Instant Lock */}
          <div className="lg:col-span-3 bg-[#111111] text-white rounded-3xl p-5 border border-[#C59B38]/40 shadow-xl flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-[11px] uppercase tracking-widest text-[#C59B38]">Click 3 · Instant Lock</div>
              <h3 className="font-display text-xl font-bold">
                {formattedDateLabel} · {selectedPkg.name}
              </h3>
              {preselectedLook?.customNote && (
                <div className="rounded-xl bg-[#C59B38]/15 border border-[#C59B38]/40 px-3 py-1.5 text-[11px] text-[#C59B38]">
                  Selected Studio Add-on: <strong className="text-white">{preselectedLook.customNote}</strong>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <input
                  type="text"
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  placeholder="Bride / Client Name"
                  aria-label="Bride or client name"
                  autoComplete="name"
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/50 focus:outline-none focus:border-[#C59B38]"
                />
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp Phone (+91 …)"
                  aria-label="WhatsApp phone number"
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/50 focus:outline-none focus:border-[#C59B38]"
                />
              </div>

              <div className="rounded-2xl bg-white/[0.05] p-3 border border-white/10 space-y-1 text-xs">
                <div className="flex justify-between text-white/75">
                  <span>Package</span>
                  <span>₹{selectedPkg.price.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white/75">
                  <span>Travel ({cityObj.city})</span>
                  <span>₹{cityObj.charge.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white font-semibold">
                  <span>Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-baseline pt-1 border-t border-white/10">
                  <span className="font-semibold text-[#C59B38]">Advance Now</span>
                  <span className="font-display text-xl font-bold text-[#C59B38]">
                    ₹{selectedPkg.advance.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {errorMsg && <p className="text-xs text-[#C59B38] bg-white/10 border border-[#C59B38]/40 p-2 rounded-lg">{errorMsg}</p>}
            </div>

            {bookingsPaused && (
              <p className="mt-4 text-xs text-[#C59B38] bg-white/10 border border-[#C59B38]/40 p-2.5 rounded-lg">
                {siteSettings.booking.closedMessage || 'Online bookings are currently paused.'}{' '}
                <a href={waLink('Hi, I would like to check bridal availability')} target="_blank" rel="noreferrer" className="underline font-semibold">
                  WhatsApp us
                </a>
              </p>
            )}
            <div className="space-y-2 mt-4">
              <button
                type="button"
                disabled={isSubmitting || bookingsPaused}
                onClick={() => handlePayAdvance('pay')}
                className="btn-shimmer w-full py-3 rounded-full bg-[#C59B38] text-[#111111] font-bold text-xs tracking-wide cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? 'Locking Date...' : `Pay Advance ₹${selectedPkg.advance.toLocaleString('en-IN')}`}
              </button>
              <button
                type="button"
                disabled={isSubmitting || bookingsPaused}
                onClick={() => handlePayAdvance('hold')}
                className="press-bounce w-full py-2 rounded-full border border-[#C59B38]/50 text-[#C59B38] text-[11px] font-semibold hover:bg-white/10 cursor-pointer"
              >
                Start 48-Hr Hold
              </button>
            </div>
          </div>
        </div>

        {/* Confirmation + Receipt PDF + Upsell Modal */}
        {confirmation && (
          <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="relative bg-white border border-[#C59B38] rounded-3xl max-w-md w-full p-6 text-center shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-center gap-3 mb-2 text-[#C59B38]">
                <CssSparkle size={18} />
                <div className="w-11 h-11 rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center shadow-lg">
                  <CssCheck />
                </div>
                <CssSparkle size={18} />
              </div>

              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                {confirmation.mode === 'hold' ? '48-Hr Hold Activated' : confirmation.paymentPending ? 'Payment Submitted · Awaiting Salon Confirmation' : 'Booking Confirmed · WhatsApp Receipt Sent'}
              </p>
              <h4 className="font-display text-xl font-bold text-[#111111] mt-1">
                {Number(confirmation.event_date.slice(-2))} {new Date(`${confirmation.event_date}T00:00:00`).toLocaleString('en-IN', { month: 'short' })} · {confirmation.package_name}, {confirmation.city}
              </h4>

              <div className="mt-3 bg-[#F5F5F7] rounded-2xl p-4 border border-[#111111]/10 text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#111111]/55">Receipt ID</span>
                  <span className="font-mono font-bold text-[#111111]">{confirmation.receiptCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#111111]/55">Artist Assigned</span>
                  <span className="font-semibold">{confirmation.artist_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#111111]/55">Total (incl. Travel)</span>
                  <span className="font-bold">₹{Number(confirmation.total_price).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#111111]/55">Balance Due (D-Day)</span>
                  <span className="font-bold text-[#111111]">
                    ₹{Math.max(0, Number(confirmation.total_price) - Number(confirmation.advance_amount || selectedPkg.advance)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#111111]/55">Reporting Shift</span>
                  <span className="font-semibold">{selectedShift === 'Morning' ? '5:30 AM Morning' : '2:00 PM Evening'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#111111]/55">Status</span>
                  <span className="font-bold text-[#C59B38] inline-flex items-center gap-1">
                    <CssLock className="scale-75" /> {confirmation.mode === 'hold' ? '48-Hr Hold' : confirmation.paymentPending ? 'Pending Salon Confirmation' : 'Date Locked'}
                  </span>
                </div>
              </div>

              {/* Upsell Bot */}
              <div className="mt-4 rounded-2xl bg-[#F5F5F7] border border-[#C59B38]/40 p-3.5 text-left">
                <div className="text-[10px] uppercase tracking-wider font-bold text-[#111111] mb-2">
                  Zovi Upsell Assistant · Add Before D-Day?
                </div>
                <div className="space-y-2">
                  {[
                    { name: 'Pre-Bridal Hydra Facial', price: 1499 },
                    { name: 'Saree / Dupatta Draping Artist', price: 1200 },
                  ].map((up) => {
                    const added = upsellAdded.includes(up.name);
                    return (
                      <div key={up.name} className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-[#111111]/8">
                        <span>
                          {up.name} <strong className="text-[#C59B38]">+₹{up.price}</strong>
                        </span>
                        <button
                          type="button"
                          disabled={added}
                          onClick={() => handleAddUpsell(up.name, up.price)}
                          className="px-2.5 py-1 rounded-full bg-[#111111] text-white text-[10px] font-bold cursor-pointer disabled:bg-[#C59B38] disabled:text-[#111111]"
                        >
                          {added ? 'Added' : 'Add'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => openBridalReceiptPrint(confirmation, selectedShift)}
                  className="press-bounce flex-1 py-2.5 rounded-full border border-[#111111] text-[#111111] font-bold text-xs cursor-pointer"
                >
                  Download Receipt PDF
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="btn-shimmer flex-1 py-2.5 rounded-full bg-[#111111] text-white border border-[#C59B38]/40 font-bold text-xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
