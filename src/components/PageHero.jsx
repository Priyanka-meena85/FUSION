import React from 'react';
import { Link } from 'react-router-dom';
import { CssSparkle } from './CssIcons';
import { Ambient3DLuxeCanvas, Tilt3DCard } from './ThreeDShowcase';

export default function PageHero({
  eyebrow,
  title,
  accentWord,
  subtitle,
  image = '/images/salon-interior.jpg',
  imageCaption = 'Fusion Atelier · Ajmer',
  ctaLabel,
  ctaTo,
  onCtaClick,
  stats = [],
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FDFBF7] to-[#F7F3EB] border-b border-stone-200/80 py-12 sm:py-16 px-4">
      <Ambient3DLuxeCanvas variant="light" />
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-[11px] text-stone-500">
            <Link to="/" className="hover:text-[#111111] transition">Home</Link>
            <span>/</span>
            <span className="text-[#9E1B2B] font-semibold">{eyebrow}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E1B2B] bg-white px-3.5 py-1 rounded-full border border-[#C9A227]/35 shadow-xs">
            <CssSparkle size={10} className="text-[#C9A227]" /> {eyebrow}
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#111111] leading-[1.12]">
            {title}{' '}
            {accentWord && (
              <span className="text-[#9E1B2B] italic font-semibold">{accentWord}</span>
            )}
          </h1>

          <p className="text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed">
            {subtitle}
          </p>

          {(ctaLabel || stats.length > 0) && (
            <div className="pt-2 flex flex-wrap items-center gap-4">
              {ctaLabel && ctaTo && (
                <Link
                  to={ctaTo}
                  className="btn-shimmer px-6 py-3 rounded-full bg-[#111111] hover:bg-[#9E1B2B] text-white text-xs font-semibold tracking-wide transition-colors"
                >
                  {ctaLabel}
                </Link>
              )}
              {ctaLabel && onCtaClick && (
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="btn-shimmer px-6 py-3 rounded-full bg-[#111111] hover:bg-[#9E1B2B] text-white text-xs font-semibold tracking-wide cursor-pointer transition-colors"
                >
                  {ctaLabel}
                </button>
              )}

              {stats.length > 0 && (
                <div className="flex flex-wrap items-center gap-5 border-l border-stone-300 pl-4">
                  {stats.map((st) => (
                    <div key={st.label}>
                      <div className="font-display text-lg font-bold text-[#111111]">{st.value}</div>
                      <div className="text-[10px] uppercase tracking-wider text-stone-500">{st.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <Tilt3DCard maxTilt={8} scale={1.02} className="rounded-3xl">
            <div className="relative h-56 sm:h-64 rounded-3xl overflow-hidden border border-[#C9A227]/40 shadow-[0_24px_60px_-20px_rgba(17,17,17,0.2)] bg-white">
              <img
                src={image}
                alt={imageCaption}
                className="w-full h-full object-cover object-top"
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
