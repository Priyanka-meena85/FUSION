import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { safeJsonFetch } from '../utils/api';

/** Mirrors the server defaults so the site renders correctly before (or without) the API. */
export const DEFAULT_PUBLIC_SETTINGS = {
  business: {
    name: 'Zovi — Bridal & Unisex Atelier',
    tagline: 'Bridal & Unisex Atelier · Ajmer',
    phone: '+91 98290 00000',
    whatsapp: '919829000000',
    email: '',
    address: 'Naka Madar, Near Jain Mandir, Ajmer',
  },
  hours: { text: '10 AM – 8:30 PM · Open 7 Days', holidayNote: '' },
  booking: { accepting: true, closedMessage: '' },
  announcement: { enabled: false, text: '', link: '' },
  social: { instagram: 'https://www.instagram.com/zovi.atelier', googleReviews: '' },
  display: { defaultLanguage: 'en' },
  staffSignupOpen: true,
};

const SettingsContext = createContext({
  settings: DEFAULT_PUBLIC_SETTINGS,
  loaded: false,
  refresh: () => {},
  waLink: () => '#',
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_PUBLIC_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    safeJsonFetch('/api/settings/public')
      .then(({ res, data }) => {
        if (cancelled || !res.ok || !data?.business) return;
        setSettings({ ...DEFAULT_PUBLIC_SETTINGS, ...data });
      })
      .catch(() => {
        // Static host / offline: keep defaults
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const value = useMemo(
    () => ({
      settings,
      loaded,
      refresh: () => setTick((n) => n + 1),
      waLink: (text = '') =>
        `https://wa.me/${settings.business.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`,
    }),
    [settings, loaded]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
