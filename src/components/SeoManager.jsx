import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_META = {
  '/': {
    title: 'Zovi — Bridal & Unisex Atelier | Luxury Salon, Ajmer',
    desc: "Ajmer's luxury Bridal & Unisex Atelier near Naka Madar. Preview HD & Airbrush bridal looks in Zovi's 3D mirror and lock your wedding date in 3 clicks.",
  },
  '/bridal': {
    title: 'Bridal & Real-Time AI Mirror Studio | Zovi Atelier, Ajmer',
    desc: 'Test Rajputi, Marwari & Pastel bridal looks, run your D-45 Pre-Bridal Skin Diagnostic Quiz, try shades on your live camera, and unlock your OTP Bride Portal.',
  },
  '/services': {
    title: 'Services, Nail Configurator & Rate Card | Zovi Atelier, Ajmer',
    desc: 'Transparent Ajmer salon pricing for Hair Spa, Hydra Facials, Custom Gel Nail Extensions, Royal Groom Packages, and ₹199 instant slot tokens.',
  },
  '/gallery': {
    title: 'Before & After Bridal Transformations | Zovi Atelier, Ajmer',
    desc: 'Explore before-and-after bridal transformations under daylight and mandap lighting, French tip nail artistry, and real Ajmer & Jaipur brides.',
  },
  '/book': {
    title: 'Book Bridal Date & 48-Hr Lock | Zovi Atelier, Ajmer',
    desc: 'Check live 12-month Muhurat availability, Morning & Evening artist shifts, transparent outstation travel charges, and lock your wedding date in 3 clicks.',
  },
  '/reviews': {
    title: 'Verified Bride Reviews & ZOVI500 Referral | Zovi Atelier, Ajmer',
    desc: 'Read verified 4.4★ Google & JustDial reviews filtered by artist and unlock ₹500 off with referral code ZOVI500.',
  },
  '/contact': {
    title: 'Visit Naka Madar Studio & Directions | Zovi Atelier, Ajmer',
    desc: 'Visit Zovi — Bridal & Unisex Atelier at Naka Madar, Near Jain Mandir, Ajmer. Open 7 days, 10:00 AM to 8:30 PM.',
  },
  '/staff': {
    title: 'Staff Morning Dispatch Portal | Zovi Atelier',
    desc: 'Internal artist dispatch schedule, outfit prep specs, and arrival status tracker.',
  },
  '/admin': {
    title: 'Owner Admin Command Center | Zovi Atelier',
    desc: 'Protected salon CRM, live 48-hour hold timers, revenue reports, and media uploader.',
  },
};

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;

    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.desc);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `https://fusion-green.vercel.app${pathname === '/' ? '/' : pathname}`);
    }
  }, [pathname]);

  return null;
}
