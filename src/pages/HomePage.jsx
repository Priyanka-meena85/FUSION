import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import HeroMirror from '../components/HeroMirror';
import LookFinder from '../components/LookFinder';
import HomeAiTeaser from '../components/HomeAiTeaser';
import HowItWorks from '../components/HowItWorks';
import ArtistsGroomSection from '../components/ArtistsGroomSection';
import BookingFlow from '../components/BookingFlow';
import ServicesCalculator from '../components/ServicesCalculator';
import GallerySection from '../components/GallerySection';
import ReviewsReferral from '../components/ReviewsReferral';
import FaqSection from '../components/FaqSection';
import { useLang } from '../context/LangContext';
import { PRO_BRANDS, getPortraitFocusClass } from '../data/salonData';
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
    fetch(`/api/calendar?month=${new Date().toISOString().slice(0, 7)}`)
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

  const location = useLocation();
  useEffect(() => {
    const id = location.state?.scrollTo;
    if (!id) return undefined;
    const tm = setTimeout(() => scrollTo(id), 300);
    return () => clearTimeout(tm);
  }, [location.state]);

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
        onTryAi={() => navigate('/bridal', { state: { scrollTo: 'ai-advisor' } })}
        onOpenAdmin={() => navigate('/admin')}
      />

      {/* 2. Live 48-Hr Inventory & Date Lock Bar */}
      <section className="px-4 -mt-9 relative z-20">
        <div className="max-w-5xl mx-auto">
          <Tilt3DCard maxTilt={3} scale={1.005} className="rounded-2xl">
            <div className="rounded-2xl bg-white/95 backdrop-blur-2xl text-[#111111] border border-[#111111]/10 p-4 sm:px-6 sm:py-4 shadow-[0_20px_50px_-18px_rgba(17,17,17,0.12)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#F5F5F7] border border-[#C59B38]/45 flex items-center justify-center text-[#C59B38] shrink-0">
                  <CssClock />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#111111] font-bold inline-flex items-center gap-1.5">
                    <CssSparkle size={10} className="text-[#C59B38]" /> Live Inventory · {calendarStats.available} Open · {calendarStats.hold} Holds · {calendarStats.locked} Locked
                  </div>
                  <p className="text-xs text-[#111111]/60 mt-0.5">
                    12-month Muhurat calendar with Morning &amp; Evening shift locks. Unpaid holds auto-release in 48 hours.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#111111] tracking-wider">
                  {formatTimer(expiresAt - now)}
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('book')}
                  className="btn-shimmer px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/45 text-white text-xs font-semibold tracking-wide cursor-pointer transition-colors"
                >
                  {t('lockNow')}
                </button>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* Authentic Pro Kits Strip */}
      <section className="py-6 px-4 bg-white border-b border-[#111111]/8 mt-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#111111]/55 font-semibold shrink-0">
            100% Authentic Pro Kits &amp; Single-Use Hygiene
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            {PRO_BRANDS.map((brand) => (
              <span key={brand} className="font-display text-xs sm:text-sm font-semibold text-[#111111]/80 tracking-wide">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />
      <HomeAiTeaser />

      {/* 3. White Atelier + Signature Packages Comparison */}
      <Reveal3DSection className="py-14 px-4 bg-white">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="rounded-3xl overflow-hidden border border-[#111111]/10 shadow-[0_20px_56px_-22px_rgba(17,17,17,0.09)] grid md:grid-cols-12 items-center bg-[#F5F5F7]">
            <div className="md:col-span-6 h-64 sm:h-80 overflow-hidden relative">
              <img
                src="/images/salon-interior.jpg"
                alt="Zovi Luxury White Bridal Studio Interior in Ajmer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-white text-[10px] font-semibold uppercase tracking-widest text-[#111111]">
                Naka Madar · Ajmer Atelier
              </div>
            </div>
            <div className="md:col-span-6 p-6 sm:p-9 space-y-3">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B38] font-bold">
                The White Atelier Experience
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] leading-snug">
                Serene White Suites &amp; Backlit Gold Mirrors
              </h2>
              <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
                Daylight-calibrated vanity mirrors, UV-C tool sterilization, private bridal suites, and a dedicated unisex groom studio.
              </p>
              <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-medium text-[#111111]/80">
                <span className="px-3 py-1 rounded-full bg-white border border-[#111111]/10">True Daylight CRI Mirrors</span>
                <span className="px-3 py-1 rounded-full bg-white border border-[#111111]/10">Private Bridal Suite</span>
                <span className="px-3 py-1 rounded-full bg-white border border-[#111111]/10">Unisex Groom Studio</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
                  Signature Bridal &amp; Groom Tiers
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                  Compare &amp; Reserve in One Click
                </h2>
              </div>
              <Link to="/services" className="text-xs font-semibold text-[#111111] underline decoration-[#C59B38] underline-offset-4">
                Explore Full Rate Card &amp; Nail Studio &rarr;
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {SIGNATURE_TIERS.map((tier) => (
                <Tilt3DCard key={tier.name} maxTilt={7} scale={1.015} className="rounded-3xl">
                  <div className="h-full bg-white rounded-3xl overflow-hidden border border-[#111111]/10 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="relative h-60 sm:h-64 overflow-hidden">
                        <img
                          src={tier.image}
                          alt={tier.title}
                          className={`w-full h-full object-cover ${getPortraitFocusClass(tier.image)}`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#111111] text-[10px] font-bold">
                          {tier.badge}
                        </span>
                        <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between text-white">
                          <span className="font-display text-lg font-bold">{tier.title}</span>
                          <span className="font-display text-lg font-bold text-[#C59B38]">
                            ₹{tier.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] text-[#111111]/55">
                          <span>Session: {tier.duration}</span>
                          <span>Advance: ₹{tier.advance.toLocaleString('en-IN')}</span>
                        </div>
                        <ul className="space-y-1.5 text-xs text-[#111111]/75 pt-1">
                          {tier.points.map((pt) => (
                            <li key={pt} className="flex items-start gap-2">
                              <span className="text-[#C59B38] mt-0.5"><CssCheck /></span>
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
                        className="btn-shimmer w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/35 text-white text-xs font-semibold cursor-pointer transition-colors"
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

      <Reveal3DSection className="py-10 px-4 bg-[#F5F5F7] border-t border-[#111111]/8">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4">
          {SUITE_SHORTCUTS.map((sc) => (
            <Link
              key={sc.to}
              to={sc.to}
              className="press-bounce rounded-2xl bg-white p-5 border border-[#111111]/10 hover:border-[#C59B38] shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#111111]">{sc.title}</h3>
                <p className="text-xs text-[#111111]/60 mt-1 leading-relaxed">{sc.desc}</p>
              </div>
              <span className="text-xs font-bold text-[#111111] underline decoration-[#C59B38] underline-offset-4">{sc.cta}</span>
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

      <section className="py-8 px-4 bg-[#111111] text-center border-t border-[#C59B38]/25">
        <Link
          to="/admin"
          className="press-bounce inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#C59B38]/60 text-[#C59B38] text-xs font-semibold hover:bg-[#C59B38] hover:text-[#111111] transition"
        >
          Owner &amp; staff sign-in &rarr;
        </Link>
      </section>
    </>
  );
}
