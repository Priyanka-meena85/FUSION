import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CssCalendar,
  CssClock,
  CssCrown,
  CssPhone,
  CssPin,
  CssSparkle,
  ZoviLogoMark,
} from './CssIcons';

export default function FooterNav() {
  const navItems = [
    { to: '/', label: 'Home', icon: <CssCrown /> },
    { to: '/bridal', label: 'Looks', icon: <CssSparkle size={12} /> },
    { to: '/book', label: 'Book', icon: <CssCalendar /> },
    { to: '/services', label: 'Services', icon: <CssClock /> },
    { to: '/contact', label: 'More', icon: <CssPin /> },
  ];

  return (
    <>
      {/* Matte Obsidian Footer with Logo-Only Background Motif */}
      <footer id="contact" className="relative overflow-hidden bg-[#070709] text-[#F5F3EE] pt-14 pb-28 sm:pb-16 px-4 border-t border-[#D9B56F]/25">
        <div className="max-w-5xl mx-auto">
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#D9B56F]/70 to-transparent mb-10 relative overflow-hidden">
            <div className="mirror-sweep" />
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center gap-3.5">
                <ZoviLogoMark size={52} variant="wide" />
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#D9B56F] tracking-[0.18em] leading-none">
                    ZOVI
                  </div>
                  <div className="text-[10px] tracking-[0.22em] uppercase text-[#F5F3EE]/75 mt-1">
                    BRIDAL &amp; UNISEX ATELIER
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#F5F3EE]/70 leading-relaxed">
                Unisex Salon &amp; Luxury Bridal Studio. Walk in for your 3D Mirror trial or book outstation bridal teams across Ajmer, Kishangarh, Pushkar &amp; Jaipur.
              </p>

              <div className="space-y-2.5 text-xs text-[#F5F3EE]/90">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/10 border border-[#D9B56F]/40 flex items-center justify-center text-[#D9B56F]">
                    <CssPin />
                  </span>
                  <span>Naka Madar, Ajmer, Near Jain Mandir (Rajasthan)</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/10 border border-[#D9B56F]/40 flex items-center justify-center text-[#D9B56F]">
                    <CssClock />
                  </span>
                  <span>10:00 AM – 8:30 PM · Open All 7 Days</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/10 border border-[#D9B56F]/40 flex items-center justify-center text-[#D9B56F]">
                    <CssPhone />
                  </span>
                  <span>+91 98290 00000 · WhatsApp &amp; Bridal Desk</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="https://maps.google.com/?q=Naka+Madar+Jain+Mandir+Ajmer"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-shimmer px-5 py-2.5 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold"
                >
                  Get Directions
                </a>
                <a
                  href="https://wa.me/919829000000"
                  target="_blank"
                  rel="noreferrer"
                  className="press-bounce px-5 py-2.5 rounded-full border border-[#D9B56F]/60 text-[#D9B56F] text-xs font-semibold hover:bg-white/5"
                >
                  Chat on WhatsApp
                </a>
                <a
                  href="https://www.instagram.com/zovi.atelier"
                  target="_blank"
                  rel="noreferrer"
                  className="press-bounce px-5 py-2.5 rounded-full border border-white/20 text-[#F5F3EE] text-xs font-semibold hover:border-[#D9B56F]"
                >
                  @zovi.atelier
                </a>
                <NavLink
                  to="/staff"
                  className="press-bounce px-5 py-2.5 rounded-full border border-white/20 text-[#F5F3EE]/80 text-xs font-semibold hover:border-[#D9B56F]"
                >
                  Staff Dispatch
                </NavLink>
              </div>
            </div>

            {/* Studio Emblem & Location Card using ONLY Zovi Logo Background */}
            <div className="md:col-span-6">
              <div className="relative h-60 rounded-3xl overflow-hidden border border-[#D9B56F]/30 bg-[#050507] p-5 flex flex-col justify-between">
                <img
                  src="/images/zovi-logo.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-contain opacity-35"
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#070709]/85 border border-[#D9B56F]/40 text-[11px] text-[#D9B56F] font-semibold">
                    Naka Madar · Ajmer
                  </span>
                  <span className="text-[11px] text-[#F5F3EE]/75">26.4499° N, 74.6399° E</span>
                </div>

                <div className="relative z-10 flex flex-col items-center justify-center">
                  <span className="mt-20 px-3 py-1 rounded-lg bg-[#070709]/90 text-[11px] font-bold text-[#D9B56F] border border-[#D9B56F]/40">
                    Zovi Atelier · Near Jain Mandir
                  </span>
                </div>

                <div className="relative z-10 text-[10px] text-[#F5F3EE]/70 text-center">
                  Free Bridal Parking Available · 5 min from Ajmer Junction
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button on ALL Screens */}
      <a
        href="https://wa.me/919829000000?text=Hi%20Zovi%20Bridal%20%26%20Unisex%20Atelier%20Ajmer"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="press-bounce fixed right-4 bottom-20 sm:bottom-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#121215] text-[#F5F3EE] shadow-[0_10px_28px_rgba(0,0,0,0.5)] border border-[#D9B56F]/60 hover:border-[#D9B56F]"
      >
        <CssPhone className="text-[#D9B56F]" />
        <span className="text-xs font-bold hidden sm:inline">WhatsApp</span>
      </a>

      {/* Mobile-First Bottom Sticky Nav: Home | Looks | Book | Services | More */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#070709]/95 backdrop-blur-2xl border-t border-white/10 px-2 py-2"
      >
        <div className="grid grid-cols-5 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition ${
                  isActive ? 'text-[#D9B56F] bg-white/10' : 'text-[#F5F3EE]/70'
                }`
              }
            >
              <span className="h-4 flex items-center justify-center mb-0.5">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
