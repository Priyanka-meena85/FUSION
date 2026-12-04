export const HERO_LOOKS = [
  {
    id: 'red-bride',
    label: 'Red Lehenga Bride',
    packageName: 'HD Royal Bridal',
    price: 25000,
    artist: 'Riya Sen (Lead Bridal)',
    tagline: 'Signature crimson glam with 16-hr waterproof lock',
    image: '/images/bride-red.jpg',
  },
  {
    id: 'pastel-bride',
    label: 'Pastel Bride',
    packageName: 'Airbrush Pastel Bridal',
    price: 35000,
    artist: 'Riya Sen (Lead Bridal)',
    tagline: 'Featherlight dewy airbrush for daytime pheras',
    image: '/images/bride-pastel.jpg',
  },
  {
    id: 'engagement',
    label: 'Engagement Look',
    packageName: 'Shimmer Cocktail Glam',
    price: 15000,
    artist: 'Neha Kapoor',
    tagline: 'Soft smokey eyes & sculpted glass-skin radiance',
    image: '/images/engagement.jpg',
  },
  {
    id: 'groom',
    label: 'Groom Look',
    packageName: 'Royal Groom Package',
    price: 8000,
    artist: 'Arjun Mehta',
    tagline: 'Matte camera-ready skin, beard sculpting & hair',
    image: '/images/groom.jpg',
  },
];

export const PACKAGES = [
  { id: 'mini-signature', name: 'Mini Jain Signature', price: 45000, advance: 15000, duration: '4.5 Hrs', tag: 'Founder Tier' },
  { id: 'airbrush-bridal', name: 'Airbrush Bridal', price: 35000, advance: 10000, duration: '4 Hrs', tag: 'Luxury Matte' },
  { id: 'hd-bridal', name: 'HD Bridal', price: 25000, advance: 10000, duration: '3.5 Hrs', tag: 'Most Booked' },
  { id: 'studio-bridal', name: 'Studio Team Bridal', price: 20000, advance: 8000, duration: '3.5 Hrs', tag: 'Studio Tier' },
  { id: 'engagement', name: 'Engagement', price: 15000, advance: 5000, duration: '2.5 Hrs', tag: 'Cocktail Ready' },
  { id: 'party-makeup', name: 'Party Makeup', price: 5000, advance: 1500, duration: '90 Min', tag: 'Family & Friends' },
  { id: 'groom-package', name: 'Groom Package', price: 8000, advance: 2500, duration: '2 Hrs', tag: 'Dulha Special' },
];

export const SERVICES_DATA = {
  Hair: [
    { id: 'haircut', name: 'Signature Haircut & Blowdry', price: 499, duration: '45 min' },
    { id: 'hairspa', name: 'Moroccan Keratin Hair Spa', price: 999, duration: '60 min' },
    { id: 'haircolor', name: 'Global Gloss / Root Touch-up', price: 2499, duration: '90 min' },
  ],
  Skin: [
    { id: 'facial', name: 'Hydra-Glow Bridal Facial', price: 1499, duration: '60 min' },
    { id: 'cleanup', name: 'De-Tan & Diamond Clean-up', price: 799, duration: '40 min' },
    { id: 'dtan', name: 'Full Body Polish & Radiance', price: 2199, duration: '75 min' },
  ],
  Makeup: [
    { id: 'party-mu', name: 'HD Party Makeup + Draping', price: 5000, duration: '90 min' },
    { id: 'engage-mu', name: 'Engagement Shimmer Glam', price: 15000, duration: '2.5 hrs' },
    { id: 'hd-bridal-mu', name: 'HD Royal Bridal Makeup', price: 25000, duration: '3.5 hrs' },
  ],
  Groom: [
    { id: 'beard', name: 'Royal Beard Sculpt & Steam', price: 299, duration: '30 min' },
    { id: 'groom-glow', name: 'Groom Charcoal Facial + Hair', price: 1799, duration: '60 min' },
    { id: 'groom-pkg', name: 'Complete Groom HD Package', price: 8000, duration: '2 hrs' },
  ],
};

