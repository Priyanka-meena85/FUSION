import React, { useEffect, useState } from 'react';
import {
  ARTIST_META,
  ARTIST_PORTRAITS,
  DREAM_TEAM_SPECIALISTS,
  FALLBACK_ARTISTS,
  HYGIENE_STANDARDS,
} from '../data/salonData';
import { CssCheck, CssCrown, CssSparkle, CssStar, ZoviLogoBackdrop, ZoviLogoMark } from './CssIcons';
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
    <section className="relative overflow-hidden reveal-section py-16 sm:py-20 px-4 bg-[#070709] text-[#F5F3EE] border-b border-white/10">
      <ZoviLogoBackdrop opacityClass="opacity-[0.08]" />
      <div className="relative z-10 max-w-5xl mx-auto space-y-14">
        {/* Zovi Atelier Creative Direction Spotlight */}
        <div className="rounded-3xl bg-[#121215]/95 backdrop-blur-xl border border-[#D9B56F]/25 p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4">
            <Tilt3DCard maxTilt={7} scale={1.02} className="rounded-2xl">
              <div className="relative h-64 rounded-2xl overflow-hidden border border-[#D9B56F]/45 bg-[#050507]">
                <img
                  src="/images/artist-mini.jpg"
                  alt="Mini Jain — Zovi Creative Director & Master Educator"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#070709]/90 text-[#D9B56F] text-[10px] font-semibold border border-[#D9B56F]/50">
                  Signature Tier · ₹45,000
                </span>
                <div className="absolute bottom-3 left-3 text-[#F5F3EE]">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
                    Zovi Creative Director
                  </div>
                  <div className="font-display text-lg font-bold">Mini Jain</div>
                </div>
              </div>
            </Tilt3DCard>
          </div>
          <div className="md:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] bg-[#070709] px-3 py-1 rounded-full border border-[#D9B56F]/30 font-bold">
                <ZoviLogoMark size={20} /> Zovi — Bridal &amp; Unisex Atelier Team
              </div>
              <span className="text-[11px] font-semibold text-[#D9B56F] bg-[#070709] border border-[#D9B56F]/40 px-2.5 py-0.5 rounded-full">
                Limited 4 Brides / Month
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE]">
              The Zovi Atelier Team &amp; Seniority Tiers
            </h2>
            <p className="text-xs sm:text-sm text-[#F5F3EE]/65 leading-relaxed">
              Reserve our <strong>Zovi Studio Team (₹20,000)</strong>, <strong>Senior Directors (₹25,000–₹35,000)</strong>, or book our <strong>Zovi Signature Atelier (₹45,000)</strong>—every artist aligns with our 16-hour luminous humidity-proof protocol.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-xl bg-[#070709] p-3 border border-white/10">
                <div className="font-display text-lg font-bold text-[#F5F3EE]">12+ Yrs</div>
                <div className="text-[10px] text-[#F5F3EE]/55 uppercase tracking-wider">Atelier Legacy</div>
              </div>
              <div className="rounded-xl bg-[#070709] p-3 border border-white/10">
                <div className="font-display text-lg font-bold text-[#D9B56F]">1,200+</div>
                <div className="text-[10px] text-[#F5F3EE]/55 uppercase tracking-wider">Brides &amp; Grooms</div>
              </div>
              <div className="rounded-xl bg-[#070709] p-3 border border-white/10">
                <div className="font-display text-lg font-bold text-[#F5F3EE]">100%</div>
                <div className="text-[10px] text-[#F5F3EE]/55 uppercase tracking-wider">Backup Guarantee</div>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onChooseArtist('Mini Jain');
                  if (onBookPackage) onBookPackage({ packageName: 'Mini Jain Signature', price: 45000, artist: 'Mini Jain' });
                }}
                className={`btn-shimmer px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer transition ${
                  isMiniSelected
                    ? 'bg-[#F5F3EE] text-[#070709]'
                    : 'bg-[#D9B56F] text-[#070709]'
                }`}
              >
                {isMiniSelected ? 'Zovi Signature Selected' : 'Book Zovi Signature (₹45,000)'}
              </button>
            </div>
          </div>
        </div>

        {/* Senior Booking Team */}
        <div>
          <div className="text-center mb-9">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B56F] bg-[#121215] px-4 py-1.5 rounded-full border border-[#D9B56F]/35">
              <CssSparkle size={10} className="text-[#D9B56F]" /> Zovi Senior Directors &amp; Specialists
            </span>
            <h3 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F3EE] mt-3">
              Unified Zovi Bridal &amp; Groom Squad
            </h3>
            <p className="text-sm text-[#F5F3EE]/60 mt-1.5">
              Every Zovi director displays verified academy credentials, pro kits, leave dates, and live availability.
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
                        ? 'bg-[#121215] text-[#F5F3EE] border-[#D9B56F] shadow-[0_24px_50px_-15px_rgba(0,0,0,0.8)]'
                        : 'bg-[#121215] text-[#F5F3EE] border-white/10 hover:border-[#D9B56F]/60'
                    }`}
                  >
                    <div>
                      <div className="relative h-52 overflow-hidden group">
                        <img
                          src={portrait}
                          alt={a.name}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#070709]/90 backdrop-blur-sm text-[11px] font-bold text-[#F5F3EE] inline-flex items-center gap-1 border border-white/10">
                          <CssStar size={11} className="text-[#D9B56F]" /> {a.rating}
                        </span>
                        {meta.tier && (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#070709]/85 text-[#D9B56F] text-[9px] font-semibold uppercase tracking-wider">
                            {meta.tier}
                          </span>
                        )}
                        {meta.nextSlot && (
                          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-[#070709]/90 border border-[#D9B56F]/60 text-[#F5F3EE] text-[10px] font-semibold">
                            {meta.nextSlot}
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-display text-lg font-bold">{a.name}</h4>
                          {meta.bridesCount && (
                            <span className="text-[10px] font-semibold text-[#D9B56F]">
                              {meta.bridesCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#D9B56F]">
                          {meta.role || a.specialty}
                        </p>
                        <p className="text-[11px] text-[#F5F3EE]/60">
                          {a.experience} · {meta.languages || 'Hindi, English'}
                        </p>
                        {meta.certifications && (
                          <p className="text-[10px] font-medium text-[#F5F3EE]/85">
                            ✓ {meta.certifications}
                          </p>
                        )}
                        {meta.brands && (
                          <div className="text-[10px] pt-1 border-t border-white/10 text-[#F5F3EE]/60">
                            Kit: {meta.brands}
                          </div>
                        )}
                        {meta.reviewQuote && (
                          <p className="text-[10px] italic pt-1 text-[#F5F3EE]/60">
                            {meta.reviewQuote}
                          </p>
                        )}
                        {a.leave_dates && (
                          <p className="text-[10px] font-semibold text-[#D9B56F]">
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
                          className="w-full py-1.5 rounded-full text-[11px] font-medium border border-white/15 bg-[#070709] text-[#F5F3EE]/80 hover:border-[#D9B56F] cursor-pointer transition"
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
                        className={`press-bounce w-full py-2.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                          isSelected
                            ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                            : 'bg-[#F5F3EE] text-[#070709] border-[#F5F3EE] hover:bg-[#D9B56F] hover:border-[#D9B56F]'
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

        {/* Wedding-Morning Parallel Specialists */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
                Parallel Zovi Wedding-Morning Squad
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F5F3EE] mt-0.5">
                Dedicated Hair Couture, Draping &amp; Nail Specialists
              </h3>
            </div>
            <span className="text-xs text-[#F5F3EE]/55">Work in sync with your Zovi makeup director</span>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {DREAM_TEAM_SPECIALISTS.map((sp) => (
              <Tilt3DCard key={sp.id} maxTilt={6} scale={1.015} className="rounded-3xl">
                <div className="h-full rounded-3xl bg-[#121215] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
                  <img
                    src={sp.image}
                    alt={sp.name}
                    className="w-full sm:w-32 h-40 sm:h-36 rounded-2xl object-cover object-top border border-[#D9B56F]/40 shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#F5F3EE] bg-[#070709] px-2.5 py-0.5 rounded-full border border-white/10">
                        {sp.badge}
                      </span>
                      <span className="text-[11px] font-bold text-[#D9B56F]">{sp.priceLabel}</span>
                    </div>
                    <h4 className="font-display text-lg font-bold text-[#F5F3EE]">{sp.name}</h4>
                    <div className="text-xs font-semibold text-[#D9B56F]">{sp.role}</div>
                    <div className="text-[11px] text-[#F5F3EE]/55">{sp.experience}</div>
                    <p className="text-xs text-[#F5F3EE]/65 leading-relaxed pt-0.5">{sp.detail}</p>
                    <button
                      type="button"
                      onClick={() => {
                        onChooseArtist('Riya Sen');
                        if (onBookPackage) {
                          onBookPackage({ packageName: sp.packageName, price: sp.price, artist: 'Riya Sen' });
                        }
                      }}
                      className="press-bounce mt-2 px-4 py-1.5 rounded-full bg-[#D9B56F] text-[#070709] text-[11px] font-bold cursor-pointer transition-colors"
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
        <div className="rounded-3xl bg-[#121215] border border-[#D9B56F]/25 p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
                Zovi Atelier Standards
              </span>
              <h3 className="font-display text-xl font-bold text-[#F5F3EE]">
                Hospital-Grade Hygiene &amp; 100% Team Backup Guarantee
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-[#D9B56F] bg-[#070709] px-3 py-1 rounded-full border border-[#D9B56F]/45">
              CIBTAC &amp; UV-C Verified
            </span>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {HYGIENE_STANDARDS.map((hs) => (
              <div key={hs.title} className="rounded-2xl bg-[#070709] p-4 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-[#F5F3EE]">
                  <span className="w-5 h-5 rounded-full bg-[#D9B56F] text-[#070709] flex items-center justify-center shrink-0">
                    <CssCheck />
                  </span>
                  <span>{hs.title}</span>
                </div>
                <p className="text-xs text-[#F5F3EE]/65 leading-relaxed">{hs.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Dedicated Royal Groom Studio */}
        <div className="rounded-3xl bg-[#121215] text-[#F5F3EE] p-6 sm:p-9 border border-[#D9B56F]/35 shadow-2xl grid lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-4">
            <Tilt3DCard maxTilt={9} scale={1.02} className="rounded-2xl">
              <div className="relative h-72 lg:h-80 rounded-2xl overflow-hidden border border-[#D9B56F]/40">
                <img
                  src="/images/groom.jpg"
                  alt="Royal Dulha Grooming Studio"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 inset-x-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
                    <CssCrown /> Zovi Dulha Studio · Unisex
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
                <p className="text-xs text-[#F5F3EE]/65 mt-1">
                  Zero cakey look · Beard sculpt, hair texture &amp; safa sync
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {GROOM_PACKS.map((gp) => (
                <div
                  key={gp.name}
                  className="rounded-2xl bg-[#070709] border border-white/12 hover:border-[#D9B56F]/60 transition p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 border border-[#D9B56F]/45 text-[#D9B56F] font-semibold">
                        {gp.tag}
                      </span>
                      <span className="font-display text-lg font-bold text-[#D9B56F]">
                        ₹{gp.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold mt-3">{gp.name}</h4>
                    <ul className="mt-3 space-y-1.5 text-[11px] text-[#F5F3EE]/75">
                      {gp.items.map((it) => (
                        <li key={it} className="flex items-center gap-2">
                          <span className="text-[#D9B56F]"><CssCheck /></span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookGroom(gp)}
                    className="btn-shimmer mt-5 w-full py-2.5 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewLook(null)}
        >
          <div
            className="bg-[#121215] text-[#F5F3EE] rounded-3xl max-w-sm w-full overflow-hidden border border-[#D9B56F]/50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-80 overflow-hidden relative">
              <img src={previewLook.img} alt={previewLook.name} className="w-full h-full object-cover object-top" />
              <button
                type="button"
                onClick={() => setPreviewLook(null)}
                className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#070709]/90 text-xs font-bold text-[#F5F3EE] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#D9B56F] font-bold">
                    Zovi Signature Portfolio
                  </div>
                  <div className="font-display text-lg font-bold text-[#F5F3EE]">{previewLook.name}</div>
                  <div className="text-xs text-[#F5F3EE]/55">{previewLook.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChooseArtist(previewLook.name);
                    setPreviewLook(null);
                  }}
                  className="px-4 py-2 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
                >
                  Select
                </button>
              </div>
              {previewLook.quote && (
                <p className="text-[11px] italic text-[#F5F3EE]/65 border-t border-white/10 pt-2.5">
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
