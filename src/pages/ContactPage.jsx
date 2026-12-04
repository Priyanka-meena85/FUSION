import React from 'react';
import { Link } from 'react-router-dom';
import LoyaltyMembership from '../components/LoyaltyMembership';
import FaqSection from '../components/FaqSection';
import { CssClock, CssPin, CssPhone, CssSparkle } from '../components/CssIcons';

export default function ContactPage() {
  return (
    <div className="bg-[#FDFBF7]">
      <section className="py-14 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <div className="flex items-center justify-center gap-2 text-[11px] text-stone-500">
            <Link to="/" className="hover:text-[#111111] transition">Home</Link>
            <span>/</span>
            <span className="text-[#9E1B2B] font-semibold">Contact &amp; Directions</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E1B2B] bg-white px-4 py-1.5 rounded-full border border-[#C9A227]/35">
            <CssSparkle size={10} className="text-[#C9A227]" /> Visit Fusion Salon, Ajmer
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#111111]">
            Naka Madar, Near Jain Mandir
          </h1>
          <p className="text-sm text-stone-600 max-w-xl mx-auto">
            Open 7 days a week from 10:00 AM to 8:30 PM. Walk in for a Magical Mirror bridal trial or book online in 3 clicks.
          </p>

          <div className="rounded-3xl overflow-hidden border border-stone-200 shadow-sm h-64 sm:h-80">
            <img
              src="/images/salon-interior.jpg"
              alt="Fusion Salon Luxury White Interior Ajmer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-2 text-left">
            <div className="rounded-2xl bg-white p-5 border border-stone-200 shadow-xs">
              <div className="text-[#9E1B2B] mb-2"><CssPin /></div>
              <div className="font-display font-bold text-base">Address</div>
              <p className="text-xs text-stone-600 mt-1">Naka Madar, Ajmer, Near Jain Mandir, Rajasthan</p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-stone-200 shadow-xs">
              <div className="text-[#9E1B2B] mb-2"><CssClock /></div>
              <div className="font-display font-bold text-base">Salon Hours</div>
              <p className="text-xs text-stone-600 mt-1">10:00 AM – 8:30 PM · Open All 7 Days</p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-stone-200 shadow-xs">
              <div className="text-[#9E1B2B] mb-2"><CssPhone /></div>
              <div className="font-display font-bold text-base">Direct Desk</div>
              <p className="text-xs text-stone-600 mt-1">+91 98290 00000 · @fusionsaloon16</p>
            </div>
          </div>

          <div className="pt-4">
            <Link
              to="/book"
              className="btn-shimmer inline-block px-8 py-3.5 rounded-full bg-[#111111] hover:bg-[#9E1B2B] border border-[#C9A227]/50 text-white text-xs font-semibold tracking-wide transition-colors"
            >
              Book Your Appointment Now
            </Link>
          </div>
        </div>
      </section>

      <LoyaltyMembership />
      <FaqSection />
    </div>
  );
}
