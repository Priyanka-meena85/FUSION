import React, { createContext, useContext, useState } from 'react';

const DICT = {
  en: {
    navHome: 'Home',
    navBridal: 'Bridal & AI',
    navServices: 'Services',
    navGallery: 'Gallery',
    navBook: 'Book Now',
    navReviews: 'Reviews',
    navContact: 'Contact',
    heroTag: '@fusionsaloon16 · Bridal & Unisex Atelier, Ajmer',
    heroSub:
      "Experience Ajmer's interactive 3D Magical Mirror before your wedding day. Preview real HD & Airbrush bridal transformations, select your artist, and lock your date in 3 clicks.",
    heroCta1: 'Customize Look in Mirror',
    heroCta2: 'Check Bridal Dates',
    lockNow: 'Lock Date Now',
    bookStep1: '1. Select Date & Shift',
    bookStep2: '2. Package + Travel',
    bookStep3: '3. Pay & Lock',
  },
  hi: {
    navHome: 'होम',
    navBridal: 'ब्राइडल & AI',
    navServices: 'सर्विसेज़',
    navGallery: 'गैलरी',
    navBook: 'बुक करें',
    navReviews: 'रिव्यूज़',
    navContact: 'संपर्क',
    heroTag: '@fusionsaloon16 · ब्राइडल और यूनिसेक्स स्टूडियो, अजमेर',
    heroSub:
      'शादी से पहले अजमेर के 3D मैजिकल मिरर में अपना ब्राइडल लुक देखें। HD व एयरब्रश मेकअप चुनें, अपना पसंदीदा आर्टिस्ट सेलेक्ट करें और 3 क्लिक में डेट लॉक करें।',
    heroCta1: 'मिरर में लुक चुनें',
    heroCta2: 'शादी की डेट देखें',
    lockNow: 'अभी डेट लॉक करें',
    bookStep1: '1. डेट व शिफ्ट चुनें',
    bookStep2: '2. पैकेज + ट्रैवल',
    bookStep3: '3. पेमेंट व लॉक',
  },
};

const LangContext = createContext({ lang: 'en', setLang: () => {}, t: (k) => DICT.en[k] || k });

export function LangProvider({ children }) {
  const [lang, setLang] = useState('en');
  const t = (key) => (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
