/**
 * On-device skin tone + undertone analysis and bridal look recommendation.
 * Pure functions (no DOM) so they can be unit tested. Photos never leave the browser.
 */

// ---- colour science -------------------------------------------------------
function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function rgbToLab(r, g, b) {
  const R = srgbToLinear(r);
  const G = srgbToLinear(g);
  const B = srgbToLinear(b);
  // D65
  let x = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047;
  let y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
  let z = (R * 0.0193339 + G * 0.119192 + B * 0.9503041) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x);
  y = f(y);
  z = f(z);
  return { L: 116 * y - 16, a: 500 * (x - y), b: 200 * (y - z) };
}

/** Individual Typology Angle (degrees). Higher = lighter skin. */
export function itaFromLab({ L, b }) {
  return (Math.atan2(L - 50, b) * 180) / Math.PI;
}

export const SKIN_DEPTHS = [
  { id: 'fair', label: 'Fair', hex: '#F1D2BC', minIta: 55 },
  { id: 'light', label: 'Light Wheatish', hex: '#E5BC9B', minIta: 41 },
  { id: 'wheatish', label: 'Wheatish', hex: '#D2A07A', minIta: 28 },
  { id: 'tan', label: 'Medium Tan', hex: '#B97F58', minIta: 10 },
  { id: 'deep-tan', label: 'Deep Tan', hex: '#98603E', minIta: -30 },
  { id: 'deep', label: 'Deep', hex: '#6B4129', minIta: -Infinity },
];

export function depthFromIta(ita) {
  return SKIN_DEPTHS.find((d) => ita > d.minIta) || SKIN_DEPTHS[SKIN_DEPTHS.length - 1];
}

/** Undertone from the Lab hue angle of the skin sample (yellow-ish = warm, pink-ish = cool). */
export function undertoneFromLab({ a, b }) {
  const hue = (Math.atan2(b, a) * 180) / Math.PI;
  if (hue >= 58) return { id: 'warm', label: 'Warm / Golden', hue };
  if (hue <= 48) return { id: 'cool', label: 'Cool / Rosy', hue };
  return { id: 'neutral', label: 'Neutral', hue };
}

// ---- image sampling -------------------------------------------------------
function looksLikeSkin(r, g, b) {
  // YCbCr range commonly used for skin segmentation
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && r > 60 && r > b;
}

/**
 * Analyse the central face region of an ImageData-like object ({data,width,height}).
 * Returns null when too little skin is found.
 */
export function analyzeSkinFromImageData({ data, width, height }) {
  const x0 = Math.floor(width * 0.33);
  const x1 = Math.ceil(width * 0.67);
  const y0 = Math.floor(height * 0.28);
  const y1 = Math.ceil(height * 0.62);
  const rs = [];
  const gs = [];
  const bs = [];
  let total = 0;
  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      total += 1;
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (looksLikeSkin(r, g, b)) {
        rs.push(r);
        gs.push(g);
        bs.push(b);
      }
    }
  }
  const coverage = total ? rs.length / total : 0;
  if (rs.length < 40 || coverage < 0.25) return null;

  const median = (arr) => {
    const s = [...arr].sort((p, q) => p - q);
    return s[Math.floor(s.length / 2)];
  };
  const r = median(rs);
  const g = median(gs);
  const b = median(bs);
  const lab = rgbToLab(r, g, b);
  const ita = itaFromLab(lab);
  const quality =
    coverage > 0.6 && lab.L > 30 && lab.L < 85 ? 'Good' : coverage > 0.4 && lab.L > 22 && lab.L < 90 ? 'Fair' : 'Low';
  return {
    rgb: { r, g, b },
    hex: `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`,
    lab,
    ita,
    depth: depthFromIta(ita),
    undertone: undertoneFromLab(lab),
    coverage,
    quality,
  };
}

// ---- recommendation -------------------------------------------------------
export const OUTFITS = [
  { id: 'red', label: 'Red', hex: '#B3122A' },
  { id: 'maroon', label: 'Maroon', hex: '#6D182B' },
  { id: 'pink', label: 'Pink', hex: '#E0577E' },
  { id: 'pastel', label: 'Pastel', hex: '#EBC9CF' },
  { id: 'gold', label: 'Gold / Ivory', hex: '#D9B76A' },
  { id: 'green', label: 'Emerald', hex: '#17604B' },
  { id: 'blue', label: 'Royal Blue', hex: '#1F3C88' },
];

const LIPS = {
  red: { warm: ['Brick Red', '#A52A1E'], cool: ['Cherry Red', '#A3122C'], neutral: ['Classic Bridal Red', '#9E1B2B'] },
  maroon: { warm: ['Spiced Wine', '#7A1E26'], cool: ['Deep Berry', '#6A1233'], neutral: ['Royal Wine', '#6E1428'] },
  pink: { warm: ['Coral Rose', '#D8606A'], cool: ['Fuchsia Rose', '#C23A72'], neutral: ['Rose Pink', '#D96B84'] },
  pastel: { warm: ['Peach Nude', '#D79B86'], cool: ['Rose Nude', '#CC8D95'], neutral: ['Soft Nude', '#C68B77'] },
  gold: { warm: ['Terracotta Rose', '#B9605A'], cool: ['Mauve Rose', '#B06C7C'], neutral: ['Rosewood', '#AD5F63'] },
  green: { warm: ['Brick Red', '#A52A1E'], cool: ['Berry Wine', '#7C1D3F'], neutral: ['Deep Rouge', '#8E1B2D'] },
  blue: { warm: ['Coral Red', '#C9473F'], cool: ['Raspberry', '#B02458'], neutral: ['Rose Red', '#B33049'] },
};

