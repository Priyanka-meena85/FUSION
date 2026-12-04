import React, { useState } from 'react';
import { CssCheck, CssSparkle } from './CssIcons';

const QUIZ_OPTIONS = {
  skin: [
    { id: 'Dryness', label: 'Dry / Flaky Skin', prep: 'D-30 & D-15 Hydra-Glow Facial + Hyaluronic Barrier Mist' },
    { id: 'Tanning', label: 'Sun Tan / Uneven Tone', prep: 'D-25 Enzyme De-Tan + D-10 Diamond Radiance Polish' },
    { id: 'Oily', label: 'Oily T-Zone / Pores', prep: 'D-20 Charcoal Pore Detox + Silicone-Free Airbrush Base' },
    { id: 'Sensitive', label: 'Sensitive / Acne-Prone', prep: 'D-15 Calming Cica Clean-up + Non-Comedogenic Mineral Seal' },
  ],
  lighting: [
    { id: 'Daylight', label: 'Daylight Outdoor Pheras', pkg: 'Airbrush Bridal', price: 35000, note: 'Featherlight dewy airbrush that never looks heavy in sunlight.' },
    { id: 'Mandap', label: 'Golden Indoor Mandap', pkg: 'HD Bridal', price: 25000, note: 'Satin-matte HD sculpt with 24K gold lid reflection.' },
    { id: 'Evening', label: 'Evening Cocktail / Reception', pkg: 'Engagement', price: 15000, note: 'High-impact glass-skin shimmer & defined smokey liner.' },
  ],
  heritage: [
    { id: 'Rajputi', label: 'Rajputi Poshak & Borla', tip: 'Warm matte bronze crease, clean Borla forehead framing & crisp red/maroon velvet lip.' },
    { id: 'Marwari', label: 'Marwari Heritage Double-Dupatta', tip: 'Kohl-rimmed royal eyes, balanced Kundan contouring & secure double-dupatta pin sync.' },
    { id: 'Pastel', label: 'Modern Pastel Couture', tip: 'Soft rose-champagne glow, feathered brows & monochromatic blush-pink lip.' },
  ],
  hair: [
    { id: 'Frizz', label: 'Frizzy / Humid-Prone', hairRx: 'Moroccan Keratin Spa on D-7 + Anti-Humidity Silk Shield' },
    { id: 'Fine', label: 'Fine / Needs Bun Volume', hairRx: '24-inch Seamless Real-Hair Extension Match during D-7 Trial' },
    { id: 'Colored', label: 'Color-Treated / Highlighted', hairRx: 'Global Gloss Refresh on D-10 + Bond-Repair Mask' },
  ],
};

export default function PreBridalQuiz({ onApplyQuiz }) {
  const [skin, setSkin] = useState(QUIZ_OPTIONS.skin[0]);
  const [lighting, setLighting] = useState(QUIZ_OPTIONS.lighting[0]);
  const [heritage, setHeritage] = useState(QUIZ_OPTIONS.heritage[0]);
  const [hair, setHair] = useState(QUIZ_OPTIONS.hair[0]);

  return (
    <section className="reveal-section py-16 px-4 bg-[#070709] text-[#F5F3EE] border-y border-white/10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B56F] bg-[#121215] px-4 py-1.5 rounded-full border border-[#D9B56F]/40">
            <CssSparkle size={10} className="text-[#D9B56F]" /> Zovi Pre-Bridal Diagnostic Quiz
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F3EE] mt-3">
            4-Step Skin, Heritage &amp; Lighting Prescription
          </h2>
          <p className="text-sm text-[#F5F3EE]/60 mt-1.5 max-w-xl mx-auto">
            Tailored for Ajmer &amp; Rajasthan weddings—get your exact D-30 to D-7 skincare, hair, and makeup blueprint.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-[#121215] rounded-3xl p-6 border border-white/10 space-y-5 shadow-xs">
            {/* 1. Skin */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F5F3EE]/55 mb-2">
                1. Primary Skin Goal
              </label>
              <div className="grid grid-cols-2 gap-2">
                {QUIZ_OPTIONS.skin.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSkin(s)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer transition ${
                      skin.id === s.id ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]' : 'bg-[#070709] text-[#F5F3EE]/75 border-white/10'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Lighting */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F5F3EE]/55 mb-2">
                2. Ceremony Lighting
              </label>
              <div className="grid sm:grid-cols-3 gap-2">
                {QUIZ_OPTIONS.lighting.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLighting(l)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer transition ${
                      lighting.id === l.id ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]' : 'bg-[#070709] text-[#F5F3EE]/75 border-white/10'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Heritage */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F5F3EE]/55 mb-2">
                3. Regional Bridal Heritage
              </label>
              <div className="grid sm:grid-cols-3 gap-2">
                {QUIZ_OPTIONS.heritage.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHeritage(h)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer transition ${
                      heritage.id === h.id ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]' : 'bg-[#070709] text-[#F5F3EE]/75 border-white/10'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Hair */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F5F3EE]/55 mb-2">
                4. Hair Texture
              </label>
              <div className="grid sm:grid-cols-3 gap-2">
                {QUIZ_OPTIONS.hair.map((hr) => (
                  <button
                    key={hr.id}
                    type="button"
                    onClick={() => setHair(hr)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer transition ${
                      hair.id === hr.id ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]' : 'bg-[#070709] text-[#F5F3EE]/75 border-white/10'
                    }`}
                  >
                    {hr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Diagnostic Prescription Output */}
          <div className="lg:col-span-5 bg-[#121215] text-[#F5F3EE] rounded-3xl p-6 border border-[#D9B56F]/40 shadow-xl space-y-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
                Your Custom Zovi Blueprint
              </span>
              <h3 className="font-display text-2xl font-bold mt-1">{lighting.pkg}</h3>
              <p className="text-xs text-[#F5F3EE]/75 mt-1">{lighting.note}</p>
            </div>

            <div className="space-y-2.5 text-xs border-t border-white/15 pt-4">
              <div className="flex items-start gap-2">
                <span className="text-[#D9B56F] mt-0.5"><CssCheck /></span>
                <div>
                  <strong className="text-[#D9B56F]">Skin Prep:</strong>{' '}
                  <span className="text-[#F5F3EE]/80">{skin.prep}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#D9B56F] mt-0.5"><CssCheck /></span>
                <div>
                  <strong className="text-[#D9B56F]">Heritage Styling:</strong>{' '}
                  <span className="text-[#F5F3EE]/80">{heritage.tip}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#D9B56F] mt-0.5"><CssCheck /></span>
                <div>
                  <strong className="text-[#D9B56F]">Hair Protocol:</strong>{' '}
                  <span className="text-[#F5F3EE]/80">{hair.hairRx}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/15 flex items-baseline justify-between">
              <span className="text-xs text-[#F5F3EE]/65">Recommended Package</span>
              <span className="font-display text-2xl font-bold text-[#D9B56F]">
                ₹{lighting.price.toLocaleString('en-IN')}
              </span>
            </div>

            {onApplyQuiz && (
              <button
                type="button"
                onClick={() => onApplyQuiz({ packageName: lighting.pkg, price: lighting.price })}
                className="btn-shimmer w-full py-3 rounded-full bg-[#D9B56F] text-[#070709] font-bold text-xs cursor-pointer"
              >
                Lock {lighting.pkg} With This Plan
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
