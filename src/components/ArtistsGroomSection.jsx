import React, { useEffect, useState } from 'react';
import {
  ARTIST_META,
  ARTIST_PORTRAITS,
  DREAM_TEAM_SPECIALISTS,
  FALLBACK_ARTISTS,
  HYGIENE_STANDARDS,
  getPortraitFocusClass,
} from '../data/salonData';
import { CssCheck, CssCrown, CssSparkle, CssStar, ZoviLogoMark } from './CssIcons';
import { Tilt3DCard } from './ThreeDShowcase';

const GROOM_PACKS = [
  {
    name: 'Royal Groom Package',
    price: 8000,
    tag: 'Most Popular',
    items: ['Matte HD Camera-Ready Base', 'Beard Sculpt & Steam', 'Hair Styling & Safa Setting'],
  },
  {
    name: 'Groom Pre-Wedding Glow',
    price: 3499,
    tag: 'D-3 Prep',
    items: ['Charcoal De-Tan Facial', 'Keratin Hair Spa', 'Under-Eye & Lip Hydration'],
  },
  {
    name: 'Dulha + Best Man Duo',
    price: 12999,
    tag: 'Value Duo',
    items: ['Groom HD + Hair', 'Best Man / Brother Styling', 'Touch-Up Kit Included'],
  },
];

