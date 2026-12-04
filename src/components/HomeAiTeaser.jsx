import React from 'react';
import { Link } from 'react-router-dom';
import { CssSparkle } from './CssIcons';
import { Ambient3DLuxeCanvas } from './ThreeDShowcase';

const FEATURES = [
  ['Measures your real skin tone', 'CIELAB depth + undertone read from your selfie, on your device.'],
  ['Pairs it with your outfit', 'Lip, eye and base shades matched to your lehenga and jewellery.'],
  ['Picks finish & package', 'HD or Airbrush based on venue, heat and wear time, with transparent pricing.'],
];

const SWATCHES = [
  ['Base', '#D2A07A', 'Wheatish · Warm'],
  ['Lip', '#A52A1E', 'Brick Red'],
  ['Eyes', '#C59B38', 'Antique Gold'],
];

export default function HomeAiTeaser() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20 px-4 bg-[#0B0B0D] text-white border-y border-[#C59B38]/25">
      <Ambient3DLuxeCanvas variant="dark" />
      <div className="pointer-events-none absolute -right-24 top-0 w-[480px] h-[480px] rounded-full bg-[#C59B38]/10 blur-3xl" />
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C59B38] bg-white/5 px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} /> New · Zovi AI Look Advisor
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-4 leading-tight">
            Not sure which look suits you? <span className="text-[#C59B38] italic">Let AI match it.</span>
          </h2>
          <p className="text-sm text-white/65 mt-3 max-w-lg">
            Upload a selfie and get your exact shades, finish and bridal package in under a minute. Your photo never leaves your phone.
          </p>
          <ul className="mt-6 space-y-4">
            {FEATURES.map(([title, desc], i) => (
              <li key={title} className="flex gap-3.5">
                <span className="w-7 h-7 rounded-full border border-[#C59B38]/60 text-[#C59B38] text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div>
                  <div className="text-sm font-semibold">{title}</div>
                  <div className="text-xs text-white/55 mt-0.5">{desc}</div>
                </div>
              </li>
            ))}
          </ul>
          <Link
            to="/bridal"
            state={{ scrollTo: 'ai-advisor' }}
            className="btn-shimmer inline-block mt-7 px-7 py-3.5 rounded-full bg-[#C59B38] text-[#111111] text-sm font-bold tracking-wide"
          >
            Try the AI Look Advisor →
          </Link>
        </div>

        <div className="relative">
          <div className="rounded-3xl bg-white/[0.05] border border-[#C59B38]/35 p-5 sm:p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">Example result</div>
                <div className="font-display text-xl font-bold">Airbrush Bridal</div>
              </div>
              <div className="font-display text-xl font-bold text-[#C59B38]">₹35,000</div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {SWATCHES.map(([label, hex, name]) => (
                <div key={label} className="rounded-2xl bg-black/30 border border-white/10 p-3 text-center">
                  <span className="block mx-auto w-11 h-11 rounded-full border border-white/30" style={{ background: hex }} />
                  <div className="mt-2 text-[10px] uppercase tracking-wider text-white/45">{label}</div>
                  <div className="text-[11px] font-semibold leading-tight">{name}</div>
                </div>
              ))}
            </div>
            <ul className="mt-4 space-y-2 text-xs text-white/75">
              <li className="flex gap-2"><span className="text-[#C59B38]">◆</span> Warm undertone → golden-beige base with peach corrector.</li>
              <li className="flex gap-2"><span className="text-[#C59B38]">◆</span> Red lehenga + Kundan → brick red lip, antique gold lids.</li>
              <li className="flex gap-2"><span className="text-[#C59B38]">◆</span> 11-hour outdoor day → airbrush resists heat and sweat.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
