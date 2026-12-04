import React from 'react';

export function CssStar({ className = '', filled = true, size = 14 }) {
  return (
    <span
      aria-hidden="true"
      className={`css-star ${filled ? 'opacity-100' : 'opacity-25'} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function CssSparkle({ className = '', size = 14 }) {
  return (
    <span
      aria-hidden="true"
      className={`css-sparkle ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function CssLock({ className = '', open = false }) {
  return <span aria-hidden="true" className={`css-lock ${open ? 'opacity-70' : ''} ${className}`} />;
}

export function CssCheck({ className = '' }) {
  return <span aria-hidden="true" className={`css-check ${className}`} />;
}

export function CssCrown({ className = '' }) {
  return <span aria-hidden="true" className={`css-crown ${className}`} />;
}

export function CssPin({ className = '' }) {
  return <span aria-hidden="true" className={`css-pin ${className}`} />;
}

export function CssClock({ className = '' }) {
  return <span aria-hidden="true" className={`css-clock ${className}`} />;
}

export function CssPhone({ className = '' }) {
  return <span aria-hidden="true" className={`css-phone ${className}`} />;
}

export function CssCalendar({ className = '' }) {
  return <span aria-hidden="true" className={`css-calendar ${className}`} />;
}

export function CssCopy({ className = '' }) {
  return <span aria-hidden="true" className={`css-copy ${className}`} />;
}

/**
 * Luxury Metallic Champagne-Gold Circular Brand Crest
 */
export function FusionLogoMark({ size = 44 }) {
  return (
    <div
      className="relative rounded-full bg-[#111111] border border-[#C9A227]/80 p-0.5 flex items-center justify-center shadow-[0_6px_18px_rgba(201,162,39,0.28)] shrink-0 overflow-hidden"
      style={{ width: size, height: size }}
    >
      <div className="w-full h-full rounded-full border border-[#C9A227]/35 bg-gradient-to-br from-[#1B1917] via-[#111111] to-[#2B0C11] flex items-center justify-center relative">
        <svg
          viewBox="0 0 40 40"
          className="w-[74%] h-[74%]"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fusionGoldGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5E08E" />
              <stop offset="50%" stopColor="#C9A227" />
              <stop offset="100%" stopColor="#8E6C16" />
            </linearGradient>
          </defs>
          <path
            d="M11 32V16C11 10.477 15.029 6 20 6C24.971 6 29 10.477 29 16V32"
            stroke="url(#fusionGoldGrad)"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
          <path
            d="M16 12H25.5M16 12V28M16 19.5H23.5"
            stroke="url(#fusionGoldGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

const VARIANT_IMAGES = {
  'red-bride': '/images/bride-red.jpg',
  'pastel-bride': '/images/bride-pastel.jpg',
  engagement: '/images/engagement.jpg',
  groom: '/images/groom.jpg',
};

/**
 * Luxury Editorial Bridal / Groom Mirror Composition
 * Renders real high-resolution studio photography with real-time finish & jewellery lighting grade.
 */
export function MirrorLookVisual({
  variant = 'red-bride',
  jewellery = 'Kundan',
  makeup = 'HD',
  sparkleBurstKey = 0,
  customImageSrc = null,
  showBadge = true,
  className = '',
}) {
  const imgSrc = customImageSrc || VARIANT_IMAGES[variant] || '/images/bride-red.jpg';

  const paletteMap = {
    'red-bride': { tag: 'CRIMSON BRIDAL', accent: 'rgba(158, 27, 43, 0.22)' },
    'pastel-bride': { tag: 'PASTEL COUTURE', accent: 'rgba(243, 223, 152, 0.18)' },
    engagement: { tag: 'SHIMMER GLAM', accent: 'rgba(201, 162, 39, 0.2)' },
    groom: { tag: 'ROYAL GROOM', accent: 'rgba(17, 17, 17, 0.18)' },
  };

  const p = paletteMap[variant] || paletteMap['red-bride'];

  const finishFilter =
    makeup === 'Airbrush'
      ? 'brightness(1.04) contrast(0.98) saturate(1.06)'
      : 'brightness(1.0) contrast(1.04) saturate(1.1)';

  const jewelleryTint =
    jewellery === 'Polki'
      ? 'radial-gradient(circle at 50% 22%, rgba(255,255,255,0.22), transparent 65%)'
      : jewellery === 'Gold'
      ? 'radial-gradient(circle at 50% 22%, rgba(212,175,55,0.22), transparent 65%)'
      : 'radial-gradient(circle at 50% 22%, rgba(245,224,142,0.16), transparent 65%)';

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#171412] ${className}`}>
      <img
        src={imgSrc}
        alt={`${p.tag} ${makeup}`}
        style={{ filter: finishFilter }}
        className="w-full h-full object-cover object-top transition-all duration-700"
      />

      {/* Jewellery & Finish Studio Lighting Grade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{ background: jewelleryTint }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/55 via-transparent to-black/15"
      />

      {showBadge && (
        <div className="absolute top-4 inset-x-3 flex justify-center z-20 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#C9A227]/45 text-[9px] tracking-[0.18em] uppercase text-[#111111] font-semibold shadow-sm">
            <span>{p.tag}</span>
            <span className="text-[#C9A227]">·</span>
            <span>{makeup}</span>
          </div>
        </div>
      )}

      {/* Sparkle burst on jewellery change */}
      {sparkleBurstKey > 0 && (
        <div key={sparkleBurstKey} className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
          <span className="css-sparkle text-[#F3DF98] sparkle-burst absolute top-16 left-12" style={{ width: 18, height: 18 }} />
          <span className="css-sparkle text-white sparkle-burst absolute top-24 right-12" style={{ width: 14, height: 14 }} />
          <span className="css-sparkle text-[#C9A227] sparkle-burst absolute bottom-28 left-14" style={{ width: 16, height: 16 }} />
          <span className="css-sparkle text-[#F3DF98] sparkle-burst absolute bottom-24 right-14" style={{ width: 20, height: 20 }} />
        </div>
      )}

      <div className="mirror-sweep" />
    </div>
  );
}
