import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { CssClock, CssPhone, CssStar, ZoviLogoMark } from './CssIcons';

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { lang, setLang, t } = useLang();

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
    <header className="sticky top-0 z-40 border-b border-[#111111]/10 bg-white/90 backdrop-blur-2xl text-[#111111]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 xl:gap-5">
        <NavLink to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 sm:gap-3 shrink-0 group">
          <ZoviLogoMark size={52} />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <span className="font-display text-base sm:text-lg font-bold tracking-[0.22em] text-[#111111] leading-none">
                ZOVI
              </span>
              <span className="hidden xl:inline-block text-[10px] uppercase tracking-[0.16em] text-[#C59B38] font-bold leading-none">
                Ajmer Atelier
              </span>
            </div>
            <div className="hidden xl:flex items-center gap-1.5 text-[10px] tracking-[0.1em] uppercase text-[#111111]/55 mt-1 whitespace-nowrap">
              <span className="inline-flex items-center gap-1 text-[#111111] font-semibold">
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
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-0.5 bg-[#F5F5F7] p-1 rounded-full border border-[#111111]/8 shrink-0">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-2.5 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'text-[#111111]/65 hover:text-[#111111] hover:bg-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: EN/HI Language Toggle + Admin + WhatsApp */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-full border border-[#111111]/10 bg-[#F5F5F7] p-0.5 text-[10px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'en' ? 'bg-[#111111] text-white' : 'text-[#111111]/55'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'hi' ? 'bg-[#C59B38] text-[#111111]' : 'text-[#111111]/55'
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
                  ? 'bg-[#111111] text-[#C59B38] border-[#111111]'
                  : 'border-[#111111]/15 text-[#111111]/75 hover:border-[#C59B38] hover:text-[#111111] bg-white'
              }`
            }
          >
            Owner Admin
          </NavLink>
          <a
            href="https://wa.me/919829000000?text=Hi%20Zovi%20Bridal%20and%20Unisex%20Atelier%20Ajmer"
            target="_blank"
            rel="noreferrer"
            className="press-bounce inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-1.5 rounded-full bg-[#111111] text-white text-xs font-semibold shadow-sm hover:bg-[#111111]/85 border border-[#C59B38]/40 transition-colors whitespace-nowrap shrink-0"
          >
            <CssPhone />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((o) => !o)}
            className="lg:hidden w-9 h-9 rounded-full border border-[#111111]/15 bg-white flex flex-col items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <span className={`w-4 h-0.5 bg-[#111111] transition-transform ${drawerOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`w-4 h-0.5 bg-[#111111] transition-opacity ${drawerOpen ? 'opacity-0' : ''}`} />
            <span className={`w-4 h-0.5 bg-[#111111] transition-transform ${drawerOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Navigation Drawer */}
      {drawerOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#111111]/10 bg-white/95 backdrop-blur-xl px-4 py-4 grid grid-cols-2 gap-2 shadow-lg"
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
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-[#F5F5F7] text-[#111111]/75 border-[#111111]/10 hover:border-[#C59B38]'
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
