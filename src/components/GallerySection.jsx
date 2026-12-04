import React, { useEffect, useState } from 'react';
import { GALLERY_SLIDERS, REAL_BRIDES, getPortraitFocusClass } from '../data/salonData';
import { CssSparkle } from './CssIcons';
import { Tilt3DCard } from './ThreeDShowcase';

const LIGHTING_MODES = [
  { id: 'daylight', label: 'Daylight CRI', filter: 'saturate(1.06) brightness(1.03) contrast(1.02)' },
  { id: 'mandap', label: 'Golden Mandap', filter: 'sepia(0.18) saturate(1.16) brightness(1.02) contrast(1.05)' },
  { id: 'flash', label: 'Camera Flash', filter: 'contrast(1.08) brightness(1.06) saturate(1.04)' },
];

function BeforeAfterCard({ item, lightingFilter }) {
  const [pos, setPos] = useState(52);

  useEffect(() => {
    const t1 = setTimeout(() => setPos(72), 500);
    const t2 = setTimeout(() => setPos(32), 1400);
    const t3 = setTimeout(() => setPos(52), 2300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <Tilt3DCard maxTilt={6} scale={1.015} className="rounded-3xl">
      <div className="bg-white rounded-3xl p-4 border border-[#111111]/10 shadow-[0_16px_40px_-18px_rgba(17,17,17,0.08)]">
        <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden select-none bg-[#F5F5F7]">
          {/* After Layer (Full Radiant Glam) */}
          <div className="absolute inset-0">
            <img
                loading="lazy"
              src={item.afterImage}
              alt={`${item.title} After`}
              style={{ filter: lightingFilter }}
              className={`w-full h-full object-cover ${getPortraitFocusClass(item.afterImage)} transition-all duration-500`}
            />
            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#111111]/90 text-[#C59B38] text-[10px] font-semibold tracking-wider z-10">
              AFTER: {item.afterLabel}
            </span>
          </div>

          {/* Before Layer (Natural Unfiltered Pre-Glam Comparison) */}
          <div
            className="absolute inset-0 transition-[clip-path] duration-150 ease-out"
            style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          >
            <img
                loading="lazy"
              src={item.beforeImage}
              alt={`${item.title} Before`}
              className={`w-full h-full object-cover ${getPortraitFocusClass(item.beforeImage)} grayscale-[80%] contrast-[0.9] brightness-[1.03]`}
            />
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#111111] text-[10px] font-semibold tracking-wider z-10">
              BEFORE: {item.beforeLabel}
            </span>
          </div>

          {/* Vertical Highlight Divider */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-[#C59B38] shadow-[0_0_10px_rgba(197,155,56,0.8)] z-20 pointer-events-none"
            style={{ left: `${pos}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#C59B38] text-[#111111] flex items-center justify-center text-[10px] font-bold shadow-md">
              &lt;&gt;
            </div>
          </div>

          <input
            type="range"
            min={8}
            max={92}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label={`Before and After slider for ${item.title}`}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
          />
        </div>

        <div className="mt-3.5 px-1">
          <h3 className="font-display text-base font-bold text-[#111111]">{item.title}</h3>
          <p className="text-xs text-[#C59B38] font-semibold mt-0.5">{item.bride}</p>
          <p className="text-[11px] text-[#111111]/55">{item.package}</p>
        </div>
      </div>
    </Tilt3DCard>
  );
}

export default function GallerySection() {
  const [lighting, setLighting] = useState(LIGHTING_MODES[0]);

  return (
    <section className="reveal-section py-16 sm:py-20 px-4 bg-[#F5F5F7] border-y border-[#111111]/8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-7">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-white px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} className="text-[#C59B38]" /> Real Transformations
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Before / After Mirror Gallery
          </h2>
          <p className="text-sm text-[#111111]/60 mt-1.5">
            Drag the gold slider &amp; test real ceremony lighting conditions.{' '}
            <a
              href="https://www.instagram.com/zovi.atelier"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#111111] underline decoration-[#C59B38] underline-offset-4"
            >
              @zovi.atelier
            </a>
          </p>
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-white border border-[#111111]/10 shadow-xs">
            {LIGHTING_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLighting(m)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer transition ${
                  lighting.id === m.id ? 'bg-[#111111] text-[#C59B38]' : 'text-[#111111]/60 hover:text-[#111111]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {GALLERY_SLIDERS.map((item) => (
            <BeforeAfterCard key={item.id} item={item} lightingFilter={lighting.filter} />
          ))}
        </div>

        {/* Signature Nail Art Studio Showcase */}
        <div className="mt-12 rounded-3xl bg-white p-6 sm:p-8 border border-[#111111]/10 shadow-[0_24px_60px_-22px_rgba(17,17,17,0.08)] grid md:grid-cols-12 gap-7 items-center">
          <div className="md:col-span-6 space-y-2.5">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B38] font-bold">
              Zovi Signature Nail Art Studio
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
              Sheer Nail Pink + White French Tip + 24K Gold Accent
            </h3>
            <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
              Bridal gel extensions &amp; custom French tip nail artistry crafted to pair effortlessly with your red lehenga and Kundan/Polki jewellery.
            </p>
          </div>
          <div className="md:col-span-6">
            <Tilt3DCard maxTilt={8} scale={1.02} className="rounded-2xl">
              <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-[#C59B38]/40 shadow-md">
                <img
                loading="lazy"
                  src="/images/nails.jpg"
                  alt="Zovi Signature French Manicure Bridal Nail Art Studio"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-dark text-[10px] font-semibold text-[#C59B38]">
                  Gel Extensions · Bridal French
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>

        {/* Real Brides & Grooms Grid */}
        <div className="mt-12">
          <h3 className="font-display text-xl font-bold text-[#111111] mb-5 text-center">
            Real Brides &amp; Grooms of Ajmer
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {REAL_BRIDES.map((b) => (
              <Tilt3DCard key={b.name} maxTilt={8} scale={1.02} className="rounded-2xl">
                <div className="group bg-white rounded-2xl overflow-hidden border border-[#111111]/10 shadow-xs hover:shadow-xl transition">
                  <div className="h-56 sm:h-64 overflow-hidden">
                    <img
                loading="lazy"
                      src={b.image}
                      alt={b.name}
                      className={`w-full h-full object-cover ${getPortraitFocusClass(b.image)} transition-transform duration-500 group-hover:scale-105`}
                    />
                  </div>
                  <div className="p-3.5">
                    <div className="font-display text-sm font-bold text-[#111111]">{b.name}</div>
                    <div className="text-[11px] text-[#C59B38] font-semibold">{b.city}</div>
                    <div className="text-[10px] text-[#111111]/55 mt-0.5">{b.look}</div>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
