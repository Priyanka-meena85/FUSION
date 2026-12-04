import React from 'react';
import { Link } from 'react-router-dom';
import LoyaltyMembership from '../components/LoyaltyMembership';
import FaqSection from '../components/FaqSection';
import PageCta from '../components/PageCta';
import { CssClock, CssPin, CssPhone, CssSparkle } from '../components/CssIcons';

export default function ContactPage() {
  return (
    <div className="bg-[#F5F5F7]">
      <section className="py-14 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <div className="flex items-center justify-center gap-2 text-[11px] text-[#111111]/55">
            <Link to="/" className="hover:text-[#111111] transition">Home</Link>
            <span>/</span>
            <span className="text-[#111111] font-semibold">Contact &amp; Directions</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-white px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} className="text-[#C59B38]" /> Visit Zovi Atelier, Ajmer
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#111111]">
            Naka Madar, Near Jain Mandir
          </h1>
          <p className="text-sm text-[#111111]/65 max-w-xl mx-auto">
            Open 7 days a week from 10:00 AM to 8:30 PM. Walk in for a Zovi 3D Mirror bridal trial or book online in 3 clicks.
          </p>

          <div className="rounded-3xl overflow-hidden border border-[#111111]/10 shadow-sm h-64 sm:h-80">
            <img
              src="/images/salon-interior.jpg"
              alt="Zovi Atelier Luxury White Interior Ajmer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-2 text-left">
            <div className="rounded-2xl bg-white p-5 border border-[#111111]/10 shadow-xs">
              <div className="text-[#C59B38] mb-2"><CssPin /></div>
              <div className="font-display font-bold text-base">Address</div>
              <p className="text-xs text-[#111111]/60 mt-1">Naka Madar, Ajmer, Near Jain Mandir, Rajasthan</p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-[#111111]/10 shadow-xs">
              <div className="text-[#C59B38] mb-2"><CssClock /></div>
              <div className="font-display font-bold text-base">Salon Hours</div>
              <p className="text-xs text-[#111111]/60 mt-1">10:00 AM – 8:30 PM · Open All 7 Days</p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-[#111111]/10 shadow-xs">
              <div className="text-[#C59B38] mb-2"><CssPhone /></div>
              <div className="font-display font-bold text-base">Direct Desk</div>
              <p className="text-xs text-[#111111]/60 mt-1">+91 98290 00000 · @zovi.atelier</p>
            </div>
          </div>

          <div className="pt-4">
            <Link
              to="/book"
              className="btn-shimmer inline-block px-8 py-3.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/45 text-white text-xs font-semibold tracking-wide transition-colors"
            >
              Book Your Appointment Now
            </Link>
          </div>
        </div>
      </section>

      <LoyaltyMembership />
      <FaqSection />
      <PageCta />
    </div>
  );
}
