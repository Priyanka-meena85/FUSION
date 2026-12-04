import React, { useState } from 'react';
import { CssCheck, CssCrown, CssSparkle, ZoviLogoMark } from './CssIcons';

export default function ViralEducatorHub() {
  const [stamps, setStamps] = useState(3);
  const [certName, setCertName] = useState('Kajal Sharma');
  const [classBooked, setClassBooked] = useState(false);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [communityJoined, setCommunityJoined] = useState(false);

  return (
    <section className="reveal-section py-16 px-4 bg-[#070709] border-y border-white/10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F3EE] bg-[#121215] px-4 py-1.5 rounded-full border border-[#D9B56F]/40">
            <CssCrown className="text-[#D9B56F]" /> Zovi Brand, Academy &amp; Community
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F3EE] mt-3">
            Masterclass, Bride Stories &amp; Digital Loyalty
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Reels Auto-Generator */}
          <div className="rounded-3xl bg-[#121215] text-[#F5F3EE] p-5 border border-[#D9B56F]/40 flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold">
                Bridal Reel Preview
              </span>
              <div
                className={`relative mt-3 h-40 rounded-2xl border border-[#D9B56F]/40 overflow-hidden flex flex-col items-center justify-center p-3 text-center transition-all ${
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
                <div className="absolute inset-0 bg-black/60" />
                <div className="relative z-10 flex flex-col items-center">
                  <ZoviLogoMark size={38} />
                  <div className="font-display text-sm font-bold text-[#D9B56F] mt-2">
                    {reelPlaying ? 'Playing: Before → Royal Bridal Glam' : 'Ready: 15-Sec IG Reel Template'}
                  </div>
                  <span className="font-script text-base text-[#F5F3EE]">Zovi Atelier</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReelPlaying((p) => !p)}
              className="btn-shimmer mt-4 w-full py-2 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
            >
              {reelPlaying ? 'Pause Reel Preview' : 'Auto-Generate Reel'}
            </button>
          </div>

          {/* Digital Certificate + Online Masterclass */}
          <div className="rounded-3xl bg-[#121215] p-5 border border-white/10 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold">
                Zovi Makeup Academy
              </span>
              <h3 className="font-display text-lg font-bold text-[#F5F3EE] mt-1">
                Online Bridal Class · ₹999
              </h3>
              <p className="text-xs text-[#F5F3EE]/60 mt-1">
                Auto Zoom link + Digital Certificate: &ldquo;Certified by Mini Jain, Zovi Atelier&rdquo;.
              </p>
              <input
                type="text"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Student Name on Certificate"
                className="mt-2.5 w-full px-3 py-1.5 rounded-xl bg-[#070709] border border-white/15 text-[#F5F3EE] placeholder:text-[#F5F3EE]/40 text-xs focus:outline-none focus:border-[#D9B56F]"
              />
              <div className="mt-2 rounded-xl bg-[#070709] text-[#D9B56F] p-2.5 text-center border border-[#D9B56F]/40">
                <div className="text-[9px] uppercase tracking-widest">Official Certificate</div>
                <div className="font-display text-sm font-bold text-[#F5F3EE]">{certName || 'Student'}</div>
                <div className="font-script text-sm text-[#D9B56F]">Certified by Zovi Atelier</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setClassBooked(true)}
              className="btn-shimmer mt-3 w-full py-2 rounded-full bg-[#F5F3EE] text-[#070709] border border-[#D9B56F]/40 text-xs font-bold cursor-pointer"
            >
              {classBooked ? 'Seat Booked! Zoom Link Sent' : 'Book Online Class (₹999)'}
            </button>
          </div>

          {/* Leaderboard + Digital Stamp Loyalty Card */}
          <div className="rounded-3xl bg-[#121215] p-5 border border-white/10 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold">
                Referral Rewards &amp; Loyalty Card
              </span>
              <div className="mt-2 text-xs space-y-1 bg-[#070709] border border-white/10 p-2.5 rounded-xl text-[#F5F3EE]/85">
                <div className="font-bold text-[#F5F3EE]">Top Referrers This Month:</div>
                <div className="flex justify-between"><span>1. Neha Agarwal</span><strong className="text-[#D9B56F]">5 Friends</strong></div>
                <div className="flex justify-between"><span>2. Ananya Rathore</span><strong className="text-[#D9B56F]">3 Friends</strong></div>
              </div>

              <div className="mt-3">
                <div className="text-[11px] font-bold text-[#F5F3EE] mb-1.5">
                  Digital Salon Card ({stamps}/5 Stamps = Free Hair Spa)
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                        n <= stamps
                          ? 'bg-[#070709] border-[#D9B56F] text-[#D9B56F]'
                          : 'border-white/20 text-[#F5F3EE]/40'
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
              className="press-bounce mt-3 w-full py-2 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
            >
              {stamps === 5 ? 'Free Hair Spa Unlocked! (Reset)' : 'Add Visit Stamp (+1)'}
            </button>
          </div>
        </div>

        {/* Bride Story + WhatsApp Community + Sync Badge */}
        <div className="rounded-3xl bg-[#121215] text-[#F5F3EE] p-5 sm:p-6 border border-[#D9B56F]/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#D9B56F] font-bold">
              <CssSparkle size={10} /> Bride Stories · Zovi Brides Community
            </div>
            <h4 className="font-display text-lg font-bold">
              Featured Story: Priya — Jaipur Bride, Red Lehenga Look
            </h4>
            <p className="text-xs text-[#F5F3EE]/70">
              Google Map + JustDial + @zovi.atelier Instagram prices synced · 500+ Brides in WhatsApp Community.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCommunityJoined(true)}
            className="btn-shimmer shrink-0 px-5 py-2.5 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
          >
            {communityJoined ? 'Joined Zovi Brides Community!' : 'Join WhatsApp Brides Community'}
          </button>
        </div>
      </div>
    </section>
  );
}
