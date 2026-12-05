import React, { useEffect, useRef, useState } from 'react';
import { CssCheck, CssSparkle } from './CssIcons';
import { safeJsonFetch } from '../utils/api';
import {
  LANGS,
  buildPriceListText,
  initialMessages,
  respond,
  t,
} from '../utils/chatbotEngine';

const QUICK_REPLIES = {
  English: ['How much does bridal makeup cost?', 'Airbrush vs HD difference', 'How do I lock my date?', 'Price list'],
  Hindi: ['Bridal makeup ka kitna charge hai?', 'Airbrush aur HD me farak', 'Date kaise lock karun?', 'Price list'],
  Marwari: ['Bridal makeup ro kitno charge hai?', 'Airbrush ar HD me farak', 'Date kyu lock karu?', 'Price list'],
};

const FRESH_CTX = { mode: 'idle', draft: {} };

function downloadPriceList() {
  const blob = new Blob([buildPriceListText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Zovi-Price-List.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ChatbotDemo({ onJumpToBook, onLeadSaved }) {
  const [lang, setLang] = useState('English');
  const [messages, setMessages] = useState(() => initialMessages('English'));
  const [ctx, setCtx] = useState(FRESH_CTX);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  const idRef = useRef(100);
  const nextId = () => {
    idRef.current += 1;
    return idRef.current;
  };
  const monthCache = useRef({});

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isTyping]);

  const getDateStatus = async (iso) => {
    const month = iso.slice(0, 7);
    if (!monthCache.current[month]) {
      const { res, data } = await safeJsonFetch(`/api/calendar?month=${month}`);
      if (!res.ok || !Array.isArray(data.dates)) throw new Error('calendar_unavailable');
      monthCache.current[month] = data.dates;
    }
    const row = monthCache.current[month].find((d) => d.date_str === iso);
    if (!row) throw new Error('date_not_found');
    return row.status;
  };

  const resetChat = (nextLang = lang) => {
    setMessages(initialMessages(nextLang));
    setCtx(FRESH_CTX);
    setInput('');
    setIsTyping(false);
  };

  const switchLang = (nextLang) => {
    setLang(nextLang);
    resetChat(nextLang);
  };

  const saveLead = async (lead) => {
    try {
      const { res } = await safeJsonFetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
      });
      if (!res.ok) return false;
      if (onLeadSaved) onLeadSaved();
      return true;
    } catch {
      return false;
    }
  };

  const send = async (raw) => {
    const text = String(raw || '').trim();
    if (!text || isTyping) return;
    setInput('');
    setMessages((prev) => [...prev, { id: nextId(), sender: 'bride', text }]);
    setIsTyping(true);
    try {
      const out = await respond(text, ctx, lang, { getDateStatus });
      const botMsgs = out.replies.map((r) => ({ id: nextId(), sender: 'bot', text: r.text, action: r.action }));
      if (out.saveLead) {
        const ok = await saveLead(out.saveLead);
        botMsgs.push({ id: nextId(), sender: 'bot', text: ok ? t(lang).saved : t(lang).saveFail });
      }
      // brief, human-feeling pause
      await new Promise((r) => setTimeout(r, 450));
      setCtx(out.ctx);
      setMessages((prev) => [...prev, ...botMsgs]);
    } catch {
      setMessages((prev) => [...prev, { id: nextId(), sender: 'bot', text: t(lang).unknown }]);
    } finally {
      setIsTyping(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  const placeholder = ctx.mode === 'ask_name' ? 'Your name…' : ctx.mode === 'ask_phone' ? '10-digit WhatsApp number…' : 'Type a date, city or question…';

  return (
    <section className="reveal-section py-16 sm:py-20 px-4 bg-[#F5F5F7]">
      <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] bg-white px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} className="text-[#C59B38]" /> 24x7 Inquiry Assistant
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#111111]">
            Ask Anything — Dates, Prices, Packages
          </h2>
          <p className="text-sm text-[#111111]/65 leading-relaxed">
            Type your wedding date and city and the assistant checks <span className="font-semibold text-[#111111]">live availability</span>, quotes the exact price including travel, shares our price list, and passes you to an artist for a callback when you want a human.
          </p>
          <div className="space-y-2 text-xs text-[#111111]/80 pt-1">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center"><CssCheck /></span>
              <span>Live date availability from the booking calendar</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center"><CssCheck /></span>
              <span>English, Hindi &amp; Marwari replies</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center"><CssCheck /></span>
              <span>Callback request saved to the salon&apos;s CRM with your real name &amp; number</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 flex justify-center">
          <div className="w-full max-w-[340px] rounded-[36px] bg-[#111111] p-3 shadow-[0_24px_60px_rgba(17,17,17,0.22)] border border-[#C59B38]/60">
            <div className="rounded-t-[26px] bg-[#111111] text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
              <div>
                <div className="font-display text-sm font-bold text-[#C59B38]">Zovi Assistant</div>
                <div className="text-[10px] text-white/65">Language: {lang}</div>
              </div>
              <div className="flex items-center gap-1">
                {LANGS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => switchLang(l)}
                    className={`text-[9px] px-1.5 py-0.5 rounded-full border cursor-pointer ${
                      lang === l ? 'bg-[#C59B38] text-[#111111] border-[#C59B38] font-bold' : 'border-white/25 text-white/75'
                    }`}
                  >
                    {l}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => resetChat()}
                  className="text-[10px] px-2 py-0.5 rounded-full border border-[#C59B38]/50 text-[#C59B38] hover:bg-white/10 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <div ref={scrollRef} className="bg-[#F5F5F7] h-[300px] overflow-y-auto p-3.5 space-y-2.5" aria-live="polite">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.sender === 'bride' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      m.sender === 'bride'
                        ? 'bg-white text-[#111111] border border-[#111111]/10 rounded-br-sm font-medium'
                        : 'bg-[#111111] text-white border border-[#C59B38]/40 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.action === 'pricelist' && (
                    <button
                      type="button"
                      onClick={downloadPriceList}
                      className="press-bounce mt-1.5 px-3 py-1.5 rounded-xl bg-[#111111] border border-[#C59B38] text-[#C59B38] text-[11px] font-semibold shadow-sm cursor-pointer"
                    >
                      Download price list
                    </button>
                  )}
                  {m.action === 'book' && (
                    <button
                      type="button"
                      onClick={onJumpToBook}
                      className="press-bounce mt-1.5 px-3 py-1.5 rounded-xl bg-[#C59B38] text-[#111111] text-[11px] font-bold shadow-sm cursor-pointer"
                    >
                      Open booking calendar
                    </button>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1.5 bg-white border border-[#111111]/10 px-3.5 py-2.5 rounded-2xl w-fit">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              )}
            </div>

            <div className="rounded-b-[26px] bg-white p-3 border-t border-[#111111]/10">
              {ctx.mode === 'idle' && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(QUICK_REPLIES[lang] || QUICK_REPLIES.English).map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isTyping}
                      onClick={() => send(q)}
                      className="press-bounce text-[11px] px-2.5 py-1 rounded-full bg-[#F5F5F7] text-[#111111] font-semibold border border-[#111111]/15 hover:border-[#C59B38] transition cursor-pointer disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={isTyping}
                    onClick={() => send('Talk to artist')}
                    className="press-bounce text-[11px] px-2.5 py-1 rounded-full bg-[#111111] text-[#C59B38] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Talk to Artist
                  </button>
                </div>
              )}
              <form onSubmit={onSubmit} className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={placeholder}
                  aria-label="Message the Zovi assistant"
                  maxLength={200}
                  inputMode={ctx.mode === 'ask_phone' ? 'tel' : 'text'}
                  className="flex-1 min-w-0 text-xs px-3 py-2 rounded-full border border-[#111111]/20 focus:outline-none focus:border-[#C59B38]"
                />
                <button
                  type="submit"
                  disabled={isTyping || !input.trim()}
                  className="text-[11px] font-bold px-3.5 py-2 rounded-full bg-[#111111] text-[#C59B38] cursor-pointer disabled:opacity-40"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
