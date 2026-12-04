import React, { useEffect, useState } from 'react';
import { FALLBACK_CAMPAIGNS } from '../data/salonData';
import { CssSparkle } from './CssIcons';

export default function FestivalOffers() {
  const [campaigns, setCampaigns] = useState(FALLBACK_CAMPAIGNS);
  const [authNotice, setAuthNotice] = useState('');

  useEffect(() => {
    fetch('/api/campaigns')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data?.campaigns?.length) setCampaigns(data.campaigns);
      })
      .catch(() => {});
  }, []);

  const toggleCampaign = async (camp) => {
    const nextEnabled = camp.enabled ? 0 : 1;
    setAuthNotice('');
    try {
      const res = await fetch(`/api/campaigns/${camp.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ enabled: Boolean(nextEnabled) }),
      });
      if (!res.ok) {
        setAuthNotice('Owner Admin sign-in required to toggle WhatsApp festival campaigns.');
        return;
      }
      const data = await res.json();
      setCampaigns((prev) =>
        prev.map((c) => (c.id === camp.id ? data.campaign : c))
      );
    } catch {
      setAuthNotice('Unable to reach server.');
    }
  };

  return (
    <section className="reveal-section py-16 px-4 bg-[#070709] text-[#F5F3EE] border-y border-white/10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B56F] bg-[#121215] px-4 py-1.5 rounded-full border border-[#D9B56F]/40">
            <CssSparkle size={10} className="text-[#D9B56F]" /> Auto Repeat Bookings
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F3EE] mt-3">
            Festival Offers — Auto WhatsApp Campaign
          </h2>
          <p className="text-sm text-[#F5F3EE]/60 mt-1.5">
            Toggle ON any festival campaign to auto-send party makeup offers to past brides &amp; Zovi regulars.
          </p>
          {authNotice && (
            <p className="text-xs text-[#D9B56F] font-semibold mt-2">{authNotice}</p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {campaigns.map((c) => {
            const on = Boolean(c.enabled);
            return (
              <div
                key={c.id}
                className={`relative rounded-3xl p-5 border transition-all duration-300 ${
                  on
                    ? 'bg-[#121215] text-[#F5F3EE] border-[#D9B56F] shadow-[0_18px_40px_-15px_rgba(0,0,0,0.8)]'
                    : 'bg-[#121215]/70 text-[#F5F3EE]/80 border-white/10'
                }`}
              >
                {on && (
                  <div className="absolute top-3 right-3 text-[#D9B56F] pointer-events-none">
                    <CssSparkle size={16} />
                  </div>
                )}

                <div className="text-[11px] uppercase tracking-wider font-bold text-[#D9B56F]">
                  {c.subtitle}
                </div>
                <h3 className="font-display text-xl font-bold mt-1">{c.title}</h3>
                <p className="text-xs mt-2 leading-relaxed text-[#F5F3EE]/70">
                  {c.offer_text}
                </p>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                  <div className="text-[11px]">
                    <span className="font-bold">{c.target_count} Clients</span>
                    <span className="block opacity-75">
                      {on ? c.last_sent_at || 'Auto-WhatsApp ON' : 'Campaign Paused'}
                    </span>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => toggleCampaign(c)}
                    className={`press-bounce relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                      on ? 'bg-[#D9B56F]' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        on ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
