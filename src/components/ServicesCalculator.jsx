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
  const defaultTokenDate = new Date(Date.now() + 86400 * 1000).toISOString().slice(0, 10);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [visitDate, setVisitDate] = useState(defaultTokenDate);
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
    if (clientName.trim().length < 2) {
      setTokenError('Please enter your name before locking the ₹199 slot token.');
      return;
    }
    if (clientPhone.replace(/\D/g, '').length < 10) {
      setTokenError('Please enter a valid 10-digit WhatsApp phone number.');
      return;
    }
    setIsLocking(true);
    setTokenError('');
    const attemptSig = `${clientName.trim()}|${clientPhone.trim()}|${visitDate}|${[...selectedIds].sort().join(',')}`;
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
          customer_name: clientName.trim(),
          phone: clientPhone.trim(),
          city: 'Ajmer',
          event_date: visitDate || defaultTokenDate,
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
        prefill: { name: clientName.trim(), contact: clientPhone.trim() },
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
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-[#F5F5F7] px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} className="text-[#C59B38]" /> Transparent Ajmer Rate Card
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Services + Live Price Calculator
          </h2>
          <p className="text-sm text-[#111111]/60 mt-1.5">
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
                  ? 'bg-[#111111] text-white border-[#C59B38] shadow-sm'
                  : 'bg-[#F5F5F7] text-[#111111]/75 border-[#111111]/10 hover:border-[#C59B38]'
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
                      ? 'bg-[#F5F5F7] border-[#C59B38] shadow-[0_12px_28px_-14px_rgba(197,155,56,0.28)] -translate-y-0.5'
                      : 'bg-white border-[#111111]/10 hover:border-[#C59B38]/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition ${
                        checked
                          ? 'bg-[#111111] border-[#111111] text-[#C59B38]'
                          : 'border-[#111111]/25'
                      }`}
                    >
                      {checked && <CssCheck />}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-[#111111]">{service.name}</div>
                      <div className="text-[11px] text-[#111111]/55">Duration: {service.duration}</div>
                    </div>
                  </div>
                  <div className="font-display text-lg font-bold text-[#111111]">
                    ₹{service.price.toLocaleString('en-IN')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Total Card */}
          <div className="md:col-span-5 bg-[#111111] text-white rounded-3xl p-6 border border-[#C59B38]/40 shadow-xl">
            <div className="text-[11px] uppercase tracking-widest text-[#C59B38]">
              Selected Services ({selectedIds.length})
            </div>
            <div className="mt-3 max-h-36 overflow-y-auto space-y-1.5 text-xs text-white/80">
              {selectedIds.length === 0 ? (
                <p className="text-white/50">Tap any service on the left to calculate.</p>
              ) : (
                allServices
                  .filter((s) => selectedIds.includes(s.id))
                  .map((s) => (
                    <div key={s.id} className="flex justify-between">
                      <span>{s.name}</span>
                      <span className="text-[#C59B38]">₹{s.price}</span>
                    </div>
                  ))
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-white/15 flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-wider text-white/75">Estimated Total</span>
              <span className="font-display text-3xl font-bold text-[#C59B38]">
                ₹{displayTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/45 focus:outline-none focus:border-[#C59B38]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="WhatsApp (+91...)"
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/45 focus:outline-none focus:border-[#C59B38]"
                />
                <input
                  type="date"
                  value={visitDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white focus:outline-none focus:border-[#C59B38]"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={selectedIds.length === 0 || isLocking}
              onClick={handleLockToken}
              className="btn-shimmer mt-4 w-full py-3.5 rounded-full bg-[#C59B38] text-[#111111] font-bold text-xs tracking-wide cursor-pointer disabled:opacity-50"
            >
              {isLocking ? 'Locking Token...' : tokenReceipt ? 'Slot Locked!' : 'Lock Slot With ₹199 Token'}
            </button>

            {tokenError && (
              <p className="mt-3 text-xs text-[#C59B38] bg-white/10 border border-[#C59B38]/40 rounded-xl p-2.5">
                {tokenError}
              </p>
            )}

            {tokenReceipt && (
              <div className="mt-3 rounded-xl bg-white/10 border border-[#C59B38]/50 p-3 text-xs text-[#C59B38] flex items-center justify-between">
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