export const GALLERY_SLIDERS = [
  {
    id: 'look-1',
    title: 'Crimson Bridal Transformation',
    bride: 'Ananya Rathore · Jaipur',
    package: 'HD Bridal · Kundan Set',
    beforeVariant: 'red-bride',
    afterVariant: 'red-bride',
    beforeImage: '/images/bride-red.jpg',
    afterImage: '/images/bride-red.jpg',
    beforeLabel: 'Natural Prep',
    afterLabel: 'HD Royal Bridal',
  },
  {
    id: 'look-2',
    title: 'Daylight Pastel Airbrush',
    bride: 'Meera Jain · Ajmer',
    package: 'Airbrush Bridal · Polki',
    beforeVariant: 'pastel-bride',
    afterVariant: 'pastel-bride',
    beforeImage: '/images/bride-pastel.jpg',
    afterImage: '/images/bride-pastel.jpg',
    beforeLabel: 'Bare Tone',
    afterLabel: 'Dewy Airbrush',
  },
  {
    id: 'look-3',
    title: 'Royal Dulha Grooming',
    bride: 'Rohan Mathur · Ajmer',
    package: 'Groom HD + Beard Sculpt',
    beforeVariant: 'groom',
    afterVariant: 'groom',
    beforeImage: '/images/groom.jpg',
    afterImage: '/images/groom.jpg',
    beforeLabel: 'Pre-Styling',
    afterLabel: 'Matte HD Finish',
  },
];

export const REAL_BRIDES = [
  {
    name: 'Ananya Rathore',
    city: 'Jaipur',
    look: 'Red Lehenga · HD Bridal',
    artist: 'Riya Sen',
    variant: 'red-bride',
    image: '/images/bride-red.jpg',
  },
  {
    name: 'Meera Jain',
    city: 'Ajmer',
    look: 'Blush Pastel · Airbrush',
    artist: 'Riya Sen',
    variant: 'pastel-bride',
    image: '/images/bride-pastel.jpg',
  },
  {
    name: 'Sana Sheikh',
    city: 'Ajmer',
    look: 'Shimmer Reception · Glam',
    artist: 'Neha Kapoor',
    variant: 'engagement',
    image: '/images/bride-glam-2.jpg',
  },
  {
    name: 'Rohan & Simran',
    city: 'Pushkar',
    look: 'Royal Groom + Bridal Duo',
    artist: 'Arjun & Riya',
    variant: 'groom',
    image: '/images/artist-arjun.jpg',
  },
];

export const ARTIST_PORTRAITS = {
  'Riya Sen': '/images/artist-riya.jpg',
  'Neha Kapoor': '/images/artist-neha.jpg',
  'Simran Verma': '/images/artist-mini.jpg',
  'Arjun Mehta': '/images/artist-arjun.jpg',
};

export const ARTIST_META = {
  'Riya Sen': {
    tier: 'Senior Director Tier',
    role: 'Lead Bridal & Airbrush Director',
    bridesCount: '320+ Brides',
    brands: 'Temptu · Estée Lauder · MAC',
    certifications: 'MAC Pro · Temptu Airbrush Certified',
    languages: 'Hindi, English, Marwari',
    signatureLook: '/images/bride-red.jpg',
    nextSlot: '15 Feb Open',
    reviewQuote: '“Zero cakeyness even after 14 hours of pheras.” — Ananya, Jaipur',
  },
  'Neha Kapoor': {
    tier: 'Senior Director Tier',
    role: 'Pastel & Dewy Glass-Skin Specialist',
    bridesCount: '210+ Brides',
    brands: 'Charlotte Tilbury · Huda · NARS',
    certifications: 'CIBTAC Beauty · London Lash Pro',
    languages: 'Hindi, English',
    signatureLook: '/images/bride-pastel.jpg',
    nextSlot: '17 Feb Open',
    reviewQuote: '“Right at 5:30 AM, zero follow-up stress.” — Meera, Ajmer',
  },
  'Simran Verma': {
    tier: 'Studio Specialist Tier',
    role: 'Studio Bridal & Skin Glow Lead',
    bridesCount: '185+ Clients',
    brands: 'Bobbi Brown · Dyson · Moroccanoil',
    certifications: 'Dermalogica Skin Expert · HD Pro',
    languages: 'Hindi, Punjabi, English',
    signatureLook: '/images/engagement.jpg',
    nextSlot: '13 Feb Open',
    reviewQuote: '“Luminous glass-skin finish that lasted all night.” — Sana, Ajmer',
  },
  'Arjun Mehta': {
    tier: 'Senior Director Tier',
    role: 'Royal Groom & Unisex Hair Director',
    bridesCount: '240+ Grooms',
    brands: 'Tom Ford · Truefitt & Hill · Dyson',
    certifications: 'Toni & Guy Men’s Styling · Matte HD',
    languages: 'Hindi, English, Marwari',
    signatureLook: '/images/groom.jpg',
    nextSlot: '14 Feb Open',
    reviewQuote: '“Natural camera-ready groom finish without heavy makeup.” — Rohan, Ajmer',
  },
};

