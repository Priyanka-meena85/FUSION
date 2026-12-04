import React, { useState } from 'react';
import { CssCheck, CssCrown, CssSparkle, FusionLogoMark } from './CssIcons';

export default function ViralEducatorHub() {
  const [stamps, setStamps] = useState(3);
  const [certName, setCertName] = useState('Kajal Sharma');
  const [classBooked, setClassBooked] = useState(false);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [communityJoined, setCommunityJoined] = useState(false);

  return (
    <section className="reveal-section py-16 px-4 bg-[#F7F3EB] border-y border-stone-200/80">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E1B2B] bg-white px-4 py-1.5 rounded-full border border-[#C9A227]/35">
            <CssCrown className="text-[#C9A227]" /> Viral Brand, Educator &amp; Community
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Masterclass, Bride Stories &amp; Digital Loyalty
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* #25 Reels Auto-Generator */}
          <div className="rounded-3xl bg-[#111111] text-[#FDFBF7] p-5 border border-[#C9A227]/40 flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#F3DF98] font-bold">
                Bridal Reel Preview
              </span>
              <div
                className={`relative mt-3 h-40 rounded-2xl border border-[#C9A227]/45 overflow-hidden flex flex-col items-center justify-center p-3 text-center transition-all ${
                  reelPlaying ? 'scale-[1.02]' : ''
                }`}
              >
                <img
                  src="/images/mirror-bride.jpg"
                  alt="Bridal Reel Preview"
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                    reelPlaying ? 'scale-110 brightness-110' : 'opacity-65'
                  }`}
                />
                <div className="absolute inset-0 bg-black/55" />
                <div className="relative z-10 flex flex-col items-center">
                  <FusionLogoMark size={34} />
                  <div className="font-display text-sm font-bold text-[#F3DF98] mt-2">
                    {reelPlaying ? 'Playing: Before → Royal Bridal Glam' : 'Ready: 15-Sec IG Reel Template'}
                  </div>
                  <span className="font-script text-base text-white">By Mini Jain</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReelPlaying((p) => !p)}
              className="btn-shimmer mt-4 w-full py-2 rounded-full bg-[#B01E2E] border border-[#D4AF37] text-xs font-bold cursor-pointer"
            >
              {reelPlaying ? 'Pause Reel Preview' : 'Auto-Generate Reel'}
            </button>
          </div>

          {/* #26 & #27 Digital Certificate + Online Masterclass */}
          <div className="rounded-3xl bg-[#FFF8F0] p-5 border-2 border-[#D4AF37] shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#B01E2E] font-bold">
                Mini Jain Makeup Academy
              </span>
              <h3 className="font-display text-lg font-bold text-[#121212] mt-1">
                Online Bridal Class · ₹999
              </h3>
              <p className="text-xs text-stone-600 mt-1">
                Auto Zoom link + Digital Certificate: &ldquo;Certified by Mini Jain, Fusion Salon&rdquo;.
              </p>
              <input
                type="text"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Student Name on Certificate"
                className="mt-2.5 w-full px-3 py-1.5 rounded-xl bg-white border border-[#D4AF37]/50 text-xs"
              />
              <div className="mt-2 rounded-xl bg-[#121212] text-[#D4AF37] p-2.5 text-center border border-[#D4AF37]/50">
                <div className="text-[9px] uppercase tracking-widest">Official Certificate</div>
                <div className="font-display text-sm font-bold">{certName || 'Student'}</div>
                <div className="font-script text-sm text-[#FADADD]">Certified by Mini Jain</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setClassBooked(true)}
              className="btn-shimmer mt-3 w-full py-2 rounded-full bg-[#B01E2E] text-[#FFF8F0] text-xs font-bold cursor-pointer"
            >
              {classBooked ? 'Seat Booked! Zoom Link Sent' : 'Book Online Class (₹999)'}
            </button>
          </div>

          {/* #29 Leaderboard + #30 Digital Stamp Loyalty Card */}
          <div className="rounded-3xl bg-[#FFF8F0] p-5 border-2 border-[#D4AF37] shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#B01E2E] font-bold">
                Referral Rewards &amp; Loyalty Card
              </span>
              <div className="mt-2 text-xs space-y-1 bg-[#FADADD]/45 p-2.5 rounded-xl">
                <div className="font-bold text-[#B01E2E]">Top Referrers This Month:</div>
                <div className="flex justify-between"><span>1. Neha Agarwal</span><strong>5 Friends</strong></div>
                <div className="flex justify-between"><span>2. Ananya Rathore</span><strong>3 Friends</strong></div>
              </div>

              <div className="mt-3">
                <div className="text-[11px] font-bold text-[#121212] mb-1.5">
                  Digital Salon Card ({stamps}/5 Stamps = Free Hair Spa)
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                        n <= stamps
                          ? 'bg-[#B01E2E] border-[#D4AF37] text-[#D4AF37]'
                          : 'border-stone-300 text-stone-400'
                      }`}
                    >
                      {n <= stamps ? <CssCheck /> : n}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStamps((s) => (s >= 5 ? 1 : s + 1))}
              className="press-bounce mt-3 w-full py-2 rounded-full bg-[#121212] text-[#D4AF37] text-xs font-bold cursor-pointer"
            >
              {stamps === 5 ? 'Free Hair Spa Unlocked! (Reset)' : 'Add Visit Stamp (+1)'}
            </button>
          </div>
        </div>

        {/* #28 Bride Story + #31 WhatsApp Community + #32 Sync Badge */}
        <div className="rounded-3xl bg-[#121212] text-[#FFF8F0] p-5 sm:p-6 border border-[#D4AF37]/50 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
              <CssSparkle size={10} /> Bride Stories · Fusion Brides Community
            </div>
            <h4 className="font-display text-lg font-bold">
              Featured Story: Priya — Jaipur Bride, Red Lehenga Look
            </h4>
            <p className="text-xs text-white/70">
              Google Map + JustDial + @fusionsaloon16 Instagram prices synced · 500+ Brides in WhatsApp Community.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCommunityJoined(true)}
            className="btn-shimmer shrink-0 px-5 py-2.5 rounded-full bg-[#B01E2E] border border-[#D4AF37] text-xs font-bold cursor-pointer"
          >
            {communityJoined ? 'Joined Fusion Brides Community!' : 'Join WhatsApp Brides Community'}
          </button>
        </div>
      </div>
    </section>
  );
}
