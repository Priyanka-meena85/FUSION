import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CssCalendar,
  CssClock,
  CssCrown,
  CssPhone,
  CssPin,
  CssSparkle,
  FusionLogoMark,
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
      {/* Matte Obsidian Footer with Primary White & Champagne Highlight */}
      <footer id="contact" className="bg-[#111111] text-white pt-14 pb-28 sm:pb-16 px-4 border-t border-[#C59B38]/30">
        <div className="max-w-5xl mx-auto">
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#C59B38]/70 to-transparent mb-10 relative overflow-hidden">
            <div className="mirror-sweep" />
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center gap-3">
                <FusionLogoMark size={46} />
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#C59B38] leading-none">
                    FUSION
                  </div>
                  <div className="text-[10px] tracking-[0.22em] uppercase text-white/75 mt-0.5">
                    THE MAGICAL MIRROR · <span className="font-script text-base capitalize text-[#C59B38]">By Mini Jain</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-white/70 leading-relaxed">
                Unisex Salon &amp; Luxury Bridal Studio. Walk in for your Magical Mirror trial or book outstation bridal teams across Ajmer, Kishangarh, Pushkar &amp; Jaipur.
              </p>

              <div className="space-y-2.5 text-xs text-white/90">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/10 border border-[#C59B38]/40 flex items-center justify-center text-[#C59B38]">
                    <CssPin />
                  </span>
                  <span>Naka Madar, Ajmer, Near Jain Mandir (Rajasthan)</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/10 border border-[#C59B38]/40 flex items-center justify-center text-[#C59B38]">
                    <CssClock />
                  </span>
                  <span>10:00 AM – 8:30 PM · Open All 7 Days</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/10 border border-[#C59B38]/40 flex items-center justify-center text-[#C59B38]">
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
                  className="btn-shimmer px-5 py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold"
                >
                  Get Directions
                </a>
                <a
                  href="https://wa.me/919829000000"
                  target="_blank"
                  rel="noreferrer"
                  className="press-bounce px-5 py-2.5 rounded-full border border-[#C59B38]/60 text-[#C59B38] text-xs font-semibold hover:bg-white/5"
                >
                  Chat on WhatsApp
                </a>
                <a
                  href="https://www.instagram.com/fusionsaloon16"
                  target="_blank"
                  rel="noreferrer"
                  className="press-bounce px-5 py-2.5 rounded-full border border-white/20 text-white text-xs font-semibold hover:border-[#C59B38]"
                >
                  @fusionsaloon16
                </a>
                <NavLink
                  to="/staff"
                  className="press-bounce px-5 py-2.5 rounded-full border border-white/20 text-white/80 text-xs font-semibold hover:border-[#C59B38]"
                >
                  Staff Dispatch
                </NavLink>
              </div>
            </div>

            {/* Styled Architectural Studio Map Card */}
            <div className="md:col-span-6">
              <div className="relative h-60 rounded-3xl overflow-hidden border border-white/15 bg-[#111111] p-5 flex flex-col justify-between">
                <img
                  src="/images/salon-interior.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-20"
                />
                <div
                  className="absolute inset-0 opacity-15"
                  style={{
                    backgroundImage:
                      'linear-gradient(#C59B38 1px, transparent 1px), linear-gradient(90deg, #C59B38 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#111111]/85 border border-[#C59B38]/40 text-[11px] text-[#C59B38] font-semibold">
                    Naka Madar · Ajmer
                  </span>
                  <span className="text-[11px] text-white/75">26.4499° N, 74.6399° E</span>
                </div>

                {/* Animated Map Pin */}
                <div className="relative z-10 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-[#C59B38]/20 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-[#C59B38] text-[#111111] flex items-center justify-center shadow-lg">
                      <CssPin />
                    </div>
                  </div>
                  <span className="mt-2 px-3 py-1 rounded-lg bg-[#111111]/90 text-[11px] font-bold text-[#C59B38] border border-[#C59B38]/40">
                    Fusion Salon · Near Jain Mandir
                  </span>
                </div>

                <div className="relative z-10 text-[10px] text-white/70 text-center">
                  Free Bridal Parking Available · 5 min from Ajmer Junction
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button on ALL Screens */}
      <a
        href="https://wa.me/919829000000?text=Hi%20Fusion%20The%20Magical%20Mirror%20Ajmer"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="press-bounce fixed right-4 bottom-20 sm:bottom-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#111111] text-white shadow-[0_10px_28px_rgba(17,17,17,0.3)] border border-[#C59B38]/60 hover:border-[#C59B38]"
      >
        <CssPhone className="text-[#C59B38]" />
        <span className="text-xs font-bold hidden sm:inline">WhatsApp</span>
      </a>

      {/* Mobile-First Bottom Sticky Nav: Home | Looks | Book | Services | More */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#111111]/92 backdrop-blur-2xl border-t border-white/10 px-2 py-2"
      >
        <div className="grid grid-cols-5 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition ${
                  isActive ? 'text-[#C59B38] bg-white/10' : 'text-white/70'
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
