import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import {
  CssCalendar,
  CssClock,
  CssCrown,
  CssPhone,
  CssPin,
  CssSparkle,
  ZoviLogoMark,
} from './CssIcons';

const EXPLORE = [
  ['/', 'Home'],
  ['/bridal', 'Bridal & AI'],
  ['/services', 'Services'],
  ['/gallery', 'Gallery'],
  ['/reviews', 'Reviews'],
  ['/contact', 'Contact'],
];

const linkCls = 'hover:text-[#C59B38] transition';

export default function FooterNav() {
  const { settings, waLink } = useSettings();
  const navItems = [
    { to: '/', label: 'Home', icon: <CssCrown /> },
    { to: '/bridal', label: 'Looks', icon: <CssSparkle size={12} /> },
    { to: '/book', label: 'Book', icon: <CssCalendar /> },
    { to: '/services', label: 'Services', icon: <CssClock /> },
    { to: '/contact', label: 'More', icon: <CssPin /> },
  ];
  const phoneHref = `tel:${String(settings.business.phone || '').replace(/[^\d+]/g, '')}`;

  return (
    <>
      <footer id="contact" className="bg-[#0B0B0D] text-white pb-28 sm:pb-10 border-t border-[#C59B38]/30">
        {/* Closing CTA band */}
        <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_80%_0%,#1f1910_0%,#111111_70%)] border-b border-[#C59B38]/20">
          <div className="mirror-sweep" />
          <div className="relative z-10 max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Your wedding date is <span className="text-[#C59B38] italic">only yours once.</span>
              </h2>
              <p className="text-sm text-white/65 mt-1.5">
                Check live availability and hold your slot for 48 hours, no payment needed.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 shrink-0">
              <NavLink to="/book" className="btn-shimmer px-7 py-3.5 rounded-full bg-[#C59B38] text-[#111111] text-sm font-bold">
                Check bridal dates
              </NavLink>
              <a
                href={waLink('Hi, I would like to plan my bridal look')}
                target="_blank"
                rel="noreferrer"
                className="press-bounce px-7 py-3.5 rounded-full border border-[#C59B38]/60 text-[#C59B38] text-sm font-semibold hover:bg-white/5"
              >
                Plan on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 pt-12">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <ZoviLogoMark size={72} onDark />
                <div>
                  <div className="font-display text-2xl font-bold text-[#C59B38] leading-none">ZOVI</div>
                  <div className="text-[10px] tracking-[0.2em] uppercase text-white/70 mt-1">
                    Bridal &amp; Unisex Atelier · <span className="text-[#C59B38]">Ajmer</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-white/65 leading-relaxed">
                HD &amp; Airbrush bridal makeup, signature hair and unisex styling. Walk in for a mirror trial or book our team across Ajmer, Kishangarh, Pushkar &amp; Jaipur.
              </p>
              <div className="flex flex-wrap gap-2">
                {['16-hr wear', 'Hygiene-first kits', 'Trial before booking'].map((b) => (
                  <span key={b} className="px-3 py-1 rounded-full border border-[#C59B38]/35 text-[10px] text-white/80">
                    {b}
                  </span>
                ))}
              </div>
              <div className="flex gap-2.5 pt-1">
                <a
                  href={settings.social.instagram || 'https://www.instagram.com/zovi.atelier'}
                  target="_blank"
                  rel="noreferrer"
                  className="press-bounce px-4 py-2 rounded-full border border-white/20 text-xs font-semibold hover:border-[#C59B38]"
                >
                  Instagram
                </a>
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="press-bounce px-4 py-2 rounded-full border border-white/20 text-xs font-semibold hover:border-[#C59B38]"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Link columns */}
            <nav aria-label="Footer" className="md:col-span-4 grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C59B38] font-bold mb-3">Explore</h3>
                <ul className="space-y-2 text-sm text-white/75">
                  {EXPLORE.map(([to, label]) => (
                    <li key={to}>
                      <NavLink to={to} end={to === '/'} className={linkCls}>{label}</NavLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C59B38] font-bold mb-3">Popular</h3>
                <ul className="space-y-2 text-sm text-white/75">
                  <li><NavLink to="/bridal" state={{ scrollTo: 'ai-advisor' }} className={linkCls}>AI Look Advisor</NavLink></li>
                  <li><NavLink to="/" state={{ scrollTo: 'looks' }} className={linkCls}>3D Look Finder</NavLink></li>
                  <li><NavLink to="/book" className={linkCls}>Book a date</NavLink></li>
                  <li><NavLink to="/services" className={linkCls}>Packages &amp; pricing</NavLink></li>
                  <li><NavLink to="/staff" className={linkCls}>Team sign in</NavLink></li>
                </ul>
              </div>
            </nav>

            {/* Visit */}
            <div className="md:col-span-4 space-y-3">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">Visit &amp; contact</h3>
              <div className="flex items-start gap-3 text-white/85">
                <span className="mt-0.5 text-[#C59B38]"><CssPin /></span>
                <span className="text-xs leading-relaxed">{settings.business.address}</span>
              </div>
              <div className="flex items-start gap-3 text-white/85">
                <span className="mt-0.5 text-[#C59B38]"><CssClock /></span>
                <span className="text-xs leading-relaxed">
                  {settings.hours.text}
                  {settings.hours.holidayNote ? ` · ${settings.hours.holidayNote}` : ''}
                </span>
              </div>
              <div className="flex items-start gap-3 text-white/85">
                <span className="mt-0.5 text-[#C59B38]"><CssPhone /></span>
                <a href={phoneHref} className="text-xs hover:text-[#C59B38]">
                  {settings.business.phone} · Bridal desk
                </a>
              </div>
              <div className="relative h-28 rounded-2xl overflow-hidden border border-white/15">
                <img
                  src="/images/salon-interior.jpg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-transparent" />
                <div className="relative z-10 h-full flex items-end justify-between p-3 gap-2">
                  <span className="text-[11px] text-white/80">Near Jain Mandir · 5 min from Ajmer Junction</span>
                  <a
                    href="https://maps.google.com/?q=Naka+Madar+Jain+Mandir+Ajmer"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-shimmer shrink-0 px-4 py-2 rounded-full bg-[#C59B38] text-[#111111] text-[11px] font-bold"
                  >
                    Directions
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/50">
            <span>
              © {new Date().getFullYear()} {settings.business.name || 'Zovi Atelier'}. All rights reserved.
            </span>
            <div className="flex items-center gap-4">
              <NavLink to="/admin" className="hover:text-[#C59B38]">Owner</NavLink>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-[#C59B38]"
              >
                Back to top ↑
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button on ALL Screens */}
      <a
        href={waLink(`Hi ${settings.business.name}`)}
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
