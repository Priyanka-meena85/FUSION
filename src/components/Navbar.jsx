import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { useSettings } from '../context/SettingsContext';
import { CssClock, CssPhone, CssStar, ZoviLogoMark } from './CssIcons';

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { lang, setLang, t } = useLang();
  const { settings, waLink } = useSettings();

  const NAV_LINKS = [
    { to: '/', label: t('navHome') },
    { to: '/bridal', label: t('navBridal') },
    { to: '/services', label: t('navServices') },
    { to: '/gallery', label: t('navGallery') },
    { to: '/book', label: t('navBook') },
    { to: '/reviews', label: t('navReviews') },
    { to: '/contact', label: t('navContact') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#C59B38]/25 bg-[#0B0B0D]/92 backdrop-blur-2xl text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 xl:gap-5">
        <NavLink to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 sm:gap-3 shrink-0 group">
          <ZoviLogoMark size={64} onDark />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <span className="sr-only">
                ZOVI
              </span>
              <span className="hidden xl:inline-block text-[10px] uppercase tracking-[0.16em] text-[#C59B38] font-bold leading-none">
                {settings.business.tagline.split('·').pop().trim()} Atelier
              </span>
            </div>
            <div className="hidden xl:flex items-center gap-1.5 text-[10px] tracking-[0.1em] uppercase text-white/60 mt-1 whitespace-nowrap">
              <span className="inline-flex items-center gap-1 text-white font-semibold">
                <CssStar size={9} className="text-[#C59B38]" /> 4.4
              </span>
              <span className="text-[#C59B38]">·</span>
              <span className="inline-flex items-center gap-1">
                <CssClock /> 10 AM – 8:30 PM
              </span>
            </div>
          </div>
        </NavLink>

        {/* Center: Single-Line Mac Segmented Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-0.5 bg-white/[0.06] p-1 rounded-full border border-white/10 shrink-0">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-2.5 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-[#C59B38] text-[#111111] shadow-sm'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: EN/HI Language Toggle + Admin + WhatsApp */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] p-0.5 text-[10px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'en' ? 'bg-[#C59B38] text-[#111111]' : 'text-white/60'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'hi' ? 'bg-[#C59B38] text-[#111111]' : 'text-white/60'
              }`}
            >
              हिं
            </button>
          </div>

          <NavLink
            to="/admin"
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `press-bounce hidden sm:inline-flex items-center whitespace-nowrap shrink-0 text-[11px] font-semibold px-3 xl:px-3.5 py-1.5 rounded-full border transition ${
                isActive
                  ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]'
                  : 'border-white/20 text-white/80 hover:border-[#C59B38] hover:text-white bg-transparent'
              }`
            }
          >
            Owner Admin
          </NavLink>
          <a
            href={waLink(`Hi ${settings.business.name}`)}
            target="_blank"
            rel="noreferrer"
            className="press-bounce inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-1.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold shadow-sm hover:bg-[#d4ab48] border border-[#C59B38] transition-colors whitespace-nowrap shrink-0"
          >
            <CssPhone />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((o) => !o)}
            className="lg:hidden w-9 h-9 rounded-full border border-white/20 bg-white/[0.06] flex flex-col items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <span className={`w-4 h-0.5 bg-white transition-transform ${drawerOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`w-4 h-0.5 bg-white transition-opacity ${drawerOpen ? 'opacity-0' : ''}`} />
            <span className={`w-4 h-0.5 bg-white transition-transform ${drawerOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Navigation Drawer */}
      {drawerOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-white/10 bg-[#0B0B0D]/97 backdrop-blur-xl px-4 py-4 grid grid-cols-2 gap-2 shadow-lg"
        >
          {[...NAV_LINKS, { to: '/admin', label: 'Owner Admin' }].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `px-3.5 py-2.5 rounded-xl text-xs font-semibold border text-center transition ${
                  isActive
                    ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]'
                    : 'bg-white/[0.06] text-white/80 border-white/10 hover:border-[#C59B38]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
