import React from 'react';
import { Link } from 'react-router-dom';
import LoyaltyMembership from '../components/LoyaltyMembership';
import FaqSection from '../components/FaqSection';
import { CssClock, CssPin, CssPhone, CssSparkle } from '../components/CssIcons';

export default function ContactPage() {
  return (
    <div className="bg-[#070709] text-[#F5F3EE]">
      <section className="py-14 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <div className="flex items-center justify-center gap-2 text-[11px] text-[#F5F3EE]/55">
            <Link to="/" className="hover:text-[#F5F3EE] transition">Home</Link>
            <span>/</span>
            <span className="text-[#F5F3EE] font-semibold">Contact &amp; Directions</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F3EE] bg-[#121215] px-4 py-1.5 rounded-full border border-[#D9B56F]/40">
            <CssSparkle size={10} className="text-[#D9B56F]" /> Visit Zovi Atelier, Ajmer
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F5F3EE]">
            Naka Madar, Near Jain Mandir
          </h1>
          <p className="text-sm text-[#F5F3EE]/65 max-w-xl mx-auto">
            Open 7 days a week from 10:00 AM to 8:30 PM. Walk in for a Zovi 3D Mirror bridal trial or book online in 3 clicks.
          </p>

          <div className="rounded-3xl overflow-hidden border border-[#D9B56F]/35 shadow-2xl h-64 sm:h-80 bg-[#050507] flex items-center justify-center p-6">
            <img
              src="/images/zovi-logo.jpg"
              alt="Zovi Bridal and Unisex Atelier"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-2 text-left">
            <div className="rounded-2xl bg-[#121215] p-5 border border-white/10 shadow-xs">
              <div className="text-[#D9B56F] mb-2"><CssPin /></div>
              <div className="font-display font-bold text-base text-[#F5F3EE]">Address</div>
              <p className="text-xs text-[#F5F3EE]/65 mt-1">Naka Madar, Ajmer, Near Jain Mandir, Rajasthan</p>
            </div>
            <div className="rounded-2xl bg-[#121215] p-5 border border-white/10 shadow-xs">
              <div className="text-[#D9B56F] mb-2"><CssClock /></div>
              <div className="font-display font-bold text-base text-[#F5F3EE]">Salon Hours</div>
              <p className="text-xs text-[#F5F3EE]/65 mt-1">10:00 AM – 8:30 PM · Open All 7 Days</p>
            </div>
            <div className="rounded-2xl bg-[#121215] p-5 border border-white/10 shadow-xs">
              <div className="text-[#D9B56F] mb-2"><CssPhone /></div>
              <div className="font-display font-bold text-base text-[#F5F3EE]">Direct Desk</div>
              <p className="text-xs text-[#F5F3EE]/65 mt-1">+91 98290 00000 · @zovi.atelier</p>
            </div>
          </div>

          <div className="pt-4">
            <Link
              to="/book"
              className="btn-shimmer inline-block px-8 py-3.5 rounded-full bg-[#D9B56F] hover:bg-[#D9B56F]/90 text-[#070709] text-xs font-bold tracking-wide transition-colors"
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
