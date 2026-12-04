import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { CssClock, CssPhone, CssStar, FusionLogoMark } from './CssIcons';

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
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/88 backdrop-blur-xl text-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <NavLink to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 group">
          <FusionLogoMark size={40} />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-base sm:text-xl font-bold tracking-[0.22em] text-[#111111] leading-none">
                FUSION
              </span>
              <span className="font-script text-base sm:text-lg text-[#9E1B2B] leading-none">
                By Mini Jain
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase text-stone-500 mt-1">
              <span>Naka Madar, Ajmer</span>
              <span className="text-[#C9A227]">·</span>
              <span className="inline-flex items-center gap-1 text-[#111111] font-semibold">
                <CssStar size={9} className="text-[#C9A227]" /> 4.4
              </span>
              <span className="text-[#C9A227]">·</span>
              <span className="inline-flex items-center gap-1">
                <CssClock /> 10 AM – 8:30 PM
              </span>
            </div>
          </div>
        </NavLink>

        {/* Center: Minimal Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 bg-[#F7F3EB]/70 p-1 rounded-full border border-stone-200/80">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                  isActive
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'text-stone-600 hover:text-[#111111] hover:bg-white/75'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: EN/HI Language Toggle + Admin + WhatsApp */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-stone-200 bg-[#FDFBF7] p-0.5 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'en' ? 'bg-[#111111] text-white' : 'text-stone-500'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'hi' ? 'bg-[#9E1B2B] text-white' : 'text-stone-500'
              }`}
            >
              हिं
            </button>
          </div>

          <NavLink
            to="/admin"
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `press-bounce hidden sm:inline-block text-[11px] font-semibold px-3.5 py-1.5 rounded-full border transition ${
                isActive
                  ? 'bg-[#111111] text-[#F3DF98] border-[#111111]'
                  : 'border-stone-300 text-stone-700 hover:border-[#C9A227] hover:text-[#111111] bg-white'
              }`
            }
          >
            Owner Admin
          </NavLink>
          <a
            href="https://wa.me/919829000000?text=Hi%20Fusion%20The%20Magical%20Mirror%20By%20Mini%20Jain%20Ajmer"
            target="_blank"
            rel="noreferrer"
            className="press-bounce inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111111] text-white text-xs font-semibold shadow-sm hover:bg-[#9E1B2B] transition-colors"
          >
            <CssPhone />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((o) => !o)}
            className="lg:hidden w-9 h-9 rounded-full border border-stone-300 bg-white flex flex-col items-center justify-center gap-1.5 cursor-pointer"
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
          className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 grid grid-cols-2 gap-2 shadow-lg"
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
                    : 'bg-[#FDFBF7] text-stone-700 border-stone-200 hover:border-[#C9A227]'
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
