import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CssSparkle } from './CssIcons';
import { Ambient3DLuxeCanvas } from './ThreeDShowcase';
import { useSettings } from '../context/SettingsContext';
import {
  OUTFITS,
  SKIN_DEPTHS,
  analyzeSkinFromImageData,
  buildRecommendation,
} from '../utils/skinAnalysis';

const JEWELLERY = ['Kundan', 'Polki', 'Gold'];
const EVENTS = [
  { id: 'bride', label: 'Bride' },
  { id: 'engagement', label: 'Engagement' },
  { id: 'guest', label: 'Family / Guest' },
];
const BUDGETS = [15000, 20000, 25000, 35000, 45000];
const SCAN_STEPS = [
  'Locating face region',
  'Measuring skin depth (CIELAB)',
  'Reading undertone',
  'Matching outfit & jewellery',
  'Choosing finish & package',
];
const MAX_SIDE = 720;

const chip = (active) =>
  `px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
    active ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]' : 'bg-white/[0.06] text-white/80 border-white/15 hover:border-[#C59B38]'
  }`;

function Label({ n, children }) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#C59B38] font-bold mb-2">
      <span className="w-5 h-5 rounded-full border border-[#C59B38]/60 flex items-center justify-center text-[10px]">{n}</span>
      {children}
    </div>
  );
}

