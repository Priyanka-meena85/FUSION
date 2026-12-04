import React, { useEffect, useRef, useState } from 'react';
import { getPortraitFocusClass } from '../data/salonData';

/**
 * Spring-interpolated 3D Perspective Tilt Container.
 * Tracks pointer position and applies hardware-accelerated rotateX/rotateY + specular sheen.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 10,
  glare = true,
  scale = 1.02,
}) {
  const cardRef = useRef(null);
  const frameRef = useRef(null);
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const currentRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, s: 1 });
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let running = true;
    const animate = () => {
      if (!running) return;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const targetScale = tgt.active ? scale : 1;

      cur.rx += (tgt.rx - cur.rx) * 0.12;
      cur.ry += (tgt.ry - cur.ry) * 0.12;
      cur.gx += (tgt.gx - cur.gx) * 0.14;
      cur.gy += (tgt.gy - cur.gy) * 0.14;
      cur.s += (targetScale - cur.s) * 0.12;

      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(1200px) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) scale3d(${cur.s.toFixed(4)}, ${cur.s.toFixed(4)}, 1)`;
      }
      frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => {
      running = false;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [scale]);

  const handleMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    targetRef.current = {
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    };
    if (glare) {
      setGlarePos({ x: px * 100, y: py * 100, opacity: 0.22 });
    }
  };

  const handleLeave = () => {
    targetRef.current = { rx: 0, ry: 0, gx: 50, gy: 50, active: false };
    if (glare) setGlarePos((p) => ({ ...p, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
      className={`relative ${className}`}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-30"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.72) 0%, rgba(197,155,56,0.16) 38%, transparent 70%)`,
          }}
        />
      )}
    </div>
  );
}

/**
 * Lightweight 60fps 3D-Projected Ambient Champagne-Gold Facets & Bokeh Canvas.
 */
export function Ambient3DLuxeCanvas({ variant = 'light', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = null;
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || 520;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const count = 26;
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 2.2,
      z: Math.random() * 1.4 + 0.35,
      size: (idx % 3 === 0 ? 12 : 5) + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.008,
      driftY: (Math.random() - 0.5) * 0.0008,
      isDiamond: idx % 3 === 0,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const fov = 420;

      for (const p of particles) {
        p.y += p.driftY;
        p.rot += p.rotSpeed;
        if (p.y > 1.2) p.y = -1.2;
        if (p.y < -1.2) p.y = 1.2;

        const px = p.x * width * 0.52 + mouseX * (28 / p.z) + width * 0.5;
        const py = p.y * height * 0.52 + mouseY * (22 / p.z) + height * 0.5;
        const scale = fov / (fov + p.z * 260);
        const r = p.size * scale;
        const alpha = variant === 'dark' ? 0.36 * scale : 0.28 * scale;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        if (p.isDiamond) {
          ctx.strokeStyle =
            variant === 'dark'
              ? `rgba(197, 155, 56, ${alpha + 0.12})`
              : `rgba(197, 155, 56, ${alpha + 0.08})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.72, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.72, 0);
          ctx.closePath();
          ctx.stroke();
        } else {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
          grad.addColorStop(
            0,
            variant === 'dark'
              ? `rgba(197, 155, 56, ${alpha + 0.24})`
              : `rgba(197, 155, 56, ${alpha + 0.16})`
          );
          grad.addColorStop(1, 'rgba(197, 155, 56, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}

/**
 * Interactive 3D Orbital Carousel for Bridal & Groom Looks.
 * Renders cards in true CSS 3D depth with drag/click rotation and perspective scaling.
 */
export function Carousel3DMirror({ items, activeIndex, onSelect }) {
  const dragStartX = useRef(null);

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 36) {
      const dir = dx < 0 ? 1 : -1;
      const next = (activeIndex + dir + items.length) % items.length;
      onSelect(next);
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative w-full h-[360px] sm:h-[400px] overflow-hidden flex items-center justify-center select-none touch-pan-y"
      style={{ perspective: '1300px' }}
    >
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {items.map((item, idx) => {
          const total = items.length;
          let offset = idx - activeIndex;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;

          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;
          const translateX = offset * 155;
          const translateZ = isCenter ? 70 : -110 * absOffset;
          const rotateY = offset * -26;
          const opacity = absOffset > 1 ? 0.35 : isCenter ? 1 : 0.72;
          const zIndex = 30 - absOffset * 10;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Select ${item.label}`}
              style={{
                transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg)`,
                opacity,
                zIndex,
                transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms ease',
                transformStyle: 'preserve-3d',
              }}
              className={`absolute w-[220px] sm:w-[250px] h-[300px] sm:h-[330px] rounded-t-[130px] rounded-b-2xl overflow-hidden cursor-pointer border text-left focus:outline-none ${
                isCenter
                  ? 'border-[#C59B38] shadow-[0_28px_60px_rgba(17,17,17,0.28),0_0_28px_rgba(197,155,56,0.25)]'
                  : 'border-[#111111]/15 shadow-lg'
              }`}
            >
              <img
                src={item.image}
                alt={item.label}
                className={`w-full h-full object-cover ${getPortraitFocusClass(item.image)}`}
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-3 inset-x-3 text-white">
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#C59B38] font-semibold">
                  {item.packageName}
                </div>
                <div className="font-display text-sm font-bold leading-snug">{item.label}</div>
                <div className="text-[11px] text-white/80 font-medium mt-0.5">
                  ₹{item.price.toLocaleString('en-IN')}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Editorial IntersectionObserver wrapper for smooth 3D scroll settle animations.
 */
export function Reveal3DSection({ children, className = '', id }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      id={id}
      ref={ref}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}