const EYES = {
  Kundan: { warm: ['Antique Gold + Bronze', ['#C59B38', '#8C5A2B']], cool: ['Champagne + Plum Taupe', ['#D9C08A', '#6B4A5A']], neutral: ['Gold + Warm Taupe', ['#C59B38', '#7A5A48']] },
  Polki: { warm: ['Champagne + Copper', ['#E3C98F', '#A5612F']], cool: ['Silver Rose + Mauve', ['#D8B9BD', '#8A5A74']], neutral: ['Champagne + Soft Brown', ['#E3C98F', '#7B5B49']] },
  Gold: { warm: ['Rose Gold + Terracotta', ['#D79B7B', '#A24F3A']], cool: ['Rose Gold + Berry', ['#D79B9B', '#8A3B58']], neutral: ['Rose Gold + Bronze', ['#D79B7B', '#8C5A2B']] },
};

const BASE_NOTES = {
  warm: 'golden-beige base with peach corrector',
  cool: 'rosy-beige base, avoid yellow-heavy foundations',
  neutral: 'true-neutral base that bends either way',
};

function pickPackage({ eventType, budget, finishPref, hours, outdoor }) {
  if (eventType === 'engagement') return 'Engagement';
  if (eventType === 'guest') return 'Party Makeup';
  const wantsAirbrush = finishPref === 'airbrush' || (finishPref === 'auto' && (outdoor || hours >= 10));
  if (budget >= 45000) return 'Mini Jain Signature';
  if (budget >= 35000) return wantsAirbrush ? 'Airbrush Bridal' : 'HD Bridal';
  if (budget >= 25000) return 'HD Bridal';
  if (budget >= 20000) return 'Studio Team Bridal';
  return 'Engagement';
}

export const PACKAGE_PRICES = {
  'Mini Jain Signature': 45000,
  'Airbrush Bridal': 35000,
  'HD Bridal': 25000,
  'Studio Team Bridal': 20000,
  Engagement: 15000,
  'Party Makeup': 5000,
};

/**
 * @param {object} skin  { depth:{id,label,hex}, undertone:{id,label}, quality? }
 * @param {object} inputs { outfit, jewellery, eventType, budget, finishPref, hours, outdoor, evening }
 */
export function buildRecommendation(skin, inputs) {
  const tone = skin.undertone.id;
  const outfit = OUTFITS.find((o) => o.id === inputs.outfit) || OUTFITS[0];
  const [lipName, lipHex] = LIPS[outfit.id][tone];
  const [eyeName, eyeHexes] = (EYES[inputs.jewellery] || EYES.Kundan)[tone];
  const packageName = pickPackage(inputs);
  const finish = packageName === 'Airbrush Bridal' || packageName === 'Mini Jain Signature' ? 'Airbrush' : 'HD';

  const deep = ['tan', 'deep-tan', 'deep'].includes(skin.depth.id);
  const light = ['fair', 'light'].includes(skin.depth.id);
  const reasons = [
    `${skin.depth.label} skin with a ${skin.undertone.label.toLowerCase()} undertone → ${BASE_NOTES[tone]}.`,
    `${outfit.label} outfit + ${tone} undertone → ${lipName} keeps the lip rich without clashing with the lehenga.`,
    `${inputs.jewellery} jewellery reads best with ${eyeName.toLowerCase()} on the lids.`,
  ];
  if (finish === 'Airbrush') {
    reasons.push(
      inputs.outdoor
        ? 'Outdoor / daytime ceremony → airbrush resists heat, sweat and humidity for the full function.'
        : inputs.hours >= 10
        ? `${inputs.hours}-hour day → airbrush stays flexible and photo-safe for longer.`
        : 'Airbrush gives the lightest, most skin-like finish for close-up photography.'
    );
  } else {
    reasons.push('HD finish gives full coverage that stays camera-ready under flash and stage lighting.');
  }
  if (deep) reasons.push('Deeper skin: we shade-match with a custom-mixed base and avoid ashy setting powders.');
  if (light) reasons.push('Fair skin: soft peach blush and a warmer contour prevent a washed-out look in photos.');
  if (inputs.evening) reasons.push('Evening function: add a defined wing and a touch of shimmer on the inner corner.');

  const tips = [
    skin.undertone.id === 'warm' ? 'Gold and antique jewellery will glow on you.' : skin.undertone.id === 'cool' ? 'Silver-rose and polki catch your undertone beautifully.' : 'You can carry both gold and silver tones.',
    deep ? 'Keep lehenga hues saturated (wine, emerald, royal blue) for the most striking contrast.' : 'A slightly deeper lip than usual will balance a rich lehenga.',
    'Book your trial 3–4 weeks before the wedding so we can fine-tune the shade in daylight.',
  ];

  return {
    packageName,
    price: PACKAGE_PRICES[packageName],
    finish,
    lip: { name: lipName, hex: lipHex },
    eyes: { name: eyeName, hexes: eyeHexes },
    base: { label: `${skin.depth.label} · ${skin.undertone.label}`, hex: skin.depth.hex },
    reasons,
    tips,
    outfit,
  };
}
