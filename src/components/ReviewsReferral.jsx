import React, { useEffect, useState } from 'react';
import { FALLBACK_REVIEWS } from '../data/salonData';
import { CssCheck, CssCopy, CssSparkle, CssStar } from './CssIcons';

function resolveAttributedArtist(rev) {
  const txt = `${rev.comment || ''} ${rev.look_type || ''} ${rev.bride_name || ''}`.toLowerCase();
  if (txt.includes('groom') || txt.includes('husband') || txt.includes('arjun')) return 'Arjun Mehta';
  if (txt.includes('pastel') || txt.includes('neha') || txt.includes('engagement')) return 'Neha Kapoor';
  if (txt.includes('mini')) return 'Mini Jain';
  return 'Riya Sen';
}

const ARTIST_FILTERS = ['All', 'Riya Sen', 'Neha Kapoor', 'Arjun Mehta', 'Mini Jain'];

export default function ReviewsReferral() {
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);
  const [artistFilter, setArtistFilter] = useState('All');
  const [hoverRating, setHoverRating] = useState(5);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('Ajmer');
  const [newArtist, setNewArtist] = useState('Riya Sen');
  const [newComment, setNewComment] = useState('');
  const [copied, setCopied] = useState(false);

  const loadReviews = () => {
    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data?.reviews?.length) setReviews(data.reviews);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newComment.trim()) return;
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bride_name: newName,
          city: newCity,
          look_type: `Styled by ${newArtist}`,
          rating: hoverRating,
          comment: newComment,
        }),
      });
      setNewName('');
      setNewComment('');
      setShowModal(false);
      loadReviews();
    } catch {
      setShowModal(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('ZOVI500').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const enrichedReviews = reviews.map((rev) => ({
    ...rev,
    attributedArtist: resolveAttributedArtist(rev),
  }));

  const filteredReviews =
    artistFilter === 'All'
      ? enrichedReviews
      : enrichedReviews.filter((r) => r.attributedArtist === artistFilter);

  const marqueeItems =
    filteredReviews.length >= 3 ? [...filteredReviews, ...filteredReviews] : filteredReviews;

  return (
    <section className="reveal-section py-16 sm:py-20 px-4 bg-[#070709] text-[#F5F3EE] overflow-hidden">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B56F] bg-[#121215] px-4 py-1.5 rounded-full border border-[#D9B56F]/40">
              <CssStar size={11} className="text-[#D9B56F]" /> 4.4 Google &amp; JustDial Wall
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F3EE] mt-3">
              Loved by 500+ Ajmer &amp; Jaipur Brides
            </h2>
          </div>

          <div className="bg-[#121215] rounded-2xl p-3.5 border border-white/10 shadow-xs flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onClick={() => {
                    setHoverRating(star);
                    setShowModal(true);
                  }}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 cursor-pointer hover:scale-125 transition"
                >
                  <CssStar
                    size={16}
                    filled={star <= hoverRating}
                    className={star <= hoverRating ? 'text-[#D9B56F]' : 'text-white/20'}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="text-xs font-bold text-[#D9B56F] underline decoration-[#D9B56F] underline-offset-4 cursor-pointer"
            >
              Write Review
            </button>
          </div>
        </div>

        {/* Artist Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-[11px] uppercase tracking-wider text-[#F5F3EE]/55 font-semibold mr-1">
            Filter by Artist:
          </span>
          {ARTIST_FILTERS.map((af) => (
            <button
              key={af}
              type="button"
              onClick={() => setArtistFilter(af)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition ${
                artistFilter === af
                  ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                  : 'bg-[#121215] text-[#F5F3EE]/70 border-white/10 hover:border-[#D9B56F]'
              }`}
            >
              {af === 'All' ? 'All Artists' : af}
            </button>
          ))}
        </div>

        {/* Reviews Carousel / Grid */}
        <div className="overflow-hidden py-2">
          <div className={filteredReviews.length >= 3 ? 'reviews-marquee gap-4' : 'grid sm:grid-cols-2 gap-4'}>
            {marqueeItems.length === 0 ? (
              <div className="rounded-2xl bg-[#121215] border border-white/10 p-6 text-xs text-[#F5F3EE]/60">
                No reviews for {artistFilter} yet — be the first bride to share your experience!
              </div>
            ) : (
              marqueeItems.map((rev, i) => (
                <div
                  key={`${rev.id}-${i}`}
                  className="w-[300px] sm:w-[330px] shrink-0 bg-[#121215] rounded-2xl p-5 border border-white/10 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-1 text-[#D9B56F]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <CssStar key={idx} size={12} />
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#070709] border border-white/10 text-[#F5F3EE]">
                        Styled by {rev.attributedArtist}
                      </span>
                    </div>
                    <p className="text-xs text-[#F5F3EE]/75 leading-relaxed line-clamp-3">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#F5F3EE]">{rev.bride_name}</span>
                    <span className="text-[#F5F3EE]/55">{rev.city} · {rev.look_type}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Referral Card */}
        <div className="mt-10 rounded-3xl bg-[#121215] text-[#F5F3EE] p-6 sm:p-8 border border-[#D9B56F]/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#D9B56F] font-bold">
              <CssSparkle size={11} /> Zovi Referral Wallet
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold">
              Refer a Friend — Both Get ₹500 Off
            </h3>
            <p className="text-xs text-[#F5F3EE]/75">
              Share your personal referral code with a bride-to-be. Both get instant ₹500 credit at Zovi Atelier, Ajmer.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#070709] border border-[#D9B56F]/50 rounded-2xl px-4 py-3">
            <div>
              <span className="text-[10px] uppercase text-[#F5F3EE]/60 block">Referral Code</span>
              <span className="font-mono text-lg font-bold tracking-widest text-[#D9B56F]">
                ZOVI500
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="press-bounce inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
            >
              {copied ? <CssCheck /> : <CssCopy />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Review Popup Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-[#121215] text-[#F5F3EE] border border-[#D9B56F] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-display text-xl font-bold text-[#F5F3EE]">Share Your Zovi Glow</h4>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xs font-bold text-[#F5F3EE]/55 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setHoverRating(s)}
                  className="cursor-pointer"
                >
                  <CssStar size={18} filled={s <= hoverRating} className="text-[#D9B56F]" />
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Your Name (e.g. Kritika Jain)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070709] border border-white/15 text-[#F5F3EE] text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="City (Ajmer / Jaipur)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070709] border border-white/15 text-[#F5F3EE] text-xs"
              />
              <select
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#070709] border border-white/15 text-[#F5F3EE] text-xs"
              >
                <option value="Riya Sen">Styled by Riya Sen</option>
                <option value="Neha Kapoor">Styled by Neha Kapoor</option>
                <option value="Arjun Mehta">Styled by Arjun Mehta</option>
                <option value="Mini Jain">Styled by Mini Jain</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="How was your Zovi Mirror & artist experience?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070709] border border-white/15 text-[#F5F3EE] text-xs"
            />
            <button
              type="submit"
              className="btn-shimmer w-full py-3 rounded-full bg-[#D9B56F] text-[#070709] font-bold text-xs cursor-pointer"
            >
              Publish Review
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
