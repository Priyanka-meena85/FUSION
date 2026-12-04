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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/92 backdrop-blur-2xl text-[#F5F3EE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <NavLink to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 group">
          <ZoviLogoMark size={44} variant="wide" />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-base sm:text-xl font-bold tracking-[0.24em] text-[#D9B56F] leading-none">
                ZOVI
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#F5F3EE]/70 leading-none hidden sm:inline">
                Bridal &amp; Unisex Atelier
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase text-[#F5F3EE]/55 mt-1">
              <span>Naka Madar, Ajmer</span>
              <span className="text-[#D9B56F]">·</span>
              <span className="inline-flex items-center gap-1 text-[#F5F3EE] font-semibold">
                <CssStar size={9} className="text-[#D9B56F]" /> 4.4
              </span>
              <span className="text-[#D9B56F]">·</span>
              <span className="inline-flex items-center gap-1">
                <CssClock /> 10 AM – 8:30 PM
              </span>
            </div>
          </div>
        </NavLink>

        {/* Center: Minimal Mac Segmented Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 bg-[#121215] p-1 rounded-full border border-white/10">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                  isActive
                    ? 'bg-[#D9B56F] text-[#070709] font-semibold shadow-sm'
                    : 'text-[#F5F3EE]/70 hover:text-[#F5F3EE] hover:bg-white/5'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: EN/HI Language Toggle + Admin + WhatsApp */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-white/12 bg-[#121215] p-0.5 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'en' ? 'bg-[#F5F3EE] text-[#070709]' : 'text-[#F5F3EE]/55'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2 py-1 rounded-full cursor-pointer transition ${
                lang === 'hi' ? 'bg-[#D9B56F] text-[#070709]' : 'text-[#F5F3EE]/55'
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
                  ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                  : 'border-white/15 text-[#F5F3EE]/80 hover:border-[#D9B56F] hover:text-[#D9B56F] bg-[#121215]'
              }`
            }
          >
            Owner Admin
          </NavLink>
          <a
            href="https://wa.me/919829000000?text=Hi%20Zovi%20Bridal%20%26%20Unisex%20Atelier%20Ajmer"
            target="_blank"
            rel="noreferrer"
            className="press-bounce inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold shadow-sm hover:bg-[#F5F3EE] transition-colors"
          >
            <CssPhone />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((o) => !o)}
            className="lg:hidden w-9 h-9 rounded-full border border-white/15 bg-[#121215] flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className={`w-4 h-0.5 bg-[#F5F3EE] transition-transform ${drawerOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`w-4 h-0.5 bg-[#F5F3EE] transition-opacity ${drawerOpen ? 'opacity-0' : ''}`} />
            <span className={`w-4 h-0.5 bg-[#F5F3EE] transition-transform ${drawerOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Navigation Drawer */}
      {drawerOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-white/10 bg-[#070709]/98 backdrop-blur-xl px-4 py-4 grid grid-cols-2 gap-2 shadow-2xl"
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
                    ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                    : 'bg-[#121215] text-[#F5F3EE]/80 border-white/10 hover:border-[#D9B56F]'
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
