import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HeroMirror from '../components/HeroMirror';
import LookFinder from '../components/LookFinder';
import AiStudioMirror from '../components/AiStudioMirror';
import ArtistsGroomSection from '../components/ArtistsGroomSection';
import BookingFlow from '../components/BookingFlow';
import ChatbotDemo from '../components/ChatbotDemo';
import BridalJourney from '../components/BridalJourney';
import ServicesCalculator from '../components/ServicesCalculator';
import GallerySection from '../components/GallerySection';
import ReviewsReferral from '../components/ReviewsReferral';
import FestivalOffers from '../components/FestivalOffers';
import LoyaltyMembership from '../components/LoyaltyMembership';
import FaqSection from '../components/FaqSection';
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

export default function HomePage({
  preselectedLook,
  selectedArtist,
  onSelectLookForBooking,
  onChooseArtist,
  onBookGroom,
  onBookingSuccess,
}) {
  const navigate = useNavigate();
  const [expiresAt] = useState(() => Date.now() + (47 * 3600 + 12 * 60) * 1000);
  const [now, setNow] = useState(Date.now());
  const [calendarStats, setCalendarStats] = useState({ available: 24, hold: 2, locked: 2 });

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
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
      {/* Screen 1: Minimal Luxury White & 3D Hero Magical Mirror */}
      <HeroMirror
        onTryLook={() => scrollTo('looks')}
        onCheckDate={() => scrollTo('book')}
        onOpenAdmin={() => navigate('/admin')}
      />

      {/* Live 48-Hr Date Lock Minimal Floating Bar */}
      <section className="px-4 -mt-9 relative z-20">
        <div className="max-w-5xl mx-auto">
          <Tilt3DCard maxTilt={3} scale={1.005} className="rounded-2xl">
            <div className="rounded-2xl bg-white/95 backdrop-blur-xl text-[#111111] border border-[#C9A227]/35 p-4 sm:px-6 sm:py-4 shadow-[0_20px_50px_-15px_rgba(17,17,17,0.14)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#C9A227]/50 flex items-center justify-center text-[#9E1B2B] shrink-0">
                  <CssClock />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#9E1B2B] font-bold inline-flex items-center gap-1.5">
                    <CssSparkle size={10} className="text-[#C9A227]" /> Live Feb 2026 Inventory · {calendarStats.available} Open · {calendarStats.hold} Holds · {calendarStats.locked} Locked
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Unpaid date holds auto-release after 48 hours. Reserve your wedding slot before timer expiry.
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
                  className="btn-shimmer px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#9E1B2B] text-white text-xs font-semibold tracking-wide cursor-pointer transition-colors"
                >
                  Lock Date Now
                </button>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* Authentic Luxury Brands & Studio Hygiene Strip */}
      <section className="py-6 px-4 bg-white border-b border-stone-100 mt-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-semibold shrink-0">
            100% Authentic Pro Kits &amp; Single-Use Hygiene
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            {PRO_BRANDS.map((brand) => (
              <span key={brand} className="font-display text-xs sm:text-sm font-semibold text-stone-700 tracking-wide">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural White Atelier Showcase Strip */}
      <Reveal3DSection className="py-14 px-4 bg-white">
        <div className="max-w-5xl mx-auto rounded-3xl overflow-hidden border border-stone-200/80 shadow-[0_20px_60px_-20px_rgba(17,17,17,0.1)] grid md:grid-cols-12 items-center bg-[#FDFBF7]">
          <div className="md:col-span-6 h-64 sm:h-80 overflow-hidden relative">
            <img
              src="/images/salon-interior.jpg"
              alt="Fusion Luxury White Bridal Studio Interior in Ajmer"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full glass-white text-[10px] font-semibold uppercase tracking-widest text-[#111111]">
              Naka Madar · Ajmer Atelier
            </div>
          </div>
          <div className="md:col-span-6 p-6 sm:p-9 space-y-3.5">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#9E1B2B] font-bold">
              The White Atelier Experience
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] leading-snug">
              Serene White Suites &amp; Backlit Gold Mirrors
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              Step into an ultra-hygienic, daylight-calibrated luxury studio designed for true-colour bridal trials, airbrush artistry, and private groom grooming.
            </p>
            <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-medium text-stone-700">
              <span className="px-3 py-1 rounded-full bg-white border border-stone-200">True Daylight CRI Mirrors</span>
              <span className="px-3 py-1 rounded-full bg-white border border-stone-200">Private Bridal Suite</span>
              <span className="px-3 py-1 rounded-full bg-white border border-stone-200">Unisex Groom Studio</span>
            </div>
          </div>
        </div>
      </Reveal3DSection>

      {/* Signature Packages Quick Comparison */}
      <Reveal3DSection className="py-14 px-4 bg-[#FDFBF7] border-t border-stone-200/70">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#9E1B2B] font-bold">
                Signature Bridal &amp; Groom Tiers
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                Compare &amp; Reserve in One Click
              </h2>
            </div>
            <Link to="/services" className="text-xs font-semibold text-[#9E1B2B] underline">
              Explore Full Rate Card &rarr;
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SIGNATURE_TIERS.map((tier) => (
              <Tilt3DCard key={tier.name} maxTilt={7} scale={1.015} className="rounded-3xl">
                <div className="h-full bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="relative h-48 overflow-hidden">
                      <img src={tier.image} alt={tier.title} className="w-full h-full object-cover object-top" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/92 text-[#111111] text-[10px] font-bold">
                        {tier.badge}
                      </span>
                      <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between text-white">
                        <span className="font-display text-lg font-bold">{tier.title}</span>
                        <span className="font-display text-lg font-bold text-[#F3DF98]">
                          ₹{tier.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-stone-500">
                        <span>Session: {tier.duration}</span>
                        <span>Advance: ₹{tier.advance.toLocaleString('en-IN')}</span>
                      </div>
                      <ul className="space-y-1.5 text-xs text-stone-700 pt-1">
                        {tier.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <span className="text-[#9E1B2B] mt-0.5"><CssCheck /></span>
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
                      className="btn-shimmer w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#9E1B2B] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Select &amp; Check Dates
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </Reveal3DSection>

      {/* Screen 2: Look Finder — Mirror Me Try Karo */}
      <Reveal3DSection>
        <LookFinder onBookLook={handleBookLook} />
      </Reveal3DSection>

      {/* Next-Level AI & Live Camera AR Mirror Studio */}
      <Reveal3DSection>
        <AiStudioMirror onApplyRecommendation={handleBookLook} />
      </Reveal3DSection>

      {/* Artist Profiles + Founder Spotlight + Dedicated Royal Groom Studio */}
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

      {/* Screen 3: 3-Click Booking Flow + Feb 2026 Calendar */}
      <Reveal3DSection>
        <BookingFlow
          preselectedLook={preselectedLook}
          selectedArtist={selectedArtist}
          onBookingSuccess={onBookingSuccess}
        />
      </Reveal3DSection>

      {/* Screen 4: Interactive Multi-Language Chatbot Demo */}
      <Reveal3DSection>
        <ChatbotDemo onJumpToBook={() => scrollTo('book')} onLeadSaved={onBookingSuccess} />
      </Reveal3DSection>

      {/* Screen 5: My Bridal Journey Timeline + Personal Portal */}
      <Reveal3DSection>
        <BridalJourney onJourneyUpdate={onBookingSuccess} />
      </Reveal3DSection>

      {/* Screen 6: Services + Live Price Calculator + ₹199 Token */}
      <Reveal3DSection>
        <ServicesCalculator onTokenBooked={onBookingSuccess} />
      </Reveal3DSection>

      {/* Screen 7: Before / After Gallery Sliders + Nail Art Studio + Real Brides */}
      <Reveal3DSection>
        <GallerySection />
      </Reveal3DSection>

      {/* Screen 8: Google Reviews Wall + FUSION500 Referral */}
      <Reveal3DSection>
        <ReviewsReferral />
      </Reveal3DSection>

      {/* Screen 9: Festival Auto-Campaigns */}
      <Reveal3DSection>
        <FestivalOffers />
      </Reveal3DSection>

      {/* Loyalty Packs, Birthday Offer & Clear Policy */}
      <Reveal3DSection>
        <LoyaltyMembership />
      </Reveal3DSection>

      {/* Interactive Bridal & Salon FAQ */}
      <Reveal3DSection>
        <FaqSection />
      </Reveal3DSection>

      {/* Minimal Owner Admin Bar */}
      <section className="py-8 px-4 bg-[#111111] text-center border-t border-[#C9A227]/25">
        <Link
          to="/admin"
          className="press-bounce inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#C9A227]/60 text-[#F3DF98] text-xs font-semibold hover:bg-[#C9A227] hover:text-[#111111] transition"
        >
          Open Protected Owner Admin Dashboard (PIN: 2026) &rarr;
        </Link>
      </section>
    </>
  );
}
