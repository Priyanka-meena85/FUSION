import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HERO_LOOKS, getPortraitFocusClass } from '../data/salonData';
import { useLang } from '../context/LangContext';
import { CssCrown, CssSparkle, CssStar, MirrorLookVisual, ZoviLogoMark } from './CssIcons';
import { Ambient3DLuxeCanvas, Carousel3DMirror, Tilt3DCard } from './ThreeDShowcase';

export default function HeroMirror({ onTryLook, onCheckDate, onTryAi }) {
  const { t } = useLang();
  const [activeLookIdx, setActiveLookIdx] = useState(0);
  const [viewMode, setViewMode] = useState('mirror'); // 'mirror' | 'orbit3d'
  const [motionLoop, setMotionLoop] = useState(true);
  const [bridesCount, setBridesCount] = useState(500);
  const [ratingCount, setRatingCount] = useState(4.4);
  const mirrorContentRef = useRef(null);
  const headlineRef = useRef(null);

  const activeLook = HERO_LOOKS[activeLookIdx];
  const headlineWords = 'Look into the mirror, reveal your bridal glow'.split(' ');

  useEffect(() => {
    if (headlineRef.current) {
      const words = headlineRef.current.querySelectorAll('.hero-word');
      gsap.fromTo(
        words,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, delay: 0.15, ease: 'power3.out' }
      );
    }

    const counter = { brides: 440, rating: 4.0 };
    gsap.to(counter, {
      brides: 500,
      rating: 4.4,
      duration: 0.9,
      delay: 0.2,
      ease: 'power2.out',
      onUpdate: () => {
        setBridesCount(Math.round(counter.brides));
        setRatingCount(Number(counter.rating.toFixed(1)));
      },
    });
  }, []);

  // Auto-cycle Motion Lookbook every 5.5s when motionLoop is enabled
  useEffect(() => {
    if (!motionLoop || viewMode !== 'orbit3d') return undefined;
    const tmr = setInterval(() => {
      setActiveLookIdx((prev) => (prev + 1) % HERO_LOOKS.length);
    }, 4500);
    return () => clearInterval(tmr);
  }, [motionLoop, viewMode]);

  const handleSelectLook = (idx) => {
    if (idx === activeLookIdx) return;
    setActiveLookIdx(idx);
    if (mirrorContentRef.current) {
      gsap.fromTo(
        mirrorContentRef.current,
        { opacity: 0.4, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.55, ease: 'power2.out' }
      );
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,#1c1710_0%,#0B0B0D_60%)] text-white pt-8 pb-24 sm:pt-12 sm:pb-28 border-b border-[#C59B38]/25"
    >
      {/* Subtle architectural salon interior backdrop + 3D projected champagne facets */}
      <img
        src="/images/salon-interior.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.08] mix-blend-luminosity"
      />
      <Ambient3DLuxeCanvas variant="dark" />
      <div className="pointer-events-none absolute top-0 right-0 w-[520px] h-[520px] rounded-full bg-[#C59B38]/12 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 min-w-0 w-full text-center lg:text-left flex flex-col items-center lg:items-start">
          <ZoviLogoMark size={150} onDark className="mb-4 -ml-2" />
          <div className="max-w-full inline-flex items-center justify-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border border-[#C59B38]/50 bg-white/[0.06] text-white text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.16em] uppercase mb-5 text-center">
            <CssSparkle size={10} className="text-[#C59B38] shrink-0" />
            <span className="truncate">{t('heroTag')}</span>
          </div>

          <h1
            ref={headlineRef}
            className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.12] tracking-tight text-white mb-4 max-w-full"
          >
            {headlineWords.map((word, idx) => (
              <span
                key={idx}
                className={`hero-word inline-block mr-2 sm:mr-2.5 ${
                  word.toLowerCase().includes('bridal') || word.toLowerCase().includes('glow')
                    ? 'text-[#C59B38] italic font-semibold pr-1'
                    : ''
                }`}
              >
                {word}
              </span>
            ))}
          </h1>

          <p className="text-sm sm:text-base text-white/70 max-w-xl leading-relaxed mb-6">
            {t('heroSub')}
          </p>

          {/* 4 Minimal Look Selector Pills (2x2 Balanced Grid — zero label clipping) */}
          <div className="grid grid-cols-2 gap-2.5 w-full max-w-lg mb-7">
            {HERO_LOOKS.map((look, idx) => {
              const selected = idx === activeLookIdx;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => handleSelectLook(idx)}
                  className={`press-bounce min-w-0 px-3 py-2.5 rounded-2xl text-xs font-semibold border text-left transition cursor-pointer flex items-center gap-2.5 ${
                    selected
                      ? 'bg-[#C59B38] text-[#111111] border-[#C59B38] shadow-md'
                      : 'bg-white/[0.06] text-white/80 border-white/10 hover:border-[#C59B38]'
                  }`}
                >
                  <img
                    src={look.image}
                    alt=""
                    className={`w-7 h-7 rounded-full object-cover ${getPortraitFocusClass(look.image)} shrink-0 border border-[#C59B38]/50`}
                  />
                  <span className="leading-tight truncate text-[11px] sm:text-xs">{look.label}</span>
                </button>
              );
            })}
          </div>

          {/* 2 Clean Luxury CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onTryLook}
              className="btn-shimmer w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#C59B38] border border-[#C59B38] text-[#111111] font-bold text-sm tracking-wide shadow-md cursor-pointer whitespace-nowrap"
            >
              {t('heroCta1')}
            </button>
            <button
              type="button"
              onClick={onCheckDate}
              className="press-bounce w-full sm:w-auto px-7 py-3.5 rounded-full bg-transparent border border-white/30 hover:border-[#C59B38] text-white font-semibold text-sm tracking-wide cursor-pointer whitespace-nowrap"
            >
              {t('heroCta2')}
            </button>
          </div>
          {onTryAi && (
            <button
              type="button"
              onClick={onTryAi}
              className="press-bounce mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#C59B38] hover:text-[#e0b955] cursor-pointer"
            >
              <CssSparkle size={12} /> New: let AI match your look from a selfie →
            </button>
          )}

          {/* Architectural Trust Metrics */}
          <div className="mt-9 grid grid-cols-3 gap-3 sm:gap-10 w-full max-w-lg border-t border-white/12 pt-6">
            <div>
              <div className="font-display text-xl sm:text-3xl font-bold text-white">{bridesCount}+</div>
              <div className="text-[10px] sm:text-[11px] text-white/55 uppercase tracking-wider mt-0.5">Brides Styled</div>
            </div>
            <div className="border-x border-white/12 px-2 sm:px-3">
              <div className="font-display text-xl sm:text-3xl font-bold text-white inline-flex items-center gap-1">
                <span>{ratingCount}</span>
                <CssStar size={14} className="text-[#C59B38]" />
              </div>
              <div className="text-[10px] sm:text-[11px] text-white/55 uppercase tracking-wider mt-0.5">Google &amp; JD</div>
            </div>
            <div>
              <div className="font-display text-xl sm:text-3xl font-bold text-[#C59B38]">48-Hr</div>
              <div className="text-[10px] sm:text-[11px] text-white/55 uppercase tracking-wider mt-0.5">Auto Date Lock</div>
            </div>
          </div>
        </div>

        {/* Right 3D Interactive Mirror Column */}
        <div className="lg:col-span-6 min-w-0 w-full flex flex-col items-center">
          {/* 3D Mode Switcher + Motion Lookbook Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/12">
              <button
                type="button"
                onClick={() => setViewMode('mirror')}
                className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  viewMode === 'mirror' ? 'bg-[#C59B38] text-[#111111]' : 'text-white/65 hover:text-white'
                }`}
              >
                3D Studio Mirror
              </button>
              <button
                type="button"
                onClick={() => setViewMode('orbit3d')}
                className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  viewMode === 'orbit3d' ? 'bg-[#C59B38] text-[#111111]' : 'text-white/65 hover:text-white'
                }`}
              >
                3D Orbital Carousel
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMotionLoop((m) => !m)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-semibold border cursor-pointer transition ${
                motionLoop ? 'bg-white/[0.06] border-[#C59B38] text-white' : 'bg-white/[0.04] border-white/12 text-white/55'
              }`}
            >
              {motionLoop ? '● Reel Motion ON' : '○ Motion Paused'}
            </button>
          </div>

          {viewMode === 'orbit3d' ? (
            <div className="w-full">
              <Carousel3DMirror
                items={HERO_LOOKS}
                activeIndex={activeLookIdx}
                onSelect={handleSelectLook}
              />
              <p className="text-center text-[11px] text-white/55 mt-1">
                Drag horizontally or tap any card to orbit in 3D space
              </p>
            </div>
          ) : (
            <div className="relative flex items-center justify-center py-2">
              {/* Subtle orbital champagne wireframe ring behind the 3D mirror */}
              <div
                aria-hidden="true"
                className="orbit-slow pointer-events-none absolute w-[340px] sm:w-[390px] h-[340px] sm:h-[390px] rounded-full border border-dashed border-[#C59B38]/35"
              />

              <Tilt3DCard maxTilt={11} scale={1.02} className="rounded-t-[170px] rounded-b-3xl">
                <div className="relative p-2 sm:p-2.5 rounded-t-[170px] rounded-b-3xl bg-[#111111] border border-[#C59B38]/65 shadow-[0_32px_70px_-18px_rgba(17,17,17,0.32)]">
                  {/* Minimal Crest Crown */}
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-10 h-7 rounded-t-full bg-white border border-[#C59B38] flex items-center justify-center shadow-sm depth-36">
                    <CssCrown className="text-[#C59B38]" />
                  </div>

                  {/* Floating 3D Specular Glass Chip */}
                  <div className="hidden sm:flex float-3d absolute -right-12 top-16 z-30 glass-white rounded-2xl px-3.5 py-2 shadow-lg items-center gap-2.5 depth-36">
                    <span className="w-2 h-2 rounded-full bg-[#C59B38]" />
                    <div className="text-left">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                        Real Studio Shot
                      </div>
                      <div className="text-[10px] text-[#111111]/55">{activeLook.artist.split(' (')[0]}</div>
                    </div>
                  </div>

                  <div className="p-1 rounded-t-[160px] rounded-b-[22px] bg-white">
                    <div className="relative w-[270px] sm:w-[320px] h-[360px] sm:h-[410px] rounded-t-[152px] rounded-b-[18px] overflow-hidden">
                      <div
                        ref={mirrorContentRef}
                        className={`w-full h-full transition-transform duration-[4500ms] ease-in-out ${
                          motionLoop ? 'scale-105' : 'scale-100'
                        }`}
                      >
                        <MirrorLookVisual variant={activeLook.id} jewellery="Kundan" makeup="HD" />
                      </div>

                      <div className="absolute bottom-3 inset-x-3 rounded-2xl glass-dark px-4 py-3 text-left z-20 depth-20">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C59B38]">
                              {activeLook.packageName}
                            </p>
                            <p className="font-display text-sm sm:text-base font-semibold text-white">
                              {activeLook.label}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-white/60 block">Starting</span>
                            <span className="font-display text-base sm:text-lg font-bold text-[#C59B38]">
                              ₹{activeLook.price.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-white/80 mt-1 line-clamp-1">{activeLook.tagline}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
