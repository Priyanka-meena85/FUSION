import React, { useState } from 'react';
import NailConfigurator from './NailConfigurator';
import { CssCheck, CssPin } from './CssIcons';
import { formatIsoDate, isoDateFromToday } from '../data/salonData';

const DEMO_WEDDING_IN_DAYS = 23;

export default function BrideSuiteExtra({ onBookNail }) {
  const [groupMembers, setGroupMembers] = useState([
    { role: 'Bride (HD Bridal)', price: 25000 },
    { role: 'Mummy (Party Glam)', price: 5000 },
  ]);
  const [buddyName, setBuddyName] = useState('');
  const [buddyCode, setBuddyCode] = useState('');
  const [reordered, setReordered] = useState([]);

  const addFamilyMember = (role, price) => {
    setGroupMembers((prev) => [...prev, { role, price }]);
  };

  const groupTotal = groupMembers.reduce((s, m) => s + m.price, 0);
  const sidersCount = Math.max(0, groupMembers.length - 1);
  const freeDrapingUnlocked = sidersCount >= 3;
  const freeNailsUnlocked = sidersCount >= 5;

  return (
    <section className="reveal-section py-16 px-4 bg-[#F5F5F7]">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Top Row: Shaadi Countdown + Venue Tracking + Trial Buddy */}
        <div className="grid md:grid-cols-3 gap-5">
          <div className="rounded-3xl bg-[#111111] text-white p-5 border border-[#C59B38]/40 shadow-lg flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#C59B38] font-bold">
                Wedding Countdown
              </span>
              <div className="font-display text-3xl font-bold mt-2">{DEMO_WEDDING_IN_DAYS} Days Left</div>
              <p className="text-xs text-white/75 mt-1">Priya&apos;s Wedding · {formatIsoDate(isoDateFromToday(DEMO_WEDDING_IN_DAYS), { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
            <div className="mt-4 rounded-xl bg-white/10 p-3 text-[11px] border border-white/15">
              <strong>Today&apos;s Tip:</strong> Drink 3L water + apply SPF 50 indoors.
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 border border-[#111111]/10 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#C59B38] font-bold">
                Destination Resort Dispatch
              </span>
              <h3 className="font-display text-lg font-bold mt-1 text-[#111111]">
                Pushkar &amp; Kishangarh Squad
              </h3>
              <p className="text-xs text-[#111111]/60">ETA: Team arriving at resort 20 Mins early</p>
            </div>
            <div className="mt-4 space-y-2">
              <div className="w-full h-2.5 rounded-full bg-[#F5F5F7] overflow-hidden">
                <div className="w-3/4 h-full bg-[#111111] rounded-full" />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-[#111111]">
                <span>Zovi Ajmer</span>
                <span className="inline-flex items-center gap-1 text-[#C59B38]"><CssPin /> Resort Venue</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 border border-[#111111]/10 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#C59B38] font-bold">
                Trial Buddy Pass (10% Off)
              </span>
              <h3 className="font-display text-lg font-bold mt-1 text-[#111111]">
                Bring Your Best Friend Along
              </h3>
              <input
                type="text"
                value={buddyName}
                onChange={(e) => setBuddyName(e.target.value)}
                placeholder="Friend's Name (e.g. Ritu)"
                className="mt-2 w-full px-3 py-2 rounded-xl bg-[#F5F5F7] border border-[#111111]/10 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => setBuddyCode(`BUDDY10-${(buddyName || 'RITU').toUpperCase().slice(0, 4)}`)}
              className="btn-shimmer mt-3 w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/40 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {buddyCode ? `Invite Ready: ${buddyCode}` : 'Generate 10% Off Trial Pass'}
            </button>
          </div>
        </div>

        {/* Bride & Siders Bulk Group Builder + Hair/Product Care */}
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-7 rounded-3xl bg-white p-6 border border-[#111111]/10 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#C59B38]">
                  Bride &amp; Siders Bulk Estimator
                </span>
                <h3 className="font-display text-xl font-bold text-[#111111]">
                  Mom, Sister &amp; Bridesmaids — Book Together
                </h3>
              </div>
              <div className="font-display text-xl font-bold text-[#111111]">
                ₹{groupTotal.toLocaleString('en-IN')}
              </div>
            </div>

            {/* Bulk Perks Progress */}
            <div className="mb-3 rounded-xl bg-[#F5F5F7] border border-[#111111]/10 p-3 text-[11px] flex flex-wrap gap-3">
              <span className={freeDrapingUnlocked ? 'text-[#C59B38] font-bold' : 'text-[#111111]/55'}>
                {freeDrapingUnlocked ? '✓ Unlocked:' : 'Add 3+ Siders:'} Free Bride Saree Draping
              </span>
              <span className={freeNailsUnlocked ? 'text-[#C59B38] font-bold' : 'text-[#111111]/55'}>
                {freeNailsUnlocked ? '✓ Unlocked:' : 'Add 5+ Siders:'} Free Bridal Gel Polish
              </span>
            </div>

            <div className="space-y-1.5 mb-4 max-h-40 overflow-y-auto">
              {groupMembers.map((m, i) => (
                <div key={i} className="flex justify-between text-xs bg-[#F5F5F7] px-3 py-2 rounded-xl border border-[#111111]/10">
                  <span>{m.role}</span>
                  <span className="font-bold text-[#111111]">₹{m.price.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addFamilyMember('Sister / Bridesmaid (Party Glam)', 4500)}
                className="press-bounce px-3 py-1.5 rounded-full bg-[#F5F5F7] border border-[#111111]/15 text-[#111111] text-xs font-semibold cursor-pointer hover:border-[#C59B38]"
              >
                + Add Sister (₹4,500)
              </button>
              <button
                type="button"
                onClick={() => addFamilyMember('Saas / Bua (Saree + Glam)', 4500)}
                className="press-bounce px-3 py-1.5 rounded-full bg-[#F5F5F7] border border-[#111111]/15 text-[#111111] text-xs font-semibold cursor-pointer hover:border-[#C59B38]"
              >
                + Add Saas (₹4,500)
              </button>
              <button
                type="button"
                onClick={() => addFamilyMember('Sider Fast-Turnaround Glam', 3500)}
                className="press-bounce px-3 py-1.5 rounded-full bg-[#111111] text-white text-xs font-semibold cursor-pointer"
              >
                + Add Sider (₹3,500)
              </button>
            </div>
          </div>

          <div className="md:col-span-5 rounded-3xl bg-[#111111] text-white p-6 border border-[#C59B38]/40 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#C59B38] font-bold">
                  D-Day Touch-Up Guide
                </span>
                <p className="text-xs text-white/80 mt-1">
                  • Lipstick fade? Blot tissue + tap touch-up tint.<br />
                  • Kajal smudge? Use cotton bud + micellar water dot.
                </p>
              </div>
              <div className="pt-3 border-t border-white/15">
                <span className="text-[10px] uppercase tracking-widest text-[#C59B38] font-bold">
                  Post-Wedding Skin Recovery
                </span>
                <p className="text-xs text-white/80 mt-1">
                  Book your D+10 Calming Hydra Recovery Facial to detox heavy bridal makeup &amp; restore natural glow.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/15 p-3.5 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#C59B38] font-bold">Hair Health Score</span>
                <span className="font-bold text-white">70% Healthy</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span>Moroccan Serum (₹850)</span>
                <button
                  type="button"
                  onClick={() => setReordered((p) => [...p, 'serum'])}
                  className="px-3 py-1 rounded-full bg-[#C59B38] text-[#111111] font-bold text-[10px] cursor-pointer"
                >
                  {reordered.includes('serum') ? <span className="inline-flex items-center gap-1"><CssCheck /> Ordered</span> : 'Re-Order'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Nail Shape, Length & Finish Configurator */}
        <NailConfigurator onBookNail={onBookNail} />
      </div>
    </section>
  );
}
