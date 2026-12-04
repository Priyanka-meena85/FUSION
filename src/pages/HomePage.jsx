import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HeroMirror from '../components/HeroMirror';
import LookFinder from '../components/LookFinder';
import AiStudioMirror from '../components/AiStudioMirror';
import ArtistsGroomSection from '../components/ArtistsGroomSection';
import BookingFlow from '../components/BookingFlow';
import ServicesCalculator from '../components/ServicesCalculator';
import GallerySection from '../components/GallerySection';
import ReviewsReferral from '../components/ReviewsReferral';
import FaqSection from '../components/FaqSection';
import { useLang } from '../context/LangContext';
import { PRO_BRANDS } from '../data/salonData';
import { CssCheck, CssClock, CssSparkle } from '../components/CssIcons';
import { Reveal3DSection, Tilt3DCard } from '../components/ThreeDShowcase';

function formatTimer(ms) {
  if (ms <= 0) return '00:00:00';
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, '0')).join(':');
}

const SIGNATURE_TIERS = [
  {
    name: 'HD Bridal',
    title: 'HD Royal Bridal',
    price: 25000,
    advance: 10000,
    duration: '3.5 Hrs',
    badge: 'Most Booked',
    image: '/images/bride-red.jpg',
    points: ['Satin-matte 16-hr waterproof HD base', 'D-7 shade trial + dupatta & jewellery setting', 'False lashes, hair extensions prep & touch-up kit'],
  },
  {
    name: 'Airbrush Bridal',
    title: 'Airbrush Couture',
    price: 35000,
    advance: 10000,
    duration: '4 Hrs',
    badge: 'Luxury Choice',
    image: '/images/bride-pastel.jpg',
    points: ['Temptu silicone-free featherlight airbrush mist', 'Sweat & flash-proof for outdoor/daylight pheras', 'Includes 1 Pre-Bridal Hydra clean-up session'],
  },
  {
    name: 'Groom Package',
    title: 'Royal Dulha Studio',
    price: 8000,
    advance: 2500,
    duration: '2 Hrs',
    badge: 'Unisex Studio',
    image: '/images/groom.jpg',
    points: ['Zero-cakey matte HD skin correction', 'Precision beard sculpt, steam & hair styling', 'Safa & kalgi coordination before baraat'],
  },
];

const SUITE_SHORTCUTS = [
  {
    title: 'Pre-Bridal Quiz & OTP Portal',
    desc: 'Get your D-45 skin/heritage blueprint or log in cross-device via Phone + OTP.',
    to: '/bridal',
    cta: 'Open Bridal Suite →',
  },
  {
    title: 'Custom Nail & Siders Configurator',
    desc: 'Pick nail shape, extension length & 24K foil finishes or build a family group pack.',
    to: '/services',
    cta: 'Configure Nails & Services →',
  },
  {
    title: '24×7 AI Chat & WhatsApp Bot',
    desc: 'Test instant Hindi/English/Marwari availability replies and human artist handover.',
    to: '/book',
    cta: 'Try Booking Concierge →',
  },
];