export default function ArtistsGroomSection({
  selectedArtist,
  onChooseArtist,
  onBookGroom,
  onBookPackage,
}) {
  const [artists, setArtists] = useState(FALLBACK_ARTISTS);
  const [previewLook, setPreviewLook] = useState(null);

  useEffect(() => {
    fetch('/api/artists')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (d?.artists?.length) setArtists(d.artists);
      })
      .catch(() => {});
  }, []);

  const isMiniSelected = selectedArtist === 'Mini Jain';

  return (
    <section className="reveal-section py-16 sm:py-20 px-4 bg-white border-b border-[#111111]/8">
      <div className="max-w-5xl mx-auto space-y-14">
        {/* Founder & Creative Director Spotlight: Mini Jain (Signature Tier) */}
        <div className="rounded-3xl bg-[#F5F5F7] border border-[#111111]/10 p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(17,17,17,0.07)] grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4">
            <Tilt3DCard maxTilt={7} scale={1.02} className="rounded-2xl">
              <div className="relative h-72 rounded-2xl overflow-hidden border border-[#C59B38]/45">
                <img
                loading="lazy"
                  src="/images/artist-mini.jpg"
                  alt="Mini Jain — Founder & Master Bridal Educator"
                  className={`w-full h-full object-cover ${getPortraitFocusClass('/images/artist-mini.jpg')}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#111111]/90 text-[#C59B38] text-[10px] font-semibold border border-[#C59B38]/50">
                  Signature Tier · ₹45,000
                </span>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                    Founder &amp; Master Educator
                  </div>
                  <div className="font-display text-lg font-bold">Mini Jain</div>
                </div>
              </div>
            </Tilt3DCard>
          </div>
          <div className="md:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#111111] bg-white px-3 py-1 rounded-full border border-[#111111]/10 font-bold">
                <ZoviLogoMark size={28} /> Zovi — Bridal &amp; Unisex Atelier Team
              </div>
              <span className="text-[11px] font-semibold text-[#111111] bg-white border border-[#C59B38]/50 px-2.5 py-0.5 rounded-full">
                Limited 4 Brides / Month
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
              Curated Team &amp; Seniority Tiers Under Mini Jain
            </h2>
            <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
              Choose between our <strong>Studio Team (₹20,000)</strong>, <strong>Senior Directors (₹25,000–₹35,000)</strong>, or book <strong>Mini Jain Signature (₹45,000)</strong> personally—all trained in our skin-first 16-hour humidity-proof protocol.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-xl bg-white p-3 border border-[#111111]/10">
                <div className="font-display text-lg font-bold text-[#111111]">12+ Yrs</div>
                <div className="text-[10px] text-[#111111]/55 uppercase tracking-wider">Studio Legacy</div>
              </div>
              <div className="rounded-xl bg-white p-3 border border-[#111111]/10">
                <div className="font-display text-lg font-bold text-[#C59B38]">1,200+</div>
                <div className="text-[10px] text-[#111111]/55 uppercase tracking-wider">Brides &amp; Grooms</div>
              </div>
              <div className="rounded-xl bg-white p-3 border border-[#111111]/10">
                <div className="font-display text-lg font-bold text-[#111111]">100%</div>
                <div className="text-[10px] text-[#111111]/55 uppercase tracking-wider">Backup Guarantee</div>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onChooseArtist('Mini Jain');
                  if (onBookPackage) onBookPackage({ packageName: 'Mini Jain Signature', price: 45000, artist: 'Mini Jain' });
                }}
                className={`btn-shimmer px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                  isMiniSelected
                    ? 'bg-[#C59B38] text-[#111111] border border-[#111111]'
                    : 'bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/40 text-white'
                }`}
              >
                {isMiniSelected ? 'Mini Jain Signature Selected' : 'Book Mini Jain Signature (₹45,000)'}
              </button>
            </div>
          </div>
        </div>

        {/* Senior Booking Team */}
        <div>
          <div className="text-center mb-9">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-[#F5F5F7] px-4 py-1.5 rounded-full border border-[#C59B38]/40">
              <CssSparkle size={10} className="text-[#C59B38]" /> Seniority Tiers &amp; Directors
            </span>
            <h3 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
              Senior Directors &amp; Studio Specialists
            </h3>
            <p className="text-sm text-[#111111]/60 mt-1.5">
              Every card displays verified academy credentials, pro kits, leave dates, and live availability.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {artists.map((a) => {
              const isSelected = selectedArtist === a.name;
              const portrait = ARTIST_PORTRAITS[a.name] || '/images/artist-neha.jpg';
              const meta = ARTIST_META[a.name] || {};

              return (
                <Tilt3DCard key={a.id} maxTilt={8} scale={1.02} className="rounded-3xl">
                  <div
                    className={`h-full rounded-3xl overflow-hidden border transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#111111] text-white border-[#C59B38] shadow-[0_24px_50px_-15px_rgba(17,17,17,0.32)]'
                        : 'bg-[#F5F5F7] text-[#111111] border-[#111111]/10 shadow-xs hover:border-[#C59B38]/70'
                    }`}
                  >
                    <div>
                      <div className="relative h-64 overflow-hidden group">
                        <img
                loading="lazy"
                          src={portrait}
                          alt={a.name}
                          className={`w-full h-full object-cover ${getPortraitFocusClass(portrait)} transition-transform duration-500 group-hover:scale-105`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-bold text-[#111111] inline-flex items-center gap-1 shadow-xs">
                          <CssStar size={11} className="text-[#C59B38]" /> {a.rating}
                        </span>
                        {meta.tier && (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#111111]/85 text-[#C59B38] text-[9px] font-semibold uppercase tracking-wider">
                            {meta.tier}
                          </span>
                        )}
                        {meta.nextSlot && (
                          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-[#111111]/90 border border-[#C59B38]/60 text-white text-[10px] font-semibold">
                            {meta.nextSlot}
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-display text-lg font-bold">{a.name}</h4>
                          {meta.bridesCount && (
                            <span className={`text-[10px] font-semibold ${isSelected ? 'text-[#C59B38]' : 'text-[#111111]/55'}`}>
                              {meta.bridesCount}
                            </span>
                          )}
                        </div>
                        <p className={`text-xs font-semibold ${isSelected ? 'text-[#C59B38]' : 'text-[#111111]/80'}`}>
                          {meta.role || a.specialty}
                        </p>
                        <p className={`text-[11px] ${isSelected ? 'text-white/75' : 'text-[#111111]/55'}`}>
                          {a.experience} · {meta.languages || 'Hindi, English'}
                        </p>
                        {meta.certifications && (
                          <p className={`text-[10px] font-medium ${isSelected ? 'text-[#C59B38]' : 'text-[#111111]/80'}`}>
                            ✓ {meta.certifications}
                          </p>
                        )}
                        {meta.brands && (
                          <div className={`text-[10px] pt-1 border-t ${isSelected ? 'border-white/10 text-white/70' : 'border-[#111111]/10 text-[#111111]/55'}`}>
                            Kit: {meta.brands}
                          </div>
                        )}
                        {meta.reviewQuote && (
                          <p className={`text-[10px] italic pt-1 ${isSelected ? 'text-white/70' : 'text-[#111111]/55'}`}>
                            {meta.reviewQuote}
                          </p>
                        )}
                        {a.leave_dates && (
                          <p className={`text-[10px] font-semibold ${isSelected ? 'text-[#C59B38]' : 'text-[#C59B38]'}`}>
                            Booked / Leave: {a.leave_dates}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 space-y-2">
                      {meta.signatureLook && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewLook({
                              name: a.name,
                              role: meta.role || a.specialty,
                              img: meta.signatureLook,
                              quote: meta.reviewQuote,
                            })
                          }
                          className={`w-full py-1.5 rounded-full text-[11px] font-medium border cursor-pointer transition ${
                            isSelected
                              ? 'border-white/25 text-white/85 hover:bg-white/10'
                              : 'border-[#111111]/15 bg-white text-[#111111]/70 hover:border-[#C59B38]'
                          }`}
                        >
                          View Signature Work
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onChooseArtist(a.name);
                          if (onBookPackage && a.name === 'Simran Verma') {
                            onBookPackage({ packageName: 'Studio Team Bridal', price: 20000, artist: a.name });
                          }
                        }}
                        className={`press-bounce w-full py-2.5 rounded-full text-xs font-semibold border cursor-pointer transition ${
                          isSelected
                            ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]'
                            : 'bg-[#111111] text-white border-[#111111] hover:border-[#C59B38]'
                        }`}
                      >
                        {isSelected ? 'Selected for Booking' : 'Choose Artist'}
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        </div>

        {/* Wedding-Morning Parallel Specialists (Hair/Draping + Nail Art) */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                Parallel Wedding-Morning Execution
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111111] mt-0.5">
                Dedicated Hair Couture, Draping &amp; Nail Specialists
              </h3>
            </div>
            <span className="text-xs text-[#111111]/55">Work in sync with your makeup director for on-time pheras</span>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {DREAM_TEAM_SPECIALISTS.map((sp) => (
              <Tilt3DCard key={sp.id} maxTilt={6} scale={1.015} className="rounded-3xl">
                <div className="h-full rounded-3xl bg-[#F5F5F7] border border-[#111111]/10 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 shadow-xs">
                  <img
                loading="lazy"
                    src={sp.image}
                    alt={sp.name}
                    className={`w-full sm:w-32 h-44 sm:h-40 rounded-2xl object-cover ${getPortraitFocusClass(sp.image)} border border-[#C59B38]/40 shrink-0`}
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#111111] bg-white px-2.5 py-0.5 rounded-full border border-[#111111]/10">
                        {sp.badge}
                      </span>
                      <span className="text-[11px] font-bold text-[#C59B38]">{sp.priceLabel}</span>
                    </div>
                    <h4 className="font-display text-lg font-bold text-[#111111]">{sp.name}</h4>
                    <div className="text-xs font-semibold text-[#111111]/80">{sp.role}</div>
                    <div className="text-[11px] text-[#111111]/55">{sp.experience}</div>
                    <p className="text-xs text-[#111111]/65 leading-relaxed pt-0.5">{sp.detail}</p>
                    <button
                      type="button"
                      onClick={() => {
                        onChooseArtist('Riya Sen');
                        if (onBookPackage) {
                          onBookPackage({ packageName: sp.packageName, price: sp.price, artist: 'Riya Sen' });
                        }
                      }}
                      className="press-bounce mt-2 px-4 py-1.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/35 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      Book With {sp.name.split(' ')[0]}
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>

        {/* UV-C Hygiene & 100% Team Backup Guarantee */}
        <div className="rounded-3xl bg-[#F5F5F7] border border-[#111111]/10 p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                Zovi Atelier Standards
              </span>
              <h3 className="font-display text-xl font-bold text-[#111111]">
                Hospital-Grade Hygiene &amp; 100% Team Backup Guarantee
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-[#111111] bg-white px-3 py-1 rounded-full border border-[#C59B38]/45">
              CIBTAC &amp; UV-C Verified
            </span>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {HYGIENE_STANDARDS.map((hs) => (
              <div key={hs.title} className="rounded-2xl bg-white p-4 border border-[#111111]/8 space-y-1.5">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-[#111111]">
                  <span className="w-5 h-5 rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center shrink-0">
                    <CssCheck />
                  </span>
                  <span>{hs.title}</span>
                </div>
                <p className="text-xs text-[#111111]/65 leading-relaxed">{hs.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Dedicated Royal Groom Studio */}
        <div className="rounded-3xl bg-[#111111] text-white p-6 sm:p-9 border border-[#C59B38]/35 shadow-2xl grid lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-4">
            <Tilt3DCard maxTilt={9} scale={1.02} className="rounded-2xl">
              <div className="relative h-72 lg:h-80 rounded-2xl overflow-hidden border border-[#C59B38]/40">
                <img
                loading="lazy"
                  src="/images/groom.jpg"
                  alt="Royal Dulha Grooming Studio"
                  className={`w-full h-full object-cover ${getPortraitFocusClass('/images/groom.jpg')}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 inset-x-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                    <CssCrown /> Dulha Studio · Unisex
                  </span>
                  <div className="font-display text-lg font-bold">Matte Camera Finish</div>
                </div>
              </div>
            </Tilt3DCard>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Royal Groom Packages
                </h3>
                <p className="text-xs text-white/65 mt-1">
                  Zero cakey look · Beard sculpt, hair texture &amp; safa sync
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {GROOM_PACKS.map((gp) => (
                <div
                  key={gp.name}
                  className="rounded-2xl bg-white/[0.04] border border-white/15 hover:border-[#C59B38]/60 transition p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 border border-[#C59B38]/45 text-[#C59B38] font-semibold">
                        {gp.tag}
                      </span>
                      <span className="font-display text-lg font-bold text-[#C59B38]">
                        ₹{gp.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold mt-3">{gp.name}</h4>
                    <ul className="mt-3 space-y-1.5 text-[11px] text-white/75">
                      {gp.items.map((it) => (
                        <li key={it} className="flex items-center gap-2">
                          <span className="text-[#C59B38]"><CssCheck /></span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookGroom(gp)}
                    className="btn-shimmer mt-5 w-full py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
                  >
                    Book Groom Slot
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Signature Portfolio Modal */}
      {previewLook && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewLook(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full overflow-hidden border border-[#C59B38]/50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-80 sm:h-96 overflow-hidden relative">
              <img src={previewLook.img} alt={previewLook.name} className={`w-full h-full object-cover ${getPortraitFocusClass(previewLook.img)}`} />
              <button
                type="button"
                onClick={() => setPreviewLook(null)}
                className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#111111] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#C59B38] font-bold">
                    Signature Portfolio
                  </div>
                  <div className="font-display text-lg font-bold text-[#111111]">{previewLook.name}</div>
                  <div className="text-xs text-[#111111]/55">{previewLook.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChooseArtist(previewLook.name);
                    setPreviewLook(null);
                  }}
                  className="px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-semibold cursor-pointer"
                >
                  Select
                </button>
              </div>
              {previewLook.quote && (
                <p className="text-[11px] italic text-[#111111]/65 border-t border-[#111111]/10 pt-2.5">
                  {previewLook.quote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
