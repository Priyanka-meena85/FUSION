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
    id: 'hair-draping',
    name: 'Kavita Joshi',
    role: 'Bridal Hair Couture & Double-Dupatta Draping Lead',
    experience: '8+ Yrs · 500+ Bridal Buns & Safas',
    detail: 'Executes floral jadau buns, hair extensions & crisp Marwari double-dupatta pinning in parallel with your makeup artist.',
    image: '/images/mirror-bride.jpg',
    badge: 'Parallel Morning Team',
    priceLabel: 'Included in Bridal / ₹1,200 Add-on',
    packageName: 'Party Makeup',
    price: 5000,
  },
  {
    id: 'nail-artist',
    name: 'Meenakshi Verma',
    role: 'Senior Gel Extensions & 24K Bridal Nail Artist',
    experience: '6+ Yrs · 400+ Bridal Gel Sets',
    detail: 'Soft nail-pink French tips, Kundan stone inlays, and chip-resistant builder gel sculpted 24 hours before Mehendi.',
    image: '/images/nails.jpg',
    badge: 'Nail Atelier Specialist',
    priceLabel: '₹1,299 – ₹1,999',
    packageName: 'Party Makeup',
    price: 1499,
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
    detail: 'If your assigned director has an emergency, a Mini Jain-certified director of equal or higher tier steps in at ₹0 extra.',
  },
];

export const PRO_BRANDS = [
  'MAC Cosmetics',
  'Charlotte Tilbury',
  'Temptu Airbrush',
  'Estée Lauder',
  'Huda Beauty',
  'Dyson Professional',
];

