import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HERO_LOOKS } from '../data/salonData';
import { useLang } from '../context/LangContext';
import { CssCrown, CssSparkle, CssStar, MirrorLookVisual } from './CssIcons';
import { Ambient3DLuxeCanvas, Carousel3DMirror, Tilt3DCard } from './ThreeDShowcase';

export default function HeroMirror({ onTryLook, onCheckDate }) {
  const { t } = useLang();
  const [activeLookIdx, setActiveLookIdx] = useState(0);
  const [viewMode, setViewMode] = useState('mirror'); // 'mirror' | 'orbit3d'
  const [motionLoop, setMotionLoop] = useState(true);
  const [bridesCount, setBridesCount] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const mirrorContentRef = useRef(null);
  const headlineRef = useRef(null);

  const activeLook = HERO_LOOKS[activeLookIdx];
  const headlineWords = 'Look into the mirror, reveal your bridal glow'.split(' ');

  useEffect(() => {
    if (headlineRef.current) {
      const words = headlineRef.current.querySelectorAll('.hero-word');
      gsap.fromTo(
        words,
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, delay: 0.45, ease: 'power3.out' }
      );
    }

    const counter = { brides: 0, rating: 0 };
    gsap.to(counter, {
      brides: 500,
      rating: 4.4,
      duration: 1.6,
      delay: 0.6,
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
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#FDFBF7] to-[#F7F3EB] text-[#111111] pt-8 pb-20 sm:pt-12 sm:pb-24 border-b border-stone-200/80"
    >
      {/* Subtle architectural salon interior backdrop + 3D projected gold facets */}
      <img
        src="/images/salon-interior.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.06]"
      />
      <Ambient3DLuxeCanvas variant="light" />
      <div className="pointer-events-none absolute top-0 right-0 w-[520px] h-[520px] rounded-full bg-[#C9A227]/10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#C9A227]/40 bg-white/90 shadow-xs text-[#9E1B2B] text-[11px] font-semibold tracking-[0.18em] uppercase mb-5">
            <CssSparkle size={10} className="text-[#C9A227]" />
            <span>{t('heroTag')}</span>
          </div>

          <h1
            ref={headlineRef}
            className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.12] tracking-tight text-[#111111] mb-4"
          >
            {headlineWords.map((word, idx) => (
              <span
                key={idx}
                className={`hero-word inline-block mr-2.5 ${
                  word.toLowerCase().includes('bridal') || word.toLowerCase().includes('glow')
                    ? 'text-[#9E1B2B] italic font-semibold pr-1'
                    : ''
                }`}
              >
                {word}
              </span>
            ))}
          </h1>

          <p className="text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed mb-6">
            {t('heroSub')}
          </p>

          {/* 4 Minimal Look Selector Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-xl mb-7">
            {HERO_LOOKS.map((look, idx) => {
              const selected = idx === activeLookIdx;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => handleSelectLook(idx)}
                  className={`press-bounce px-3 py-2.5 rounded-2xl text-xs font-semibold border text-left transition cursor-pointer flex items-center gap-2 ${
                    selected
                      ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                      : 'bg-white/90 text-stone-700 border-stone-200 hover:border-[#C9A227]'
                  }`}
                >
                  <img
                    src={look.image}
                    alt=""
                    className="w-7 h-7 rounded-full object-cover object-top shrink-0 border border-[#C9A227]/50"
                  />
                  <span className="leading-tight line-clamp-2 text-[11px]">{look.label}</span>
                </button>
              );
            })}
          </div>

          {/* 2 Clean Luxury CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onTryLook}
              className="btn-shimmer w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#9E1B2B] border border-[#C9A227]/60 text-white font-semibold text-sm tracking-wide shadow-md cursor-pointer"
            >
              {t('heroCta1')}
            </button>
            <button
              type="button"
              onClick={onCheckDate}
              className="press-bounce w-full sm:w-auto px-7 py-3.5 rounded-full bg-white border border-stone-300 hover:border-[#111111] text-[#111111] font-semibold text-sm tracking-wide shadow-xs cursor-pointer"
            >
              {t('heroCta2')}
            </button>
          </div>

          {/* Architectural Trust Metrics */}
          <div className="mt-9 grid grid-cols-3 gap-6 sm:gap-10 w-full max-w-lg border-t border-stone-200 pt-6">
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">{bridesCount}+</div>
              <div className="text-[11px] text-stone-500 uppercase tracking-wider mt-0.5">Brides Styled</div>
            </div>
            <div className="border-x border-stone-200 px-3">
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#111111] inline-flex items-center gap-1.5">
                <span>{ratingCount}</span>
                <CssStar size={14} className="text-[#C9A227]" />
              </div>
              <div className="text-[11px] text-stone-500 uppercase tracking-wider mt-0.5">Google &amp; JD</div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#9E1B2B]">48-Hr</div>
              <div className="text-[11px] text-stone-500 uppercase tracking-wider mt-0.5">Auto Date Lock</div>
            </div>
          </div>
        </div>

        {/* Right 3D Interactive Mirror Column */}
        <div className="lg:col-span-6 flex flex-col items-center">
          {/* 3D Mode Switcher + Motion Lookbook Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-stone-200 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('mirror')}
                className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  viewMode === 'mirror' ? 'bg-[#111111] text-white' : 'text-stone-600 hover:text-[#111111]'
                }`}
              >
                3D Studio Mirror
              </button>
              <button
                type="button"
                onClick={() => setViewMode('orbit3d')}
                className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  viewMode === 'orbit3d' ? 'bg-[#111111] text-white' : 'text-stone-600 hover:text-[#111111]'
                }`}
              >
                3D Orbital Carousel
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMotionLoop((m) => !m)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-semibold border cursor-pointer transition ${
                motionLoop ? 'bg-white border-[#C9A227]/60 text-[#9E1B2B]' : 'bg-white/60 border-stone-200 text-stone-500'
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
              <p className="text-center text-[11px] text-stone-500 mt-1">
                Drag horizontally or tap any card to orbit in 3D space
              </p>
            </div>
          ) : (
            <div className="relative flex items-center justify-center py-2">
              {/* Subtle orbital gold wireframe ring behind the 3D mirror */}
              <div
                aria-hidden="true"
                className="orbit-slow pointer-events-none absolute w-[340px] sm:w-[390px] h-[340px] sm:h-[390px] rounded-full border border-dashed border-[#C9A227]/35"
              />

              <Tilt3DCard maxTilt={11} scale={1.02} className="rounded-t-[170px] rounded-b-3xl">
                <div className="relative p-2.5 sm:p-3 rounded-t-[170px] rounded-b-3xl bg-gradient-to-br from-[#F3DF98] via-[#C9A227] to-[#8C6812] shadow-[0_32px_70px_-18px_rgba(17,17,17,0.35)]">
                  {/* Minimal Crest Crown */}
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-10 h-7 rounded-t-full bg-white border border-[#C9A227] flex items-center justify-center shadow-sm depth-36">
                    <CssCrown className="text-[#9E1B2B]" />
                  </div>

                  {/* Floating 3D Specular Glass Chip */}
                  <div className="hidden sm:flex float-3d absolute -right-12 top-16 z-30 glass-white rounded-2xl px-3.5 py-2 shadow-lg items-center gap-2.5 depth-36">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <div className="text-left">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                        Real Studio Shot
                      </div>
                      <div className="text-[10px] text-stone-500">{activeLook.artist.split(' (')[0]}</div>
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
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#F3DF98]">
                              {activeLook.packageName}
                            </p>
                            <p className="font-display text-sm sm:text-base font-semibold text-white">
                              {activeLook.label}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-white/60 block">Starting</span>
                            <span className="font-display text-base sm:text-lg font-bold text-[#F3DF98]">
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