export const DREAM_TEAM_SPECIALISTS = [
  {
    id: 'party-siders',
    name: 'Ananya Sharma',
    role: 'Party & Siders Makeup Squad Lead',
    experience: '6+ Yrs · 45-60 Min Turnaround',
    detail: 'Dedicated fast-turnaround HD glam for mothers, sisters & bridesmaids so bridal directors stay 100% focused on the bride.',
    image: '/images/bride-glam-2.jpg',
    badge: 'Siders & Family Squad',
    priceLabel: '₹3,500 – ₹5,000 / Guest',
    packageName: 'Party Makeup',
    price: 5000,
  },
  {
    id: 'hair-draping',
    name: 'Kavita Joshi',
    role: 'Rajputi Poshak, Double-Dupatta & Hair Couture',
    experience: '8+ Yrs · 500+ Buns & Safas',
    detail: 'Executes floral jadau buns, hair extensions & crisp Marwari/Rajputi odhni pinning in parallel with your makeup artist.',
    image: '/images/mirror-bride.jpg',
    badge: 'Draping & Safa Master',
    priceLabel: 'Included in Bridal / ₹1,200 Add-on',
    packageName: 'Party Makeup',
    price: 5000,
  },
  {
    id: 'nail-artist',
    name: 'Meenakshi Verma',
    role: 'Senior Gel Extensions & Nail Art Educator',
    experience: '6+ Yrs · 400+ Bridal Gel Sets',
    detail: 'Almond/Coffin builder gel, French tips, cat-eye chrome & Kundan nail inlays cured for 3+ weeks.',
    image: '/images/nails.jpg',
    badge: 'Nail Atelier Specialist',
    priceLabel: '₹1,299 – ₹1,999',
    packageName: 'Party Makeup',
    price: 1499,
  },
  {
    id: 'color-skin',
    name: 'Zoya Khan & Priyanka Pareek',
    role: 'Hair Nanoplastia, Lash Lift & Hydra Estheticians',
    experience: '7+ Yrs · Clinical Skin & Color',
    detail: 'Balayage, Moroccan Keratin, Korean Glass-Skin Hydra Facials, Brow Lamination & Mink Lash extensions.',
    image: '/images/artist-neha.jpg',
    badge: 'Color, Lash & Skin Lab',
    priceLabel: '₹999 – ₹4,999',
    packageName: 'Party Makeup',
    price: 2499,
  },
];

export const HYGIENE_STANDARDS = [
  {
    title: 'UV-C Brush & Tool Sterilizer',
    detail: 'All brushes, tweezers & metal spatulas undergo 15-minute UV-C cabinet sterilization between every client.',
  },
  {
    title: 'Single-Use Disposable Applicators',
    detail: 'Fresh disposable mascara wands, lip brushes & beauty blenders opened in front of every bride.',
  },
  {
    title: '100% Team Backup Guarantee',
    detail: 'If your assigned director has an emergency, a Zovi-certified director of equal or higher tier steps in at ₹0 extra.',
  },
];

/** Local-date helpers so demo/fallback dates stay relative to today. */
export function isoDateFromToday(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatIsoDate(iso, opts = { day: 'numeric', month: 'short' }) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', opts);
}

export const FALLBACK_ARTISTS = [
  { id: 1, name: 'Riya Sen', specialty: 'Bridal & Airbrush Director', experience: '8+ Yrs · 320+ Brides', rating: 4.9, leave_dates: isoDateFromToday(21) },
  { id: 2, name: 'Neha Kapoor', specialty: 'Pastel, Dewy & Engagement', experience: '6+ Yrs · 180+ Looks', rating: 4.8, leave_dates: isoDateFromToday(12) },
  { id: 3, name: 'Arjun Mehta', specialty: 'Groom Grooming & Hair Styling', experience: '7+ Yrs · Unisex Lead', rating: 4.7, leave_dates: isoDateFromToday(18) },
  { id: 4, name: 'Simran Verma', specialty: 'Pre-Bridal Skin & Hydra Facial', experience: '5+ Yrs · Skin Specialist', rating: 4.8, leave_dates: '' },
];

export const FALLBACK_REVIEWS = [
  { id: 1, bride_name: 'Ananya Rathore', city: 'Jaipur', look_type: 'HD Bridal · Red Lehenga', rating: 5, comment: 'Looked in the 3D Mirror at Zovi Atelier during trial and knew instantly! Zero cakeyness even after 14 hours of pheras.' },
  { id: 2, bride_name: 'Meera Jain', city: 'Ajmer', look_type: 'Pastel Engagement Look', rating: 5, comment: 'Riya and team came right at 5:30 AM. The 48-hour date lock and D-30 reminders meant zero follow-up stress.' },
  { id: 3, bride_name: 'Sana Sheikh', city: 'Ajmer', look_type: 'Airbrush Bridal', rating: 5, comment: 'Best unisex salon near Naka Madar. My husband also got his Groom Package done here — natural, camera-ready finish.' },
  { id: 4, bride_name: 'Ritika Goyal', city: 'Pushkar', look_type: 'Red Bridal + Kundan', rating: 4, comment: 'Transparent pricing on the website saved us so much back and forth. Worth every rupee!' },
];

