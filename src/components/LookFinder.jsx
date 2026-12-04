import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import { CssSparkle, MirrorLookVisual } from './CssIcons';
import { useSettings } from '../context/SettingsContext';
import { Tilt3DCard } from './ThreeDShowcase';

const LEHENGA_OPTIONS = [
  { id: 'Red', label: 'Red', swatch: '#9E1B2B', variant: 'red-bride' },
  { id: 'Maroon', label: 'Maroon', swatch: '#6E101C', variant: 'red-bride' },
  { id: 'Pastel', label: 'Pastel', swatch: '#E598AC', variant: 'pastel-bride' },
  { id: 'Pink', label: 'Pink', swatch: '#C94A7C', variant: 'engagement' },
];

const HERITAGE_STYLES = [
  { id: 'Rajputi Royal', note: 'Borla-framed brow arch, warm bronze lid & velvet crimson lip' },
  { id: 'Marwari Heritage', note: 'Kohl-rimmed royal eye, sculpted gold glow & double-dupatta sync' },
  { id: 'Pastel Phera', note: 'Featherlight dewy airbrush with rosewater blush & glass highlight' },
  { id: 'Cocktail Shimmer', note: 'Champagne metallic lid, soft smokey wing & glossy nude-rose lip' },
];
const JEWELLERY_OPTIONS = ['Kundan', 'Polki', 'Gold'];
const MAKEUP_OPTIONS = ['HD', 'Airbrush'];

