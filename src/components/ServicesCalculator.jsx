import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SERVICES_DATA } from '../data/salonData';
import { openRazorpayCheckout } from '../utils/razorpayCheckout';
import { CssCheck, CssSparkle } from './CssIcons';

const TABS = ['Hair', 'Skin', 'Makeup', 'Groom'];

export default function ServicesCalculator({ onTokenBooked }) {
  const [activeTab, setActiveTab] = useState('Hair');
  const [selectedIds, setSelectedIds] = useState(['haircut', 'facial']);
  const [displayTotal, setDisplayTotal] = useState(1998);
  const [tokenReceipt, setTokenReceipt] = useState(null);
  const [tokenError, setTokenError] = useState('');
  const [isLocking, setIsLocking] = useState(false);
  const prevTotalRef = useRef(1998);
  const pendingAttemptRef = useRef(null);

  const allServices = Object.values(SERVICES_DATA).flat();
  const total = allServices
    .filter((s) => selectedIds.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);

  useEffect(() => {
    const obj = { val: prevTotalRef.current };
    gsap.to(obj, {
      val: total,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => setDisplayTotal(Math.round(obj.val)),
    });
    prevTotalRef.current = total;
  }, [total]);

  const toggleService = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLockToken = async () => {
    if (selectedIds.length === 0 || isLocking) return;
    setIsLocking(true);
    setTokenError('');
    const attemptSig = [...selectedIds].sort().join(',');
    if (!pendingAttemptRef.current || pendingAttemptRef.current.signatureKey !== attemptSig) {
      pendingAttemptRef.current = {
        signatureKey: attemptSig,
        idempotencyKey: crypto.randomUUID(),
      };
    }
    try {
      const names = allServices
        .filter((s) => selectedIds.includes(s.id))
        .map((s) => s.name)
        .join(', ');
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': pendingAttemptRef.current.idempotencyKey,
        },
        credentials: 'include',
        body: JSON.stringify({
          customer_name: 'Salon Walk-in Client',
          phone: '+91 98290 11223',
          city: 'Ajmer',
          event_date: '2026-02-20',
          package_name: `Daily Salon (${selectedIds.length} Services)`,
          service_ids: selectedIds,
          makeup_type: names,
          mode: 'token',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTokenError(data.error || 'Could not initiate token booking.');
        return;
      }

      const rzpResponse = await openRazorpayCheckout({
        payment: data.payment,
        description: '₹199 Daily Salon Slot Token',
        prefill: { name: 'Salon Walk-in Client', contact: '+91 98290 11223' },
      });

      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          booking_id: data.booking.id,
          orderId: rzpResponse.razorpay_order_id,
          paymentId: rzpResponse.razorpay_payment_id,
          signature: rzpResponse.razorpay_signature,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setTokenError(verifyData.error || 'Token payment verification failed.');
        return;
      }
      pendingAttemptRef.current = null;
      setTokenReceipt(verifyData.receiptCode);
      if (onTokenBooked) onTokenBooked();
    } catch (err) {
      setTokenError(err?.message || 'Token checkout cancelled or failed.');
    } finally {
      setIsLocking(false);
    }
  };

  return (
    <section id="services" className="reveal-section py-16 sm:py-20 px-4 bg-white">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E1B2B] bg-[#FDFBF7] px-4 py-1.5 rounded-full border border-[#C9A227]/35">
            <CssSparkle size={10} className="text-[#C9A227]" /> Transparent Ajmer Rate Card
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Services + Live Price Calculator
          </h2>
          <p className="text-sm text-stone-600 mt-1.5">
            Select your services for instant transparent pricing. Lock your salon slot with a ₹199 token.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-7">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`press-bounce px-5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                activeTab === tab
                  ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                  : 'bg-[#FDFBF7] text-stone-700 border-stone-200 hover:border-[#C9A227]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-12 gap-6 items-start">
          {/* Checkboxes List */}
          <div className="md:col-span-7 space-y-3">
            {SERVICES_DATA[activeTab].map((service) => {
              const checked = selectedIds.includes(service.id);
              return (
                <div
                  key={service.id}
                  onClick={() => toggleService(service.id)}
                  className={`press-bounce cursor-pointer rounded-2xl p-4 border transition flex items-center justify-between ${
                    checked
                      ? 'bg-[#FDFBF7] border-[#C9A227] shadow-[0_12px_28px_-14px_rgba(201,162,39,0.35)] -translate-y-0.5'
                      : 'bg-white border-stone-200 hover:border-[#C9A227]/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition ${
                        checked
                          ? 'bg-[#111111] border-[#111111] text-[#F3DF98]'
                          : 'border-stone-300'
                      }`}
                    >
                      {checked && <CssCheck />}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-[#111111]">{service.name}</div>
                      <div className="text-[11px] text-stone-500">Duration: {service.duration}</div>
                    </div>
                  </div>
                  <div className="font-display text-lg font-bold text-[#9E1B2B]">
                    ₹{service.price.toLocaleString('en-IN')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Total Card */}
          <div className="md:col-span-5 bg-[#111111] text-[#FDFBF7] rounded-3xl p-6 border border-[#C9A227]/40 shadow-xl">
            <div className="text-[11px] uppercase tracking-widest text-[#F5E08E]">
              Selected Services ({selectedIds.length})
            </div>
            <div className="mt-3 max-h-36 overflow-y-auto space-y-1.5 text-xs text-[#FFF8F0]/80">
              {selectedIds.length === 0 ? (
                <p className="text-white/50">Tap any service on the left to calculate.</p>
              ) : (
                allServices
                  .filter((s) => selectedIds.includes(s.id))
                  .map((s) => (
                    <div key={s.id} className="flex justify-between">
                      <span>{s.name}</span>
                      <span className="text-[#F5E08E]">₹{s.price}</span>
                    </div>
                  ))
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-[#D4AF37]/30 flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-wider text-[#FFF8F0]/75">Estimated Total</span>
              <span className="font-display text-3xl font-bold text-[#F5E08E]">
                ₹{displayTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={handleLockToken}
              className="btn-shimmer mt-5 w-full py-3.5 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F5E08E] to-[#D4AF37] text-[#121212] font-bold text-xs tracking-wide cursor-pointer disabled:opacity-50"
            >
              {tokenReceipt ? 'Slot Locked!' : 'Lock Slot With ₹199 Token'}
            </button>

            {tokenError && (
              <p className="mt-3 text-xs text-red-300 bg-red-950/60 border border-red-400/40 rounded-xl p-2.5">
                {tokenError}
              </p>
            )}

            {tokenReceipt && (
              <div className="mt-3 rounded-xl bg-emerald-950/80 border border-emerald-400/50 p-3 text-xs text-emerald-200 flex items-center justify-between">
                <span>Slot Locked! Token Receipt:</span>
                <span className="font-mono font-bold text-white">{tokenReceipt}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
