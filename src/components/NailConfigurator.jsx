import React, { useState } from 'react';
import { CssCheck, CssSparkle } from './CssIcons';
import { Tilt3DCard } from './ThreeDShowcase';

const SHAPES = [
  { id: 'Almond', label: 'Almond', extra: 0 },
  { id: 'Coffin', label: 'Coffin', extra: 200 },
  { id: 'Square', label: 'Classic Square', extra: 0 },
  { id: 'Stiletto', label: 'Stiletto', extra: 300 },
];

const LENGTHS = [
  { id: 'Short', label: 'Natural Short', extra: 0, time: '60 min' },
  { id: 'Medium', label: 'Salon Medium', extra: 300, time: '75 min' },
  { id: 'Long', label: 'Bridal Long', extra: 600, time: '90 min' },
];

const FINISHES = [
  { id: 'french-gold', name: 'Sheer Pink French + 24K Gold Foil', base: 1499, tint: 'rgba(250,218,221,0.32)', swatch: '#FADADD' },
  { id: 'red-chrome', name: 'Bridal Crimson Chrome + Kundan Stone', base: 1899, tint: 'rgba(158,27,43,0.38)', swatch: '#9E1B2B' },
  { id: 'cat-eye', name: 'Champagne Velvet Cat-Eye', base: 1699, tint: 'rgba(201,162,39,0.32)', swatch: '#C9A227' },
  { id: 'pastel-ombre', name: 'Rosewater Milk Ombre', base: 1299, tint: 'rgba(243,223,152,0.28)', swatch: '#F3DF98' },
];

export default function NailConfigurator({ onBookNail }) {
  const [shape, setShape] = useState(SHAPES[0]);
  const [length, setLength] = useState(LENGTHS[1]);
  const [finish, setFinish] = useState(FINISHES[0]);
  const [addPedicure, setAddPedicure] = useState(false);

  const totalPrice = finish.base + shape.extra + length.extra + (addPedicure ? 999 : 0);

  return (
    <div className="rounded-3xl bg-[#121215] text-[#F5F3EE] p-6 sm:p-8 border border-[#D9B56F]/40 shadow-2xl">
      <div className="grid lg:grid-cols-12 gap-7 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
              <CssSparkle size={10} /> Nail Shape, Length &amp; Finish Configurator
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Custom Bridal Gel Extensions Studio
            </h3>
            <p className="text-xs text-[#F5F3EE]/65 mt-1">
              Styled by Senior Nail Tech Meenakshi Verma · Chip-resistant builder gel cured for 3+ weeks
            </p>
          </div>

          {/* 1. Shape */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold mb-2">
              1. Nail Shape
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setShape(s)}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    shape.id === s.id
                      ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                      : 'bg-white/5 text-[#F5F3EE]/80 border-white/15 hover:border-[#D9B56F]/60'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Length */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold mb-2">
              2. Extension Length
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LENGTHS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLength(l)}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    length.id === l.id
                      ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                      : 'bg-white/5 text-[#F5F3EE]/80 border-white/15 hover:border-[#D9B56F]/60'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Finish */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold mb-2">
              3. Artistry Finish
            </label>
            <div className="grid sm:grid-cols-2 gap-2">
              {FINISHES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFinish(f)}
                  className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition ${
                    finish.id === f.id
                      ? 'bg-white/15 border-[#D9B56F] text-[#F5F3EE]'
                      : 'bg-white/5 border-white/15 text-[#F5F3EE]/75 hover:border-white/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border border-white/70 shrink-0" style={{ backgroundColor: f.swatch }} />
                    <span>{f.name}</span>
                  </span>
                  <span className="text-[#D9B56F]">₹{f.base}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Spa Add-on */}
          <button
            type="button"
            onClick={() => setAddPedicure((v) => !v)}
            className={`w-full p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition ${
              addPedicure ? 'bg-[#D9B56F]/15 border-[#D9B56F] text-[#F5F3EE]' : 'bg-white/5 border-white/15 text-[#F5F3EE]/80'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-current flex items-center justify-center">
                {addPedicure && <CssCheck />}
              </span>
              <span>Add Bridal Rose Spa Pedicure + Toe Gel Polish</span>
            </span>
            <strong className="text-[#D9B56F]">+₹999</strong>
          </button>
        </div>

        {/* Visual Preview + Booking Summary */}
        <div className="lg:col-span-5 space-y-4">
          <Tilt3DCard maxTilt={8} scale={1.02} className="rounded-2xl">
            <div className="relative rounded-2xl overflow-hidden border border-[#D9B56F]/45 h-56 bg-[#070709]">
              <img src="/images/nails.jpg" alt={finish.name} className="w-full h-full object-cover" />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none mix-blend-color transition-colors duration-300"
                style={{ backgroundColor: finish.tint }}
              />
              <div className="absolute bottom-3 inset-x-3 glass-dark rounded-xl px-3.5 py-2 text-[11px] flex items-center justify-between">
                <div>
                  <div className="text-[#D9B56F] font-bold">{shape.label} · {length.label}</div>
                  <div className="text-[#F5F3EE]/75 text-[10px]">{finish.name}</div>
                </div>
                <div className="text-right font-display text-lg font-bold text-[#D9B56F]">
                  ₹{totalPrice.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </Tilt3DCard>

          <div className="rounded-2xl bg-white/5 border border-white/15 p-4 text-xs space-y-2">
            <div className="flex justify-between text-[#F5F3EE]/75">
              <span>Estimated Chair Time</span>
              <strong className="text-[#F5F3EE]">{length.time}</strong>
            </div>
            <div className="flex justify-between text-[#F5F3EE]/75">
              <span>Configured Total</span>
              <strong className="font-display text-xl text-[#D9B56F]">₹{totalPrice.toLocaleString('en-IN')}</strong>
            </div>
            {onBookNail && (
              <button
                type="button"
                onClick={() => onBookNail({ name: `${shape.label} ${length.label} · ${finish.name}`, price: totalPrice })}
                className="btn-shimmer mt-2 w-full py-3 rounded-full bg-[#D9B56F] text-[#070709] font-bold text-xs cursor-pointer"
              >
                Book Custom Nail Session (₹{totalPrice.toLocaleString('en-IN')})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