export default function LookFinder({ onBookLook }) {
  const { waLink } = useSettings();
  const [lehenga, setLehenga] = useState(LEHENGA_OPTIONS[0]);
  const [heritage, setHeritage] = useState(HERITAGE_STYLES[0]);
  const [jewellery, setJewellery] = useState('Kundan');
  const [makeup, setMakeup] = useState('HD');
  const [sparkleKey, setSparkleKey] = useState(0);
  const [displayPrice, setDisplayPrice] = useState(25000);
  const prevPriceRef = useRef(25000);
  const descRef = useRef(null);

  const computedPrice = makeup === 'Airbrush' ? 35000 : lehenga.id === 'Pastel' ? 28000 : 25000;
  const recommendedPackage = makeup === 'Airbrush' ? 'Airbrush Bridal' : 'HD Bridal';
  const artistName =
    makeup === 'Airbrush'
      ? 'Riya Sen (Senior Airbrush Director)'
      : lehenga.id === 'Pastel'
      ? 'Neha Kapoor (Pastel & Dewy Specialist)'
      : 'Riya Sen (Lead Bridal Artist)';

  const aiLookName = `${heritage.id} · ${lehenga.id} Lehenga · ${jewellery}`;
  const aiSummary =
    makeup === 'Airbrush'
      ? `${heritage.note}. Featherlight silicone-free airbrush base with 16-hr sweat-proof seal.`
      : `${heritage.note}. Luminous HD satin-matte skin & custom undertone lip blend.`;

  useEffect(() => {
    const obj = { val: prevPriceRef.current };
    gsap.to(obj, {
      val: computedPrice,
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => setDisplayPrice(Math.round(obj.val)),
    });
    prevPriceRef.current = computedPrice;
  }, [computedPrice]);

  useEffect(() => {
    if (descRef.current) {
      gsap.fromTo(descRef.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
    }
  }, [makeup, lehenga, jewellery]);

  const handleJewellery = (j) => {
    setJewellery(j);
    setSparkleKey((k) => k + 1);
  };

  return (
    <section id="looks" className="reveal-section py-16 sm:py-20 px-4 bg-[#F5F5F7]">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-white px-4 py-1.5 rounded-full border border-[#C59B38]/40 shadow-xs">
            <CssSparkle size={10} className="text-[#C59B38]" /> Look Finder — 3D Mirror Preview
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Design Your Signature Bridal Look
          </h2>
          <p className="text-sm text-[#111111]/60 mt-2 max-w-xl mx-auto">
            Select your lehenga palette, jewellery &amp; makeup finish. Preview real photography in 3D with transparent Ajmer pricing.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-8 items-center bg-white rounded-3xl p-6 sm:p-9 shadow-[0_24px_60px_-20px_rgba(17,17,17,0.08)] border border-[#111111]/10">
          {/* Left: 3D Tilting Interactive Mirror Preview */}
          <div className="md:col-span-5 flex flex-col items-center md:sticky md:top-24 self-start">
            <Tilt3DCard maxTilt={10} scale={1.02} className="rounded-t-[136px] rounded-b-2xl">
              <div className="p-2 rounded-t-[136px] rounded-b-2xl bg-[#111111] border border-[#C59B38]/65 shadow-[0_24px_50px_-14px_rgba(17,17,17,0.28)]">
                <div className="p-1 rounded-t-[128px] rounded-b-xl bg-white">
                  <div className="w-[240px] sm:w-[270px] h-[320px] rounded-t-[122px] rounded-b-lg overflow-hidden">
                    <MirrorLookVisual
                      variant={lehenga.variant}
                      jewellery={jewellery}
                      makeup={makeup}
                      sparkleBurstKey={sparkleKey}
                    />
                  </div>
                </div>
              </div>
            </Tilt3DCard>
            <div className="mt-4 text-center">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                Curated Bridal Match
              </span>
              <p className="font-display text-base font-bold text-[#111111] mt-0.5">{aiLookName}</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F5F7] border border-[#111111]/10 text-[10px] font-semibold text-[#111111]/75">
                  <span className="w-3 h-3 rounded-full border border-white/80 shadow-xs" style={{ backgroundColor: lehenga.swatch }} />
                  {lehenga.label} lehenga
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F5F5F7] border border-[#111111]/10 text-[10px] font-semibold text-[#111111]/75">{jewellery}</span>
                <span className="px-2.5 py-1 rounded-full bg-[#111111] text-[#C59B38] text-[10px] font-semibold">{makeup} finish</span>
              </div>
            </div>
          </div>

          {/* Right: 3 Clean Selectors + Output */}
          <div className="md:col-span-7 space-y-6">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#111111]/55 mb-2.5">
                1. Lehenga Colour
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {LEHENGA_OPTIONS.map((opt) => {
                  const active = lehenga.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLehenga(opt)}
                      className={`press-bounce flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        active
                          ? 'border-[#C59B38] bg-[#111111] text-white shadow-sm'
                          : 'border-[#111111]/10 bg-[#F5F5F7] text-[#111111]/75 hover:border-[#C59B38]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-xs"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#111111]/55 mb-2">
                2. Regional Heritage Preset
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HERITAGE_STYLES.map((hs) => {
                  const active = heritage.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => setHeritage(hs)}
                      className={`press-bounce py-2 px-2.5 rounded-xl border text-[11px] font-semibold cursor-pointer transition ${
                        active
                          ? 'border-[#C59B38] bg-[#111111] text-[#C59B38]'
                          : 'border-[#111111]/10 bg-[#F5F5F7] text-[#111111]/75 hover:border-[#C59B38]'
                      }`}
                    >
                      {hs.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#111111]/55 mb-2.5">
                3. Jewellery Style
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {JEWELLERY_OPTIONS.map((j) => {
                  const active = jewellery === j;
                  return (
                    <button
                      key={j}
                      type="button"
                      onClick={() => handleJewellery(j)}
                      className={`press-bounce py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        active
                          ? 'border-[#C59B38] bg-[#111111] text-[#C59B38] shadow-sm'
                          : 'border-[#111111]/10 bg-[#F5F5F7] text-[#111111]/75 hover:border-[#C59B38]'
                      }`}
                    >
                      {j}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#111111]/55 mb-2.5">
                4. Makeup Finish
              </label>
              <div className="grid grid-cols-2 gap-3">
                {MAKEUP_OPTIONS.map((m) => {
                  const active = makeup === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMakeup(m)}
                      className={`press-bounce py-2.5 px-4 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        active
                          ? 'border-[#C59B38] bg-[#111111] text-[#C59B38] shadow-sm'
                          : 'border-[#111111]/10 bg-[#F5F5F7] text-[#111111]/75 hover:border-[#C59B38]'
                      }`}
                    >
                      {m} Bridal Finish
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minimal Editorial Output Card */}
            <div
              ref={descRef}
              className="rounded-2xl bg-[#F5F5F7] border border-[#111111]/10 p-4 space-y-3"
            >
              <p className="text-xs text-[#111111]/70 leading-relaxed">{aiSummary}</p>
              <p className="text-[11px] font-semibold text-[#111111]/60">
                {makeup === 'HD'
                  ? 'Switch to Airbrush for +₹10,000: silicone-free, feather-light, 16-hr sweat-proof.'
                  : 'Airbrush adds ₹10,000 over HD for a feather-light, heat-proof finish. Great for outdoor and summer functions.'}
              </p>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#111111]/10">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#111111]/50 block">Recommended</span>
                  <span className="text-xs sm:text-sm font-bold text-[#C59B38]">{recommendedPackage}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#111111]/50 block">Exact Price</span>
                  <span className="font-display text-lg sm:text-xl font-bold text-[#111111]">
                    ₹{displayPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#111111]/50 block">Lead Artist</span>
                  <span className="text-xs font-semibold text-[#111111]">{artistName.split(' (')[0]}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onBookLook({
                  packageName: recommendedPackage,
                  price: computedPrice,
                  lehenga: lehenga.id,
                  jewellery,
                  makeup,
                  artist: artistName,
                })
              }
              className="btn-shimmer w-full py-3.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 text-white font-semibold text-sm tracking-wide border border-[#C59B38]/45 cursor-pointer transition-colors"
            >
              Book This Bridal Look
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <a
                href={waLink(`Hi! I designed this look on your site: ${aiLookName}, ${makeup} finish, ₹${computedPrice.toLocaleString('en-IN')}. Can we plan a trial?`)}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#111111] underline decoration-[#C59B38] underline-offset-4"
              >
                Send this look to our team on WhatsApp
              </a>
              <Link
                to="/bridal"
                state={{ scrollTo: 'ai-advisor' }}
                className="font-semibold text-[#C59B38] hover:underline"
              >
                Not sure? Let AI match you from a selfie →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
