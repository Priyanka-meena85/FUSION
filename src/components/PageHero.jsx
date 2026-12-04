import React from 'react';
import { Link } from 'react-router-dom';
import { CssSparkle, ZoviLogoBackdrop } from './CssIcons';
import { Ambient3DLuxeCanvas, Tilt3DCard } from './ThreeDShowcase';

export default function PageHero({
  eyebrow,
  title,
  accentWord,
  subtitle,
  image = '/images/zovi-logo.jpg',
  imageCaption = 'Zovi Atelier · Ajmer',
  ctaLabel,
  ctaTo,
  onCtaClick,
  stats = [],
}) {
  return (
    <section className="relative overflow-hidden bg-[#070709] border-b border-white/10 py-12 sm:py-16 px-4 text-[#F5F3EE]">
      <ZoviLogoBackdrop opacityClass="opacity-[0.09]" />
      <Ambient3DLuxeCanvas variant="dark" />
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-[11px] text-[#F5F3EE]/55">
            <Link to="/" className="hover:text-[#F5F3EE] transition">Home</Link>
            <span>/</span>
            <span className="text-[#D9B56F] font-semibold">{eyebrow}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F3EE] bg-[#121215] px-3.5 py-1 rounded-full border border-[#D9B56F]/40 shadow-xs">
            <CssSparkle size={10} className="text-[#D9B56F]" /> {eyebrow}
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F5F3EE] leading-[1.12]">
            {title}{' '}
            {accentWord && (
              <span className="text-[#D9B56F] italic font-semibold">{accentWord}</span>
            )}
          </h1>

          <p className="text-sm sm:text-base text-[#F5F3EE]/65 max-w-xl leading-relaxed">
            {subtitle}
          </p>

          {(ctaLabel || stats.length > 0) && (
            <div className="pt-2 flex flex-wrap items-center gap-4">
              {ctaLabel && ctaTo && (
                <Link
                  to={ctaTo}
                  className="btn-shimmer px-6 py-3 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold tracking-wide transition-colors"
                >
                  {ctaLabel}
                </Link>
              )}
              {ctaLabel && onCtaClick && (
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="btn-shimmer px-6 py-3 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold tracking-wide cursor-pointer transition-colors"
                >
                  {ctaLabel}
                </button>
              )}

              {stats.length > 0 && (
                <div className="flex flex-wrap items-center gap-5 border-l border-white/15 pl-4">
                  {stats.map((st) => (
                    <div key={st.label}>
                      <div className="font-display text-lg font-bold text-[#D9B56F]">{st.value}</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F5F3EE]/55">{st.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <Tilt3DCard maxTilt={8} scale={1.02} className="rounded-3xl">
            <div className="relative h-56 sm:h-64 rounded-3xl overflow-hidden border border-[#D9B56F]/35 shadow-[0_24px_56px_-20px_rgba(0,0,0,0.8)] bg-[#070709]">
              <img
                src={image}
                alt={imageCaption}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-dark text-[10px] font-semibold uppercase tracking-wider text-[#D9B56F]">
                {imageCaption}
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </section>
  );
}
