import React from 'react';
import { CssCalendar, CssSparkle, CssCrown } from './CssIcons';

const STEPS = [
  { icon: <CssSparkle size={18} />, title: 'Discover your look', desc: 'Try shades in the 3D mirror or let our AI advisor match you from a selfie.' },
  { icon: <CssCalendar />, title: 'Lock your date', desc: 'See live availability and hold your muhurat slot for 48 hours, or pay the advance.' },
  { icon: <CssCrown />, title: 'Get ready, stress-free', desc: 'Final trial at D-7, reminders on WhatsApp, and your artist at the venue on time.' },
];

export default function HowItWorks() {
  return (
    <section className="py-14 px-4 bg-white border-b border-[#111111]/8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-9">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#C59B38] font-bold">How Zovi works</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">From first look to wedding morning</h2>
        </div>
        <div className="relative grid md:grid-cols-3 gap-5">
          <div className="hidden md:block absolute top-9 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-[#C59B38]/60 to-transparent" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <div key={s.title} className="relative rounded-3xl bg-[#F5F5F7] border border-[#111111]/8 p-6 text-center">
              <div className="relative mx-auto w-[72px] h-[72px] rounded-full bg-[#111111] text-[#C59B38] border border-[#C59B38]/60 flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(17,17,17,0.5)]">
                {s.icon}
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#C59B38] text-[#111111] text-[11px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#111111] mt-4">{s.title}</h3>
              <p className="text-xs text-[#111111]/60 mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