export default function AiLookAdvisor({ onBookLook }) {
  const { waLink } = useSettings();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const fileRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [skin, setSkin] = useState(null); // analysed result from photo
  const [manual, setManual] = useState({ depth: 'wheatish', tone: 'warm' });
  const [useManual, setUseManual] = useState(false);
  const [photoMsg, setPhotoMsg] = useState('');

  const [inputs, setInputs] = useState({
    outfit: 'red',
    jewellery: 'Kundan',
    eventType: 'bride',
    budget: 25000,
    finishPref: 'auto',
    hours: 8,
    outdoor: false,
    evening: false,
  });

  const [phase, setPhase] = useState('input'); // input | scanning | result
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const analyseCanvas = (canvas) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const found = analyzeSkinFromImageData(img);
    setPhotoUrl(canvas.toDataURL('image/jpeg', 0.85));
    if (!found) {
      setSkin(null);
      setPhotoMsg('We could not find enough skin in the centre of the photo. Face the light, centre your face in the oval, or choose your skin tone manually.');
      return;
    }
    setSkin(found);
    setUseManual(false);
    setPhotoMsg(found.quality === 'Low' ? 'Lighting looks uneven — results may be less accurate. Try soft daylight.' : '');
  };

  const startCamera = async () => {
    setPhotoMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } } });
      streamRef.current = stream;
      setPhotoUrl(null);
      setSkin(null);
      setCameraOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setPhotoMsg('Camera is not available. Upload a photo instead, or choose your skin tone manually.');
    }
  };

  const snap = () => {
    const v = videoRef.current;
    if (!v?.videoWidth) return;
    const scale = Math.min(1, MAX_SIDE / Math.max(v.videoWidth, v.videoHeight));
    const c = canvasRef.current;
    c.width = Math.round(v.videoWidth * scale);
    c.height = Math.round(v.videoHeight * scale);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(v, 0, 0, c.width, c.height);
    stopCamera();
    analyseCanvas(c);
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    stopCamera();
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const c = canvasRef.current;
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      analyseCanvas(c);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setPhotoMsg('That file could not be read as an image.');
    };
    img.src = url;
  };

  const effectiveSkin = useManual || !skin
    ? (() => {
        const d = SKIN_DEPTHS.find((x) => x.id === manual.depth);
        const toneLabel = { warm: 'Warm / Golden', cool: 'Cool / Rosy', neutral: 'Neutral' }[manual.tone];
        return { depth: d, undertone: { id: manual.tone, label: toneLabel }, quality: 'Manual', manual: true };
      })()
    : skin;

  const analyse = () => {
    stopCamera();
    setPhase('scanning');
    setScanStep(0);
    const rec = buildRecommendation(effectiveSkin, inputs);
    let i = 0;
    const tick = () => {
      i += 1;
      setScanStep(i);
      if (i < SCAN_STEPS.length) {
        timer.current = setTimeout(tick, 520);
      } else {
        timer.current = setTimeout(() => {
          setResult(rec);
          setPhase('result');
        }, 450);
      }
    };
    timer.current = setTimeout(tick, 520);
  };
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = () => {
    setPhase('input');
    setResult(null);
  };

  const summary = result
    ? `Hi! My Zovi AI Look: ${result.packageName} (₹${result.price.toLocaleString('en-IN')}). Skin: ${result.base.label}. Lip: ${result.lip.name}. Eyes: ${result.eyes.name}. Finish: ${result.finish}. I'd like to book a trial.`
    : '';

  const showVideo = cameraOn;
  const showPhoto = !cameraOn && photoUrl;

  return (
    <section id="ai-advisor" className="scroll-mt-20 relative overflow-hidden py-16 sm:py-20 px-4 bg-[#0B0B0D] text-white border-y border-[#C59B38]/25">
      <Ambient3DLuxeCanvas variant="dark" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-[320px] rounded-full bg-[#C59B38]/10 blur-3xl" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C59B38] bg-white/5 px-4 py-1.5 rounded-full border border-[#C59B38]/40">
            <CssSparkle size={10} /> Zovi AI Look Advisor
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-4">
            Your face, your outfit, <span className="text-[#C59B38] italic">your perfect bridal look</span>
          </h2>
          <p className="text-sm text-white/65 mt-3 max-w-2xl mx-auto">
            Take or upload a selfie. We measure your real skin depth and undertone, pair it with your lehenga and jewellery,
            then recommend the shades, finish and package.
          </p>
          <p className="text-[11px] text-white/45 mt-2">
            Colour analysis runs on your device. Your photo is never uploaded or stored.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Capture panel */}
          <div className="lg:col-span-5 rounded-3xl bg-white/[0.04] border border-[#C59B38]/30 p-4 sm:p-5">
            <div className="relative mx-auto w-full max-w-sm aspect-[3/4] rounded-[28px] overflow-hidden bg-black border border-white/10">
              {showVideo && (
                <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
              )}
              {showPhoto && <img src={photoUrl} alt="Your selfie used for colour analysis" className="absolute inset-0 w-full h-full object-cover" />}
              {!showVideo && !showPhoto && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 text-white/55">
                  <div className="w-16 h-16 rounded-full border border-dashed border-[#C59B38]/60 flex items-center justify-center text-[#C59B38] mb-3">
                    <CssSparkle size={22} />
                  </div>
                  <p className="text-xs">Use soft daylight, no filters, and keep your face in the oval.</p>
                </div>
              )}

              {/* Face guide */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[56%] h-[62%] -mt-6 rounded-[50%] border-2 border-dashed border-[#C59B38]/70" />
              </div>

              {/* Scan overlay */}
              {phase === 'scanning' && (
                <>
                  <div className="ai-scanline pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-[#C59B38]/35 to-transparent" />
                  <div className="absolute inset-0 bg-black/30" />
                </>
              )}
              {effectiveSkin && phase !== 'input' && (
                <div className="absolute bottom-3 left-3 right-3 rounded-2xl glass-dark px-3 py-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full border border-white/40 shrink-0" style={{ background: skin && !useManual ? skin.hex : effectiveSkin.depth.hex }} />
                  <div className="text-[11px] leading-tight">
                    <div className="font-semibold text-white">{effectiveSkin.depth.label}</div>
                    <div className="text-white/60">{effectiveSkin.undertone.label}</div>
                  </div>
                </div>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={onFile} aria-label="Upload a selfie" />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {cameraOn ? (
                <>
                  <button type="button" onClick={snap} className="btn-shimmer px-5 py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer">
                    Capture
                  </button>
                  <button type="button" onClick={stopCamera} className={chip(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button type="button" onClick={startCamera} className="btn-shimmer px-5 py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer">
                    {photoUrl ? 'Retake with camera' : 'Open camera'}
                  </button>
                  <button type="button" onClick={() => fileRef.current?.click()} className={chip(false)}>
                    Upload photo
                  </button>
                </>
              )}
            </div>

            {photoMsg && <p role="status" className="mt-3 text-[11px] text-[#C59B38] text-center">{photoMsg}</p>}

            {skin && !useManual && (
              <div className="mt-3 text-[11px] text-white/60 text-center">
                Detected: <strong className="text-white">{skin.depth.label}</strong> · {skin.undertone.label} · photo quality {skin.quality}
              </div>
            )}

            <div className="mt-4 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setUseManual((m) => !m)}
                className="w-full text-[11px] font-semibold text-white/70 hover:text-[#C59B38] cursor-pointer"
                aria-expanded={useManual || !skin}
              >
                {useManual || !skin ? '▾' : '▸'} {skin ? 'Override with my own skin tone' : 'No photo? Choose your skin tone'}
              </button>
              {(useManual || !skin) && (
                <div className="mt-3 space-y-3">
                  <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Skin depth">
                    {SKIN_DEPTHS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        role="radio"
                        aria-checked={manual.depth === d.id}
                        aria-label={d.label}
                        title={d.label}
                        onClick={() => {
                          setManual((m) => ({ ...m, depth: d.id }));
                          setUseManual(true);
                        }}
                        className={`w-9 h-9 rounded-full border-2 cursor-pointer transition ${manual.depth === d.id ? 'border-[#C59B38] scale-110' : 'border-white/20'}`}
                        style={{ background: d.hex }}
                      />
                    ))}
                  </div>
                  <div className="flex justify-center gap-2">
                    {[['warm', 'Warm'], ['neutral', 'Neutral'], ['cool', 'Cool']].map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setManual((m) => ({ ...m, tone: id }));
                          setUseManual(true);
                        }}
                        className={chip(manual.tone === id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-7">
            {phase === 'input' && (
              <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-5 sm:p-6 space-y-5">
                <div>
                  <Label n={1}>Who is it for?</Label>
                  <div className="flex flex-wrap gap-2">
                    {EVENTS.map((e) => (
                      <button key={e.id} type="button" onClick={() => setInputs({ ...inputs, eventType: e.id })} className={chip(inputs.eventType === e.id)}>
                        {e.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label n={2}>Outfit colour</Label>
                  <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Outfit colour">
                    {OUTFITS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        role="radio"
                        aria-checked={inputs.outfit === o.id}
                        onClick={() => setInputs({ ...inputs, outfit: o.id })}
                        className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer transition ${
                          inputs.outfit === o.id ? 'border-[#C59B38] bg-white/10 text-white' : 'border-white/15 text-white/70 hover:border-[#C59B38]'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full border border-white/30" style={{ background: o.hex }} />
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label n={3}>Jewellery style</Label>
                  <div className="flex flex-wrap gap-2">
                    {JEWELLERY.map((j) => (
                      <button key={j} type="button" onClick={() => setInputs({ ...inputs, jewellery: j })} className={chip(inputs.jewellery === j)}>
                        {j}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label n={4}>Function details</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => setInputs({ ...inputs, outdoor: !inputs.outdoor })} className={chip(inputs.outdoor)} aria-pressed={inputs.outdoor}>
                      Outdoor / daytime
                    </button>
                    <button type="button" onClick={() => setInputs({ ...inputs, evening: !inputs.evening })} className={chip(inputs.evening)} aria-pressed={inputs.evening}>
                      Evening function
                    </button>
                    <label className="flex items-center gap-2 text-xs text-white/70 ml-1">
                      Wear time
                      <select
                        value={inputs.hours}
                        onChange={(e) => setInputs({ ...inputs, hours: Number(e.target.value) })}
                        className="bg-black/50 border border-white/15 rounded-lg px-2 py-1.5 text-white"
                      >
                        {[4, 6, 8, 10, 12, 14].map((h) => (
                          <option key={h} value={h}>
                            {h} hours
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <Label n={5}>Finish</Label>
                    <div className="flex flex-wrap gap-2">
                      {[['auto', 'Let AI decide'], ['hd', 'HD'], ['airbrush', 'Airbrush']].map(([id, label]) => (
                        <button key={id} type="button" onClick={() => setInputs({ ...inputs, finishPref: id })} className={chip(inputs.finishPref === id)}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label n={6}>Budget</Label>
                    <div className="flex flex-wrap gap-2">
                      {BUDGETS.map((b) => (
                        <button key={b} type="button" onClick={() => setInputs({ ...inputs, budget: b })} className={chip(inputs.budget === b)}>
                          ₹{(b / 1000).toFixed(0)}k
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button type="button" onClick={analyse} className="btn-shimmer w-full py-3.5 rounded-full bg-[#C59B38] text-[#111111] font-bold text-sm tracking-wide cursor-pointer">
                  {skin && !useManual ? 'Analyse my look' : 'Get my look from selected skin tone'}
                </button>
              </div>
            )}

            {phase === 'scanning' && (
              <div className="rounded-3xl bg-white/[0.04] border border-[#C59B38]/40 p-6 sm:p-8" aria-live="polite">
                <h3 className="font-display text-xl font-bold text-[#C59B38]">Analysing your look…</h3>
                <ul className="mt-5 space-y-3">
                  {SCAN_STEPS.map((s, i) => (
                    <li key={s} className={`flex items-center gap-3 text-sm transition ${i < scanStep ? 'text-white' : i === scanStep ? 'text-[#C59B38]' : 'text-white/30'}`}>
                      <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${i < scanStep ? 'bg-[#C59B38] border-[#C59B38] text-[#111111]' : 'border-white/25'}`}>
                        {i < scanStep ? '✓' : ''}
                      </span>
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[#C59B38] transition-all duration-500" style={{ width: `${(scanStep / SCAN_STEPS.length) * 100}%` }} />
                </div>
              </div>
            )}

            {phase === 'result' && result && (
              <div className="rounded-3xl bg-white/[0.04] border border-[#C59B38]/40 p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">Your AI-matched look</div>
                    <h3 className="font-display text-2xl font-bold">{result.packageName}</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-white/55 uppercase">Starting</div>
                    <div className="font-display text-2xl font-bold text-[#C59B38]">₹{result.price.toLocaleString('en-IN')}</div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-black/30 border border-white/10 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-white/50">Base</div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-full border border-white/30" style={{ background: result.base.hex }} />
                      <span className="text-xs font-semibold">{result.base.label}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/30 border border-white/10 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-white/50">Lip</div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-full border border-white/30" style={{ background: result.lip.hex }} />
                      <span className="text-xs font-semibold">{result.lip.name}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/30 border border-white/10 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-white/50">Eyes</div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span className="flex -space-x-2">
                        {result.eyes.hexes.map((h) => (
                          <span key={h} className="w-8 h-8 rounded-full border border-white/30" style={{ background: h }} />
                        ))}
                      </span>
                      <span className="text-xs font-semibold leading-tight">{result.eyes.name}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-[0.16em] text-[#C59B38] font-bold mb-2">Why this look</div>
                  <ul className="space-y-2">
                    {result.reasons.map((r) => (
                      <li key={r} className="flex gap-2.5 text-xs text-white/80 leading-relaxed">
                        <span className="text-[#C59B38] mt-0.5">◆</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-[#C59B38]/10 border border-[#C59B38]/35 p-3.5">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-[#C59B38] font-bold mb-1.5">Stylist tips</div>
                  <ul className="space-y-1 text-xs text-white/75">
                    {result.tips.map((t) => (
                      <li key={t}>• {t}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onBookLook({
                        packageName: result.packageName,
                        price: result.price,
                        lehenga: OUTFITS.find((o) => o.id === inputs.outfit)?.label.split(' ')[0] || 'Red',
                        jewellery: inputs.jewellery,
                        makeup: result.finish,
                      })
                    }
                    className="btn-shimmer flex-1 min-w-[180px] py-3 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
                  >
                    Book this look
                  </button>
                  <a href={waLink(summary)} target="_blank" rel="noreferrer" className={`${chip(false)} text-center`}>
                    Send to our team on WhatsApp
                  </a>
                  <button type="button" onClick={reset} className={chip(false)}>
                    Start over
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