export default function HomePage({
  preselectedLook,
  selectedArtist,
  onSelectLookForBooking,
  onChooseArtist,
  onBookGroom,
  onBookingSuccess,
}) {
  const navigate = useNavigate();
  const { t } = useLang();
  const [expiresAt] = useState(() => Date.now() + (47 * 3600 + 12 * 60) * 1000);
  const [now, setNow] = useState(Date.now());
  const [calendarStats, setCalendarStats] = useState({ available: 24, hold: 2, locked: 2 });

  useEffect(() => {
    const tmr = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tmr);
  }, []);

  useEffect(() => {
    fetch('/api/calendar')
      .then((r) => r.json())
      .then((d) => {
        if (!d.dates) return;
        const available = d.dates.filter((x) => x.status === 'available').length;
        const hold = d.dates.filter((x) => x.status === 'hold').length;
        const locked = d.dates.filter((x) => x.status === 'locked').length;
        setCalendarStats({ available, hold, locked });
      })
      .catch(() => {});
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookLook = (lookData) => {
    onSelectLookForBooking(lookData);
    scrollTo('book');
  };

  return (
    <>
      {/* 1. Minimal White & 3D Hero Magical Mirror */}
      <HeroMirror
        onTryLook={() => scrollTo('looks')}
        onCheckDate={() => scrollTo('book')}
        onOpenAdmin={() => navigate('/admin')}
      />

      {/* 2. Live 48-Hr Inventory & Date Lock Bar */}
      <section className="px-4 -mt-9 relative z-20">
        <div className="max-w-5xl mx-auto">
          <Tilt3DCard maxTilt={3} scale={1.005} className="rounded-2xl">
            <div className="rounded-2xl bg-[#121215]/95 backdrop-blur-2xl text-[#F5F3EE] border border-[#D9B56F]/30 p-4 sm:px-6 sm:py-4 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.8)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#070709] border border-[#D9B56F]/45 flex items-center justify-center text-[#D9B56F] shrink-0">
                  <CssClock />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold inline-flex items-center gap-1.5">
                    <CssSparkle size={10} className="text-[#D9B56F]" /> Live Inventory · {calendarStats.available} Open · {calendarStats.hold} Holds · {calendarStats.locked} Locked
                  </div>
                  <p className="text-xs text-[#F5F3EE]/65 mt-0.5">
                    12-month Muhurat calendar with Morning &amp; Evening shift locks. Unpaid holds auto-release in 48 hours.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#F5F3EE] tracking-wider">
                  {formatTimer(expiresAt - now)}
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('book')}
                  className="btn-shimmer px-5 py-2.5 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold tracking-wide cursor-pointer transition-colors"
                >
                  {t('lockNow')}
                </button>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* Authentic Pro Kits Strip */}
      <section className="py-6 px-4 bg-[#070709] border-b border-white/10 mt-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#F5F3EE]/55 font-semibold shrink-0">
            100% Authentic Pro Kits &amp; Single-Use Hygiene
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            {PRO_BRANDS.map((brand) => (
              <span key={brand} className="font-display text-xs sm:text-sm font-semibold text-[#F5F3EE]/85 tracking-wide">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Zovi Obsidian Atelier + Signature Packages Comparison */}
      <Reveal3DSection className="py-14 px-4 bg-[#070709]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="rounded-3xl overflow-hidden border border-[#D9B56F]/25 shadow-[0_20px_56px_-22px_rgba(0,0,0,0.85)] grid md:grid-cols-12 items-center bg-[#050507]">
            <div className="md:col-span-6 h-64 sm:h-72 overflow-hidden relative bg-[#050507] flex items-center justify-center p-6">
              <img
                src="/images/zovi-logo.jpg"
                alt="Zovi — Bridal & Unisex Atelier"
                className="w-full h-full object-contain"
              />
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-dark text-[10px] font-semibold uppercase tracking-widest text-[#D9B56F]">
                Naka Madar · Zovi Atelier
              </div>
            </div>
            <div className="md:col-span-6 p-6 sm:p-9 space-y-3 bg-[#121215]">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#D9B56F] font-bold">
                The Zovi Atelier Experience
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE] leading-snug">
                Private Bridal Suites &amp; Obsidian Vanity Mirrors
              </h2>
              <p className="text-xs sm:text-sm text-[#F5F3EE]/65 leading-relaxed">
                Daylight-calibrated vanity mirrors, UV-C tool sterilization, private bridal suites, and a dedicated unisex groom studio under Zovi Bridal &amp; Unisex Atelier.
              </p>
              <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-medium text-[#F5F3EE]/80">
                <span className="px-3 py-1 rounded-full bg-[#070709] border border-white/10">True Daylight CRI Mirrors</span>
                <span className="px-3 py-1 rounded-full bg-[#070709] border border-white/10">Private Bridal Suite</span>
                <span className="px-3 py-1 rounded-full bg-[#070709] border border-white/10">Unisex Groom Studio</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
                  Signature Bridal &amp; Groom Tiers
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE] mt-1">
                  Compare &amp; Reserve in One Click
                </h2>
              </div>
              <Link to="/services" className="text-xs font-semibold text-[#D9B56F] underline decoration-[#D9B56F]/60 underline-offset-4">
                Explore Full Rate Card &amp; Nail Studio &rarr;
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {SIGNATURE_TIERS.map((tier) => (
                <Tilt3DCard key={tier.name} maxTilt={7} scale={1.015} className="rounded-3xl">
                  <div className="h-full bg-[#121215] rounded-3xl overflow-hidden border border-white/10 hover:border-[#D9B56F]/50 transition flex flex-col justify-between">
                    <div>
                      <div className="relative h-48 overflow-hidden">
                        <img src={tier.image} alt={tier.title} className="w-full h-full object-cover object-top" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#070709]/90 border border-[#D9B56F]/40 text-[#D9B56F] text-[10px] font-bold">
                          {tier.badge}
                        </span>
                        <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between text-[#F5F3EE]">
                          <span className="font-display text-lg font-bold">{tier.title}</span>
                          <span className="font-display text-lg font-bold text-[#D9B56F]">
                            ₹{tier.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] text-[#F5F3EE]/55">
                          <span>Session: {tier.duration}</span>
                          <span>Advance: ₹{tier.advance.toLocaleString('en-IN')}</span>
                        </div>
                        <ul className="space-y-1.5 text-xs text-[#F5F3EE]/80 pt-1">
                          {tier.points.map((pt) => (
                            <li key={pt} className="flex items-start gap-2">
                              <span className="text-[#D9B56F] mt-0.5"><CssCheck /></span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => handleBookLook({ packageName: tier.name, price: tier.price })}
                        className="btn-shimmer w-full py-2.5 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer transition-colors"
                      >
                        Select &amp; Check Dates
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              ))}
            </div>
          </div>
        </div>
      </Reveal3DSection>

      {/* 4. Look Finder + Real-Time Camera AR Mirror */}
      <Reveal3DSection>
        <LookFinder onBookLook={handleBookLook} />
      </Reveal3DSection>
      <Reveal3DSection>
        <AiStudioMirror onApplyRecommendation={handleBookLook} />
      </Reveal3DSection>

      {/* 5. Founder, Senior Directors, Parallel Squad & Hygiene Guarantee */}
      <Reveal3DSection>
        <ArtistsGroomSection
          selectedArtist={selectedArtist}
          onChooseArtist={(name) => {
            onChooseArtist(name);
            scrollTo('book');
          }}
          onBookGroom={(gp) => {
            onBookGroom(gp);
            scrollTo('book');
          }}
          onBookPackage={handleBookLook}
        />
      </Reveal3DSection>

      {/* 6. 3-Click Rolling 12-Month Booking Flow */}
      <Reveal3DSection>
        <BookingFlow
          preselectedLook={preselectedLook}
          selectedArtist={selectedArtist}
          onBookingSuccess={onBookingSuccess}
        />
      </Reveal3DSection>

      {/* 7. Quick Salon Rate Card & Studio Suites Hub */}
      <Reveal3DSection>
        <ServicesCalculator onTokenBooked={onBookingSuccess} />
      </Reveal3DSection>

      <Reveal3DSection className="py-10 px-4 bg-[#070709] border-t border-white/10">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4">
          {SUITE_SHORTCUTS.map((sc) => (
            <Link
              key={sc.to}
              to={sc.to}
              className="press-bounce rounded-2xl bg-[#121215] p-5 border border-white/10 hover:border-[#D9B56F] shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#F5F3EE]">{sc.title}</h3>
                <p className="text-xs text-[#F5F3EE]/60 mt-1 leading-relaxed">{sc.desc}</p>
              </div>
              <span className="text-xs font-bold text-[#D9B56F]">{sc.cta}</span>
            </Link>
          ))}
        </div>
      </Reveal3DSection>

      {/* 8. Before/After Gallery & Artist-Filtered Reviews */}
      <Reveal3DSection>
        <GallerySection />
      </Reveal3DSection>
      <Reveal3DSection>
        <ReviewsReferral />
      </Reveal3DSection>

      {/* 9. Concise FAQ & Admin Link */}
      <Reveal3DSection>
        <FaqSection />
      </Reveal3DSection>

      <section className="py-8 px-4 bg-[#070709] text-center border-t border-[#D9B56F]/20">
        <Link
          to="/admin"
          className="press-bounce inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D9B56F]/60 text-[#D9B56F] text-xs font-semibold hover:bg-[#D9B56F] hover:text-[#070709] transition"
        >
          Open Protected Zovi Admin Dashboard (PIN: 2026) &rarr;
        </Link>
      </section>
    </>
  );
}
