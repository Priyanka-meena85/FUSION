import React, { useEffect, useState } from 'react';
import { FALLBACK_JOURNEY_STEPS } from '../data/salonData';
import { safeJsonFetch } from '../utils/api';
import { CssCheck, CssPhone, CssSparkle, CssStar } from './CssIcons';

export default function BridalJourney({ onJourneyUpdate }) {
  const [steps, setSteps] = useState(FALLBACK_JOURNEY_STEPS);
  const [latestBooking, setLatestBooking] = useState(null);
  const [prepForm, setPrepForm] = useState({
    lehenga_colour: 'Deep Red Velvet',
    blouse_note: 'Gold Zardosi Sweetheart Neck',
    jewellery: 'Kundan + Polki Matha Patti',
    lens_needed: 'Hazel Soft Lens',
    extension_needed: 'Yes — 24 inch Volume',
  });
  const [prepSaved, setPrepSaved] = useState(false);
  const todayIso = new Date().toISOString().slice(0, 10);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-26');
  const [rescheduleMsg, setRescheduleMsg] = useState('');
  const [celebrateDDay, setCelebrateDDay] = useState(false);
  const [otpPhone, setOtpPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpNotice, setOtpNotice] = useState('');
  const [patchConsent, setPatchConsent] = useState(false);
  const [balancePaid, setBalancePaid] = useState(false);

  const handleSettleBalance = async () => {
    if (!latestBooking || balancePaid) return;
    try {
      const { res, data } = await safeJsonFetch(`/api/bookings/${latestBooking.id}/settle-balance`, {
        method: 'POST',
      });
      if (res.ok && data?.booking) {
        setLatestBooking(data.booking);
      }
      setBalancePaid(true);
    } catch {
      setBalancePaid(true);
    }
  };

  const handleRequestOtp = async () => {
    setOtpNotice('');
    if (otpPhone.replace(/\D/g, '').length < 10) {
      setOtpNotice('Enter your 10-digit WhatsApp number first.');
      return;
    }
    try {
      const res = await fetch('/api/portal/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone: otpPhone }),
      });
      const d = await res.json();
      if (!res.ok) {
        setOtpNotice(d.error || 'Could not send OTP.');
        return;
      }
      setOtpSent(true);
      setOtpNotice(d.devOtp ? `OTP sent! (Dev code: ${d.devOtp})` : d.message);
    } catch {
      setOtpNotice('Unable to reach server.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpNotice('');
    try {
      const res = await fetch('/api/portal/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone: otpPhone, otp: otpCode }),
      });
      const d = await res.json();
      if (!res.ok) {
        setOtpNotice(d.error || 'OTP verification failed.');
        return;
      }
      setOtpSent(false);
      setOtpCode('');
      setOtpNotice('Portal unlocked!');
      loadJourney();
    } catch {
      setOtpNotice('Verification error.');
    }
  };

  const getBookingHeaders = () => ({
    'Content-Type': 'application/json',
  });

  const loadJourney = () => {
    fetch('/api/journey', { headers: getBookingHeaders(), credentials: 'include' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data?.steps?.length) setSteps(data.steps);
        if (data?.prepForm) setPrepForm(data.prepForm);
        if (data?.latestBooking) setLatestBooking(data.latestBooking);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadJourney();
  }, []);

  const completedCount = steps.filter((s) => s.completed).length;
  const percent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const toggleStep = async (step) => {
    const nextVal = step.completed ? 0 : 1;
    setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, completed: nextVal } : s)));
    if (step.day_label === 'D-Day' && nextVal === 1) {
      setCelebrateDDay(true);
      setTimeout(() => setCelebrateDDay(false), 2200);
    }
    try {
      await fetch(`/api/journey/${step.id}`, {
        method: 'PATCH',
        headers: getBookingHeaders(),
        credentials: 'include',
        body: JSON.stringify({ completed: Boolean(nextVal) }),
      });
    } catch {
      // ignore
    }
  };

  const handleSavePrep = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/prep-form', {
      method: 'POST',
      headers: getBookingHeaders(),
      credentials: 'include',
      body: JSON.stringify(prepForm),
    });
    if (res.ok) {
      setPrepSaved(true);
      setTimeout(() => setPrepSaved(false), 2500);
    }
  };

  const handleReschedule = async () => {
    if (!latestBooking) return;
    const res = await fetch(`/api/bookings/${latestBooking.id}/reschedule`, {
      method: 'POST',
      headers: getBookingHeaders(),
      credentials: 'include',
      body: JSON.stringify({ new_date: rescheduleDate }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRescheduleMsg(data.error || 'Could not reschedule');
    } else {
      setRescheduleMsg(`Rescheduled to ${rescheduleDate} (Free 1-time change used)`);
      setLatestBooking(data.booking);
      if (onJourneyUpdate) onJourneyUpdate();
    }
  };

  return (
    <section id="journey" className="reveal-section py-16 sm:py-20 px-4 bg-[#111111] text-white border-y border-white/10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C59B38] bg-white/5 px-4 py-1.5 rounded-full border border-[#C59B38]/35">
            <CssSparkle size={10} /> Bride Personal Dashboard &amp; Prep
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold mt-3 text-white">
            My Bridal Journey &amp; Personal Portal
          </h2>
          <p className="text-sm text-white/70 mt-1.5">
            Track your D-30 to D+1 reminders, submit your Outfit &amp; Jewellery form, or reschedule 1-time without calling.
          </p>
        </div>

        {/* Cross-Device OTP Bride Portal Access */}
        {!latestBooking && (
          <div className="mb-8 rounded-3xl bg-white/5 border border-[#C59B38]/40 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                Cross-Device Bride Portal Login
              </div>
              <p className="text-xs text-white/75 mt-1">
                Already booked? Unlock your personal D-30 timeline, prep form &amp; reschedule portal using your WhatsApp phone + OTP.
              </p>
              {otpNotice && <p className="text-[11px] text-[#C59B38] mt-1">{otpNotice}</p>}
            </div>

            <form onSubmit={handleVerifyOtp} className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                aria-label="WhatsApp phone number"
                value={otpPhone}
                onChange={(e) => setOtpPhone(e.target.value)}
                placeholder="WhatsApp Phone"
                className="px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-xs text-white w-36"
              />
              {!otpSent ? (
                <button
                  type="button"
                  onClick={handleRequestOtp}
                  className="press-bounce px-4 py-2 rounded-xl bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
                >
                  Send OTP
                </button>
              ) : (
                <>
                  <input
                    type="text"
                    maxLength={4}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="4-digit OTP"
                    className="px-3 py-2 rounded-xl bg-black/50 border border-[#C59B38] text-xs text-white w-24 text-center font-mono"
                  />
                  <button
                    type="submit"
                    className="press-bounce px-4 py-2 rounded-xl bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
                  >
                    Unlock Portal
                  </button>
                </>
              )}
            </form>
          </div>
        )}

        {/* Bride Personal Dashboard + Reschedule */}
        {latestBooking && (
          <div className="mb-8 rounded-3xl bg-white/[0.04] border border-[#C59B38]/40 p-5 grid md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7 space-y-1.5">
              <div className="text-[11px] uppercase tracking-widest text-[#C59B38] font-bold">
                Active Booking · Receipt {latestBooking.receipt_code}
              </div>
              <h3 className="font-display text-xl font-bold">
                {latestBooking.customer_name} — {latestBooking.event_date} ({latestBooking.package_name})
              </h3>
              <p className="text-xs text-white/80 flex flex-wrap items-center gap-3">
                <span>Artist: <strong>{latestBooking.artist_name}</strong></span>
                <span className="inline-flex items-center gap-1 text-[#C59B38]">
                  <CssPhone /> +91 98290 44100
                </span>
                <span>Advance Paid: ₹{Number(latestBooking.advance_amount).toLocaleString('en-IN')}</span>
              </p>
            </div>

            <div className="md:col-span-5 bg-white/5 rounded-2xl p-3.5 border border-white/10 space-y-2">
              <label className="block text-[10px] uppercase tracking-wider text-[#C59B38] font-bold">
                1-Time Free Reschedule (No Call Needed)
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={rescheduleDate}
                  min={todayIso}
                  max="2027-12-31"
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/20 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleReschedule}
                  className="press-bounce px-3.5 py-1.5 rounded-xl bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
                >
                  Change Date
                </button>
              </div>
              {rescheduleMsg && <p className="text-[11px] text-[#C59B38]">{rescheduleMsg}</p>}
            </div>
          </div>
        )}

        {/* Gamified Progress Bar */}
        <div className="bg-white/[0.04] border border-white/15 rounded-2xl p-4 mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#C59B38] uppercase tracking-wider">Bridal Readiness</span>
            <span>{percent}% Complete</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C59B38] transition-all duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {celebrateDDay && (
          <div className="mb-6 rounded-2xl bg-[#C59B38] text-[#111111] p-4 text-center font-display font-bold text-lg shadow-xl flex items-center justify-center gap-3">
            <CssSparkle size={18} />
            <span>Bride Ready! Wishing You a Magical Wedding Day!</span>
            <CssSparkle size={18} />
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Timeline Steps */}
          <div className="lg:col-span-7 relative pl-5 space-y-3 before:content-[''] before:absolute before:left-1.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#C59B38]/40">
            {steps.map((step) => {
              const done = Boolean(step.completed);
              return (
                <div
                  key={step.id}
                  onClick={() => toggleStep(step)}
                  className={`press-bounce relative cursor-pointer rounded-2xl p-4 border transition flex items-start justify-between gap-4 ${
                    done
                      ? 'bg-white/10 border-[#C59B38] shadow-[0_0_24px_rgba(197,155,56,0.2)]'
                      : 'bg-white/[0.04] border-white/15 hover:border-[#C59B38]/60'
                  }`}
                >
                  <span
                    className={`absolute -left-[19px] top-6 w-2.5 h-2.5 rounded-full border ${
                      done ? 'bg-[#C59B38] border-white' : 'bg-white/30 border-[#C59B38]'
                    }`}
                  />
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                        done ? 'bg-[#C59B38] border-[#C59B38] text-[#111111]' : 'border-[#C59B38]/60'
                      }`}
                    >
                      {done && <CssCheck />}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-[#C59B38] border border-[#C59B38]/40">
                          {step.day_label}
                        </span>
                        <h3 className={`font-display text-base font-bold ${done ? 'text-[#C59B38]' : 'text-white'}`}>
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-xs text-white/80 mt-0.5">{step.subtitle}</p>
                      <p className="text-[11px] text-white/60 mt-1">{step.detail}</p>
                    </div>
                  </div>
                  <CssStar
                    size={15}
                    filled={done}
                    className={done ? 'text-[#C59B38] shrink-0' : 'text-white/40 shrink-0'}
                  />
                </div>
              );
            })}
          </div>

          {/* Outfit + Jewellery Form & D-Day Checklist */}
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleSavePrep}
              className="rounded-3xl bg-white/[0.04] border border-white/15 p-5 space-y-3"
            >
              <div className="text-[11px] uppercase tracking-widest text-[#C59B38] font-bold">
                Outfit + Jewellery Prep Form
              </div>
              <p className="text-[11px] text-white/70">
                So your artist plans your exact eye, lip &amp; hair setting before D-Day.
              </p>
              <input
                type="text"
                value={prepForm.lehenga_colour}
                onChange={(e) => setPrepForm({ ...prepForm, lehenga_colour: e.target.value })}
                placeholder="Lehenga Colour"
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
              />
              <input
                type="text"
                value={prepForm.jewellery}
                onChange={(e) => setPrepForm({ ...prepForm, jewellery: e.target.value })}
                placeholder="Jewellery (Kundan / Polki / Gold)"
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={prepForm.lens_needed}
                  onChange={(e) => setPrepForm({ ...prepForm, lens_needed: e.target.value })}
                  placeholder="Contact Lens"
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
                />
                <input
                  type="text"
                  value={prepForm.extension_needed}
                  onChange={(e) => setPrepForm({ ...prepForm, extension_needed: e.target.value })}
                  placeholder="Hair Extension"
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="btn-shimmer w-full py-2.5 rounded-full bg-[#C59B38] text-[#111111] font-bold text-xs cursor-pointer"
              >
                {prepSaved ? 'Saved for Your Artist!' : 'Save Outfit & Jewellery Details'}
              </button>
            </form>

            {/* D-Day Checklist + D+1 Thank You */}
            <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-5 space-y-3 text-xs">
              <div className="font-display text-base font-bold text-[#C59B38]">
                D-Day Bag Checklist (Reporting 5:30 AM)
              </div>
              <ul className="space-y-1.5 text-white/80">
                <li>• Button-down shirt for makeup session (no pullover)</li>
                <li>• Double-sided fashion tape, safety pins &amp; lens solution</li>
                <li>• Freshly steamed double dupatta &amp; blouse</li>
              </ul>
              <div className="pt-3 border-t border-white/10 text-[11px] text-[#C59B38]">
                <strong>D+1 Auto Thank You:</strong> &ldquo;Thank you Priya! Share your glow on Google &amp; unlock ZOVI500.&rdquo;
              </div>
            </div>

            {/* Digital Skin-Patch Consent & Remaining Balance Settler */}
            <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-5 space-y-3 text-xs">
              <div className="font-display text-base font-bold text-[#C59B38]">
                Skin-Patch Consent &amp; D-Day Balance
              </div>
              <label className="flex items-start gap-2.5 cursor-pointer text-white/85">
                <input
                  type="checkbox"
                  checked={patchConsent}
                  onChange={(e) => setPatchConsent(e.target.checked)}
                  className="mt-0.5 accent-[#C59B38]"
                />
                <span>
                  I confirm I have completed / scheduled my D-15 sensitivity patch test &amp; disclosed allergies for HD/Airbrush &amp; lash adhesives.
                </span>
              </label>

              {latestBooking && (
                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase text-white/60 block">Remaining Balance</span>
                    <strong className="text-sm text-[#C59B38]">
                      ₹{balancePaid ? '0 (Settled)' : Math.max(0, Number(latestBooking.total_price) - Number(latestBooking.advance_amount)).toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <button
                    type="button"
                    disabled={balancePaid}
                    onClick={handleSettleBalance}
                    className="btn-shimmer px-4 py-2 rounded-full bg-[#C59B38] text-[#111111] font-bold text-[11px] cursor-pointer disabled:bg-white/20 disabled:text-white"
                  >
                    {balancePaid ? 'Balance Paid ✓' : 'Pay Remaining Balance'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
