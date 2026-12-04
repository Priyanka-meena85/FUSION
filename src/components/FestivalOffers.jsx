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
    <section className="reveal-section py-16 px-4 bg-[#F5F5F7] border-y border-[#111111]/8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-white px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} className="text-[#C59B38]" /> Auto Repeat Bookings
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111] mt-3">
            Festival Offers — Auto WhatsApp Campaign
          </h2>
          <p className="text-sm text-[#111111]/60 mt-1.5">
            Toggle ON any festival campaign to auto-send party makeup offers to past brides &amp; Ajmer regulars.
          </p>
          {authNotice && (
            <p className="text-xs text-[#C59B38] font-semibold mt-2">{authNotice}</p>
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
                    ? 'bg-[#111111] text-white border-[#C59B38] shadow-[0_18px_40px_-15px_rgba(17,17,17,0.28)]'
                    : 'bg-white text-[#111111] border-[#111111]/10'
                }`}
              >
                {on && (
                  <div className="absolute top-3 right-3 text-[#C59B38] pointer-events-none">
                    <CssSparkle size={16} />
                  </div>
                )}

                <div className="text-[11px] uppercase tracking-wider font-bold text-[#C59B38]">
                  {c.subtitle}
                </div>
                <h3 className="font-display text-xl font-bold mt-1">{c.title}</h3>
                <p className={`text-xs mt-2 leading-relaxed ${on ? 'text-white/80' : 'text-[#111111]/65'}`}>
                  {c.offer_text}
                </p>

                <div className="mt-5 pt-4 border-t border-current/15 flex items-center justify-between">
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
                      on ? 'bg-[#C59B38]' : 'bg-[#111111]/20'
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
