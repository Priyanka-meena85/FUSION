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
 * Zovi Official Brand Logo (User-provided emblem on seamless obsidian ground)
 */
export function ZoviLogoMark({ size = 44, variant = 'badge' }) {
  if (variant === 'wide') {
    return (
      <div className="inline-flex items-center justify-center rounded-2xl bg-[#050507] border border-[#D9B56F]/35 px-2.5 py-1 shadow-[0_6px_20px_rgba(0,0,0,0.45)] overflow-hidden shrink-0">
        <img
          src="/images/zovi-logo.jpg"
          alt="Zovi — Bridal & Unisex Atelier"
          style={{ height: size, width: 'auto' }}
          className="object-contain select-none"
        />
      </div>
    );
  }

  return (
    <div
      className="relative rounded-full bg-[#050507] border border-[#D9B56F]/65 p-0.5 flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.45)] shrink-0 overflow-hidden"
      style={{ width: size, height: size }}
    >
      <img
        src="/images/zovi-logo.jpg"
        alt="Zovi — Bridal & Unisex Atelier"
        className="w-full h-full object-cover scale-125 rounded-full select-none"
      />
    </div>
  );
}

export const FusionLogoMark = ZoviLogoMark;

/**
 * Logo-only atmospheric background motif (no unrelated venue photos).
 */
export function ZoviLogoBackdrop({ opacityClass = 'opacity-[0.09]' }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070709]">
      <img
        src="/images/zovi-logo.jpg"
        alt=""
        className={`w-full h-full object-contain object-center mix-blend-lighten select-none ${opacityClass}`}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/60 via-transparent to-[#070709]/90" />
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
    'red-bride': { tag: 'CRIMSON BRIDAL', accent: 'rgba(217, 181, 111, 0.2)' },
    'pastel-bride': { tag: 'PASTEL COUTURE', accent: 'rgba(217, 181, 111, 0.16)' },
    engagement: { tag: 'SHIMMER GLAM', accent: 'rgba(217, 181, 111, 0.22)' },
    groom: { tag: 'ROYAL GROOM', accent: 'rgba(7, 7, 9, 0.22)' },
  };

  const p = paletteMap[variant] || paletteMap['red-bride'];

  const finishFilter =
    makeup === 'Airbrush'
      ? 'brightness(1.04) contrast(0.98) saturate(1.06)'
      : 'brightness(1.0) contrast(1.04) saturate(1.1)';

  const jewelleryTint =
    jewellery === 'Polki'
      ? 'radial-gradient(circle at 50% 22%, rgba(245,243,238,0.2), transparent 65%)'
      : jewellery === 'Gold'
      ? 'radial-gradient(circle at 50% 22%, rgba(217,181,111,0.24), transparent 65%)'
      : 'radial-gradient(circle at 50% 22%, rgba(217,181,111,0.14), transparent 65%)';

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#070709] ${className}`}>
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#070709]/85 backdrop-blur-md border border-[#D9B56F]/45 text-[9px] tracking-[0.18em] uppercase text-[#F5F3EE] font-semibold shadow-sm">
            <span>{p.tag}</span>
            <span className="text-[#D9B56F]">·</span>
            <span>{makeup}</span>
          </div>
        </div>
      )}

      {/* Sparkle burst on jewellery change */}
      {sparkleBurstKey > 0 && (
        <div key={sparkleBurstKey} className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
          <span className="css-sparkle text-[#D9B56F] sparkle-burst absolute top-16 left-12" style={{ width: 18, height: 18 }} />
          <span className="css-sparkle text-[#F5F3EE] sparkle-burst absolute top-24 right-12" style={{ width: 14, height: 14 }} />
          <span className="css-sparkle text-[#D9B56F] sparkle-burst absolute bottom-28 left-14" style={{ width: 16, height: 16 }} />
          <span className="css-sparkle text-[#F5F3EE] sparkle-burst absolute bottom-24 right-14" style={{ width: 20, height: 20 }} />
        </div>
      )}

      <div className="mirror-sweep" />
    </div>
  );
}
