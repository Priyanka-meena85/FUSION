import React from 'react';
import { Link } from 'react-router-dom';
import { getPortraitFocusClass } from '../data/salonData';
import { CssSparkle } from './CssIcons';
import { Ambient3DLuxeCanvas, Tilt3DCard } from './ThreeDShowcase';

export default function PageHero({
  eyebrow,
  title,
  accentWord,
  subtitle,
  image = '/images/salon-interior.jpg',
  imageCaption = 'Zovi Atelier · Ajmer',
  ctaLabel,
  ctaTo,
  onCtaClick,
  stats = [],
}) {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,#1c1710_0%,#0B0B0D_60%)] text-white border-b border-[#C59B38]/25 py-12 sm:py-16 px-4">
      <Ambient3DLuxeCanvas variant="dark" />
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-[11px] text-white/55">
            <Link to="/" className="hover:text-[#C59B38] transition">Home</Link>
            <span>/</span>
            <span className="text-white font-semibold">{eyebrow}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white bg-white/[0.06] px-3.5 py-1 rounded-full border border-[#C59B38]/50">
            <CssSparkle size={10} className="text-[#C59B38]" /> {eyebrow}
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.12]">
            {title}{' '}
            {accentWord && (
              <span className="text-[#C59B38] italic font-semibold">{accentWord}</span>
            )}
          </h1>

          <p className="text-sm sm:text-base text-white/70 max-w-xl leading-relaxed">
            {subtitle}
          </p>

          {(ctaLabel || stats.length > 0) && (
            <div className="pt-2 flex flex-wrap items-center gap-4">
              {ctaLabel && ctaTo && (
                <Link
                  to={ctaTo}
                  className="btn-shimmer px-6 py-3 rounded-full bg-[#C59B38] hover:bg-[#d4ab48] border border-[#C59B38] text-[#111111] text-xs font-bold tracking-wide transition-colors"
                >
                  {ctaLabel}
                </Link>
              )}
              {ctaLabel && onCtaClick && (
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="btn-shimmer px-6 py-3 rounded-full bg-[#C59B38] hover:bg-[#d4ab48] border border-[#C59B38] text-[#111111] text-xs font-bold tracking-wide cursor-pointer transition-colors"
                >
                  {ctaLabel}
                </button>
              )}

              {stats.length > 0 && (
                <div className="flex flex-wrap items-center gap-5 border-l border-white/15 pl-4">
                  {stats.map((st) => (
                    <div key={st.label}>
                      <div className="font-display text-lg font-bold text-white">{st.value}</div>
                      <div className="text-[10px] uppercase tracking-wider text-white/55">{st.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <Tilt3DCard maxTilt={8} scale={1.02} className="rounded-3xl">
            <div className="relative h-72 sm:h-80 lg:h-[360px] rounded-3xl overflow-hidden border border-[#111111]/10 shadow-[0_24px_56px_-20px_rgba(17,17,17,0.16)] bg-white">
              <img
                src={image}
                alt={imageCaption}
                className={`w-full h-full object-cover ${getPortraitFocusClass(image)}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-white text-[10px] font-semibold uppercase tracking-wider text-[#111111]">
                {imageCaption}
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </section>
  );
}
