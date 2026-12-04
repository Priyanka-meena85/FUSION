import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

/** Owner-controlled site-wide strip (Admin → Settings → Announcement). */
export default function AnnouncementBar() {
  const { settings } = useSettings();
  const { enabled, text, link } = settings.announcement || {};
  if (!enabled || !text) return null;

  const body = <span className="font-semibold tracking-wide">{text}</span>;
  const cls = 'block bg-[#C59B38] text-[#111111] text-center text-[11px] sm:text-xs px-4 py-1.5';
  if (!link) return <div className={cls} role="status">{body}</div>;
  if (link.startsWith('/')) {
    return (
      <Link to={link} className={`${cls} hover:bg-[#d4ab48]`}>
        {body} <span aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <a href={link} target="_blank" rel="noreferrer" className={`${cls} hover:bg-[#d4ab48]`}>
      {body} <span aria-hidden="true">→</span>
    </a>
  );
}
