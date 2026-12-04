import React, { useState } from 'react';
import { CssCheck, CssCrown, CssSparkle } from './CssIcons';

export default function LoyaltyMembership() {
  const [joinedPack, setJoinedPack] = useState(null);
  const [bdayDate, setBdayDate] = useState('1998-05-14');
  const [bdaySaved, setBdaySaved] = useState(false);
  const [giftAmount, setGiftAmount] = useState(2000);
  const [giftCode, setGiftCode] = useState('');

  return (
    <section className="reveal-section py-16 px-4 bg-white">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-[#F5F5F7] px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssCrown className="text-[#C59B38]" /> Membership, Loyalty &amp; Policies
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Repeat Glow Packs &amp; Transparent Policies
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Membership Pack 1 */}
          <div className="rounded-3xl bg-[#F5F5F7] p-6 border border-[#111111]/10 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#111111] bg-white px-2.5 py-1 rounded-full border border-[#111111]/10">
                Most Popular Pack
              </span>
              <h3 className="font-display text-xl font-bold mt-3 text-[#111111]">Hair Spa 4 + 1 Free</h3>
              <p className="text-xs text-[#111111]/60 mt-1.5">
                5 Moroccan Keratin Hair Spa sessions valid for 6 months. Save ₹999 instantly.
              </p>
              <div className="font-display text-2xl font-bold text-[#C59B38] mt-4">₹3,996</div>
            </div>
            <button
              type="button"
              onClick={() => setJoinedPack('Hair Spa 4+1 Free')}
              className="btn-shimmer mt-5 w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/40 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {joinedPack === 'Hair Spa 4+1 Free' ? 'Pack Activated!' : 'Activate Hair Spa Pack'}
            </button>
          </div>

          {/* Membership Pack 2 */}
          <div className="rounded-3xl bg-[#F5F5F7] p-6 border border-[#111111]/10 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#111111] bg-white px-2.5 py-1 rounded-full border border-[#111111]/10">
                Pre-Bridal Monthly
              </span>
              <h3 className="font-display text-xl font-bold mt-3 text-[#111111]">Hydra-Glow Facial Club</h3>
              <p className="text-xs text-[#111111]/60 mt-1.5">
                4 Monthly Hydra-Glow Facials + Free Eyebrow &amp; Upper Lip every visit.
              </p>
              <div className="font-display text-2xl font-bold text-[#C59B38] mt-4">₹4,999</div>
            </div>
            <button
              type="button"
              onClick={() => setJoinedPack('Hydra-Glow Facial Club')}
              className="btn-shimmer mt-5 w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/40 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {joinedPack === 'Hydra-Glow Facial Club' ? 'Pack Activated!' : 'Join Facial Club'}
            </button>
          </div>

          {/* Birthday / Anniversary Auto-Offer */}
          <div className="rounded-3xl bg-[#111111] text-white p-6 border border-[#C59B38]/45 shadow-lg flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold text-[#C59B38]">
                <CssSparkle size={10} /> Birthday &amp; Anniversary Auto-Gift
              </span>
              <h3 className="font-display text-xl font-bold mt-2">Flat 20% OFF on Facial</h3>
              <p className="text-xs text-white/75 mt-1.5">
                Save your special date. Fusion sends your automated WhatsApp birthday gift voucher every year!
              </p>
              <input
                type="date"
                value={bdayDate}
                onChange={(e) => setBdayDate(e.target.value)}
                className="mt-3 w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => setBdaySaved(true)}
              className="press-bounce mt-4 w-full py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
            >
              {bdaySaved ? '20% Gift Scheduled on WhatsApp!' : 'Save Special Date'}
            </button>
          </div>
        </div>

        {/* Cancel / Refund Policy Clear */}
        <div className="rounded-2xl bg-[#F5F5F7] border border-[#111111]/10 p-5">
          <h4 className="font-display text-base font-bold text-[#111111] mb-2.5">
            Clear Booking, Reschedule &amp; Cancellation Policy
          </h4>
          <div className="grid sm:grid-cols-3 gap-3 text-xs text-[#111111]/80">
            <div className="flex items-start gap-2">
              <span className="text-[#C59B38] mt-0.5"><CssCheck /></span>
              <span><strong>48-Hr Hold Rule:</strong> Unpaid holds auto-release after 48 hours and notify waitlisted brides.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#C59B38] mt-0.5"><CssCheck /></span>
              <span><strong>1 Free Reschedule:</strong> Change your wedding date once free of cost up to 7 days before the event.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#C59B38] mt-0.5"><CssCheck /></span>
              <span><strong>Advance Policy:</strong> ₹10,000 bridal advance &amp; ₹199 daily token are non-refundable upon cancellation.</span>
            </div>
          </div>
        </div>

        {/* Digital Fusion Gift Voucher */}
        <div className="rounded-3xl bg-[#111111] text-white p-6 border border-[#C59B38]/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
              Digital Gift Card · Instant WhatsApp Delivery
            </span>
            <h3 className="font-display text-xl font-bold">Gift a Fusion Glow Voucher</h3>
            <p className="text-xs text-white/75">
              Redeemable across Hydra Facials, Hair Spa, Gel Nails &amp; Bridal packages at Naka Madar, Ajmer.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {[2000, 5000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setGiftAmount(amt)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                  giftAmount === amt ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]' : 'bg-white/5 text-white border-white/20'
                }`}
              >
                ₹{amt.toLocaleString('en-IN')}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setGiftCode(`GIFT-${giftAmount}-${Math.floor(100 + Math.random() * 900)}`)}
              className="btn-shimmer px-5 py-2 rounded-full bg-white text-[#111111] border border-[#C59B38]/60 text-xs font-bold cursor-pointer"
            >
              {giftCode ? `Issued: ${giftCode}` : `Issue ₹${giftAmount.toLocaleString('en-IN')} Voucher`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
