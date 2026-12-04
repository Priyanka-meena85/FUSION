import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { ZoviLogoMark } from './CssIcons';

/** Closing call-to-action band shared by the inner pages. */
export default function PageCta({ title = 'Ready for your Zovi look?', subtitle = 'Find your shades with AI, lock your date, and we will take care of the rest.' }) {
  const { waLink } = useSettings();
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,#1c1710_0%,#0B0B0D_65%)] text-white py-14 px-4 border-t border-[#C59B38]/25">
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
        <ZoviLogoMark size={110} onDark className="shrink-0" />
        <div className="flex-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">{title}</h2>
          <p className="text-sm text-white/65 mt-2">{subtitle}</p>
          <div className="mt-5 flex flex-wrap justify-center md:justify-start gap-3">
            <Link to="/book" className="btn-shimmer px-6 py-3 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold">
              Check bridal dates
            </Link>
            <Link
              to="/bridal"
              state={{ scrollTo: 'ai-advisor' }}
              className="press-bounce px-6 py-3 rounded-full border border-[#C59B38]/60 text-[#C59B38] text-xs font-semibold hover:bg-white/5"
            >
              Try the AI Look Advisor
            </Link>
            <a
              href={waLink('Hi, I would like to know more about bridal bookings')}
              target="_blank"
              rel="noreferrer"
              className="press-bounce px-6 py-3 rounded-full border border-white/25 text-white/85 text-xs font-semibold hover:bg-white/5"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