export const FALLBACK_CAMPAIGNS = [
  { id: 1, key: 'karwa', title: 'Karwa Chauth Offer', subtitle: 'Past Brides & Married Clients', offer_text: 'Flat 25% OFF on Festive Saree Draping + Glow Makeup + Hair Styling', target_count: 184, enabled: 1, last_sent_at: 'Auto-scheduled · 184 clients' },
  { id: 2, key: 'diwali', title: 'Diwali Party Makeup Offer', subtitle: 'All Ajmer Salon Clients', offer_text: 'Party Glam + Hair Spa Combo at ₹3,999 (Save ₹1,500) + Priority Slot', target_count: 312, enabled: 0, last_sent_at: null },
  { id: 3, key: 'eid', title: 'Eid Offer', subtitle: 'Festive Glow & Grooming', offer_text: 'Hydra Facial + Party Makeup / Groom Styling Flat 20% OFF', target_count: 146, enabled: 0, last_sent_at: null },
];

export const FALLBACK_JOURNEY_STEPS = [
  { id: 1, day_label: 'D-30', title: 'Skincare Start', subtitle: 'Hydration & Barrier Prep', detail: 'AM/PM gentle cleanser, hyaluronic serum & SPF 50. Avoid new actives.', completed: 1 },
  { id: 2, day_label: 'D-15', title: 'Facial + Trial Reminder', subtitle: 'Glow Clean-up & Shade Match', detail: 'Visit Zovi Naka Madar for Hydra-Glow Facial and undertone patch test.', completed: 1 },
  { id: 3, day_label: 'D-7', title: `Final Trial — ${formatIsoDate(isoDateFromToday(16))}, 4 PM`, subtitle: 'Lehenga & Jewellery Sync', detail: 'Full eye & lip look lock with Riya Sen. Bring blouse & dupatta.', completed: 0 },
  { id: 4, day_label: 'D-1', title: 'Venue: Hotel, Reporting 5:30 AM', subtitle: 'Artist Checklist & Bag Ready', detail: 'Riya Sen (+91 98290 44100) confirmed. Keep safety pins & lenses ready.', completed: 0 },
  { id: 5, day_label: 'D-Day', title: 'Dulhan Ready!', subtitle: 'Royal Bridal Transformation', detail: '3-hour calm glam session with setting mist lock for 16-hour wear.', completed: 0 },
  { id: 6, day_label: 'D+1', title: 'Thank You + Review', subtitle: 'Share Your Glow & Earn ₹500', detail: 'Rate your Zovi experience on Google & unlock your ZOVI500 referral.', completed: 0 },
];

const MUHURAT_DAYS = new Set([5, 8, 12, 14, 18, 21, 24, 27]);
export function buildFallbackMonthDates(monthStr = isoDateFromToday(0).slice(0, 7)) {
  const [y, m] = monthStr.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  return Array.from({ length: days }, (_, idx) => {
    const day = idx + 1;
    const dd = String(day).padStart(2, '0');
    const status = day === 5 || day === 12 ? 'locked' : day === 14 || day === 21 ? 'hold' : 'available';
    return { date_str: `${monthStr}-${dd}`, day_num: day, status, isMuhurat: MUHURAT_DAYS.has(day) };
  });
}

export const PRO_BRANDS = [
  'MAC Cosmetics',
  'Charlotte Tilbury',
  'Temptu Airbrush',
  'Estée Lauder',
  'Huda Beauty',
  'Dyson Professional',
];

export function getPortraitFocusClass(src = '') {
  if (src.includes('bride-pastel')) return 'object-[50%_38%]';
  if (src.includes('artist-mini')) return 'object-[50%_36%]';
  if (src.includes('artist-riya')) return 'object-center';
  if (src.includes('engagement')) return 'object-[50%_28%]';
  if (src.includes('artist-arjun')) return 'object-[50%_15%]';
  if (src.includes('groom')) return 'object-[50%_18%]';
  if (src.includes('bride-red')) return 'object-[50%_20%]';
  if (src.includes('artist-neha')) return 'object-[50%_20%]';
  return 'object-[50%_25%]';
}

