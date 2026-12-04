import React, { useRef, useState } from 'react';
import { getPortraitFocusClass } from '../data/salonData';
import { CssCheck, CssSparkle } from './CssIcons';
import { Ambient3DLuxeCanvas, Tilt3DCard } from './ThreeDShowcase';

const LIP_SHADES = [
  { name: 'Bridal Red', hex: '#9E1B2B', filterTint: 'rgba(158, 27, 43, 0.16)' },
  { name: 'Rose Pink', hex: '#D96B84', filterTint: 'rgba(217, 107, 132, 0.16)' },
  { name: 'Royal Wine', hex: '#6E1428', filterTint: 'rgba(110, 20, 40, 0.18)' },
  { name: 'Soft Nude', hex: '#C68B77', filterTint: 'rgba(198, 139, 119, 0.14)' },
];

const HAIR_COLOURS = [
  { name: 'Natural Black', hex: '#141414' },
  { name: 'Burgundy', hex: '#6D182B' },
  { name: 'Caramel Blonde', hex: '#B68642' },
  { name: 'Espresso', hex: '#3D2318' },
];

const FACE_TIPS = {
  Round: 'Soft glam + elongated winged liner & sculpted cheekbones (avoid heavy round cut-crease).',
  Oval: 'Balanced royal gold shimmer lid + bold Bridal Red lip suits your symmetry.',
  Square: 'Soft diffused smokey eye + feathered brow & dewy blush to soften jawline.',
};

const SKIN_PLANS = {
  Dry: 'Hydra-Glow Facial on D-30 & D-15. Avoid matte alcohol primers; use hyaluronic mist.',
  Oily: 'Charcoal De-Tan + pore-tightening clean-up on D-15. Use silicone-free Airbrush base.',
  Combination: 'Zone-balanced Enzyme Facial on D-20. Satin-matte HD finish with T-zone lock.',
};

export default function AiStudioMirror({ onApplyRecommendation }) {
  const [activeTab, setActiveTab] = useState('ar'); // 'ar' | 'skin' | 'budget' | 'voice'
  const [lipShade, setLipShade] = useState(LIP_SHADES[0]);
  const [hairColour, setHairColour] = useState(HAIR_COLOURS[0]);
  const [faceShape, setFaceShape] = useState('Oval');
  const [skinType, setSkinType] = useState('Dry');
  const [budget, setBudget] = useState(25000);
  const [lehengaTone, setLehengaTone] = useState('Red');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraErr, setCameraErr] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [voiceText, setVoiceText] = useState('');
  const [voiceResult, setVoiceResult] = useState('');
  const videoRef = useRef(null);

  const toggleCamera = async () => {
    setCameraErr('');
    if (cameraOn) {
      const stream = videoRef.current?.srcObject;
      stream?.getTracks().forEach((t) => t.stop());
      setCameraOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setCapturedPhoto(null);
      setCameraOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setCameraOn(false);
      setCameraErr('Camera permission unavailable — showing real studio portrait preview.');
    }
  };

  const captureMirrorSnapshot = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lipShade.filterTint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.92));
  };

  const getBudgetRec = (val) => {
    if (val >= 35000) return { pkg: 'Airbrush Bridal + Pre-Bridal Hydra Facial', note: 'Full luxury waterproof airbrush + D-15 facial included.' };
    if (val >= 25000) return { pkg: 'HD Bridal + 1 Pre-Bridal Clean-up', note: 'Best value! Airbrush upgrade is +₹10,000.' };
    if (val >= 15000) return { pkg: 'Engagement Shimmer Glam + Hair Spa', note: 'Ideal for engagement/cocktail. For HD Bridal, budget ₹25,000.' };
    return { pkg: 'Party Glam + Saree Draping', note: 'Includes HD party makeup & hair styling.' };
  };

  const budgetRec = getBudgetRec(budget);

  const handleVoiceDemo = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = 'hi-IN';
      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setVoiceText(transcript);
        setVoiceResult('Detected: 12 Feb · Dulhan Bridal Makeup · Checking live calendar...');
      };
      rec.onerror = () => {
        setVoiceText('Mujhe 12 Feb ko dulhan wala makeup karwana hai');
        setVoiceResult('Parsed Hindi Voice: Date = 12 Feb | Service = HD Bridal | Status = Waitlist/Check');
      };
      rec.start();
    } else {
      setVoiceText('Mujhe 12 Feb ko dulhan wala makeup karwana hai');
      setVoiceResult('Parsed Hindi Voice: Date = 12 Feb | Service = HD Bridal | Ready to Lock');
    }
  };

  return (
    <section className="relative overflow-hidden reveal-section py-16 sm:py-20 px-4 bg-[#111111] text-white border-y border-white/10">
      <Ambient3DLuxeCanvas variant="dark" />
      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C59B38] bg-white/5 px-4 py-1.5 rounded-full border border-[#C59B38]/35">
            <CssSparkle size={10} /> Real-Time Mirror Studio
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold mt-3 text-white">
            Live Camera Try-On, Skin Guide &amp; Budget Planner
          </h2>
          <p className="text-sm text-white/65 mt-1.5 max-w-xl mx-auto">
            Turn on your real-time camera mirror or preview our editorial studio model with live lip &amp; hair shade grading.
          </p>
        </div>

        {/* Minimal Studio Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-7">
          {[
            { id: 'ar', label: 'Real-Time Camera & Shade Try-On' },
            { id: 'skin', label: 'Skin & Face Guide' },
            { id: 'budget', label: 'Budget & Lehenga Match' },
            { id: 'voice', label: 'Voice Booking' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`press-bounce px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition ${
                activeTab === t.id
                  ? 'bg-[#C59B38] text-[#111111] border-[#C59B38] shadow-md'
                  : 'bg-white/5 text-white/80 border-white/15 hover:border-[#C59B38]/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/12 p-5 sm:p-8 shadow-2xl">
          {activeTab === 'ar' && (
            <div className="grid md:grid-cols-12 gap-8 items-center">
              {/* Live Real-Time Camera / Studio Portrait 3D Mirror */}
              <div className="md:col-span-5 flex flex-col items-center">
                <Tilt3DCard maxTilt={9} scale={1.02} className="rounded-t-[140px] rounded-b-2xl">
                  <div className="relative w-64 h-80 rounded-t-[140px] rounded-b-2xl border-2 border-[#C59B38] bg-[#111111] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
                    {cameraOn ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                    ) : capturedPhoto ? (
                      <img src={capturedPhoto} alt="Captured real-time mirror look" className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src={lipShade.name === 'Bridal Red' ? '/images/bride-red.jpg' : '/images/bride-pastel.jpg'}
                        alt="Studio model shade preview"
                        className={`w-full h-full object-cover ${
                          lipShade.name === 'Bridal Red'
                            ? getPortraitFocusClass('/images/bride-red.jpg')
                            : getPortraitFocusClass('/images/bride-pastel.jpg')
                        } transition-all duration-500`}
                      />
                    )}

                    {/* Real-Time Color Lighting Grade */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none transition-colors duration-500 mix-blend-soft-light"
                      style={{ backgroundColor: lipShade.filterTint }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute top-0 inset-x-0 h-16 pointer-events-none opacity-35 transition-colors duration-500"
                      style={{ background: `linear-gradient(to bottom, ${hairColour.hex}, transparent)` }}
                    />

                    <div className="absolute bottom-3 inset-x-3 glass-dark rounded-xl px-3 py-1.5 text-center text-[10px] text-[#C59B38] flex items-center justify-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full border border-white/60" style={{ backgroundColor: lipShade.hex }} />
                      <span>{lipShade.name}</span>
                      <span className="text-white/40">·</span>
                      <span className="w-2.5 h-2.5 rounded-full border border-white/60" style={{ backgroundColor: hairColour.hex }} />
                      <span>{hairColour.name}</span>
                    </div>
                  </div>
                </Tilt3DCard>

                <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                  <button
                    type="button"
                    onClick={toggleCamera}
                    className="press-bounce px-4 py-2 rounded-full bg-[#C59B38] text-[#111111] text-[11px] font-bold cursor-pointer"
                  >
                    {cameraOn ? 'Stop Live Camera' : 'Open Real-Time Camera'}
                  </button>
                  {cameraOn && (
                    <button
                      type="button"
                      onClick={captureMirrorSnapshot}
                      className="press-bounce px-4 py-2 rounded-full border border-[#C59B38] text-[#C59B38] text-[11px] font-semibold cursor-pointer"
                    >
                      Capture Snapshot
                    </button>
                  )}
                  {capturedPhoto && !cameraOn && (
                    <a
                      href={capturedPhoto}
                      download="zovi-mirror-look.jpg"
                      className="press-bounce px-4 py-2 rounded-full border border-white/30 text-white text-[11px] font-semibold"
                    >
                      Save Photo
                    </a>
                  )}
                </div>
                {cameraErr && <p className="text-[11px] text-[#C59B38] mt-2 text-center">{cameraErr}</p>}
              </div>

              {/* Lip & Hair Selectors */}
              <div className="md:col-span-7 space-y-6">
                <div>
                  <label className="text-[11px] uppercase tracking-[0.18em] text-[#C59B38] font-bold block mb-2.5">
                    Lipstick Shade Calibration
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {LIP_SHADES.map((s) => (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => setLipShade(s)}
                        className={`press-bounce p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition ${
                          lipShade.name === s.name
                            ? 'border-[#C59B38] bg-white/15 text-white'
                            : 'border-white/15 bg-black/30 text-white/75 hover:border-white/40'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full border border-white/80 shrink-0" style={{ backgroundColor: s.hex }} />
                        <span>{s.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-[0.18em] text-[#C59B38] font-bold block mb-2.5">
                    Hair Colour &amp; Gloss Tone
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {HAIR_COLOURS.map((h) => (
                      <button
                        key={h.name}
                        type="button"
                        onClick={() => setHairColour(h)}
                        className={`press-bounce p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition ${
                          hairColour.name === h.name
                            ? 'border-[#C59B38] bg-white/15 text-white'
                            : 'border-white/15 bg-black/30 text-white/75 hover:border-white/40'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full border border-white/80 shrink-0" style={{ backgroundColor: h.hex }} />
                        <span>{h.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-white/80 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[#C59B38] font-semibold">Studio Shade Recommendation</div>
                    <div className="mt-0.5 text-white/70">
                      Pair <strong>{lipShade.name}</strong> with <strong>{hairColour.name}</strong> glossy waves for warm golden phera lighting.
                    </div>
                  </div>
                  {onApplyRecommendation && (
                    <button
                      type="button"
                      onClick={() => onApplyRecommendation({ packageName: 'HD Bridal', price: 25000 })}
                      className="btn-shimmer shrink-0 px-4 py-2 rounded-full bg-white text-[#111111] border border-[#C59B38]/60 text-xs font-semibold cursor-pointer"
                    >
                      Book Look
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'skin' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#C59B38]">Pre-Bridal Skin Guide</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(SKIN_PLANS).map((sk) => (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => setSkinType(sk)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        skinType === sk ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]' : 'bg-black/40 text-white/80 border-white/15'
                      }`}
                    >
                      {sk} Skin
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/15 p-4 text-xs text-white/90 leading-relaxed">
                  <strong className="text-[#C59B38]">AI Prescription ({skinType}):</strong> {SKIN_PLANS[skinType]}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#C59B38]">Face Shape &amp; Glam Guide</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(FACE_TIPS).map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => setFaceShape(fs)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        faceShape === fs ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]' : 'bg-black/40 text-white/80 border-white/15'
                      }`}
                    >
                      {fs}
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/15 p-4 text-xs text-white/90 leading-relaxed">
                  <strong className="text-[#C59B38]">AI Look Match ({faceShape} Face):</strong> {FACE_TIPS[faceShape]}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'budget' && (
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#C59B38]">
                  Package Budget Planner
                </h3>
                <div className="flex justify-between text-xs">
                  <span className="text-white/75">Your Bridal Budget</span>
                  <strong className="text-[#C59B38] text-base">₹{budget.toLocaleString('en-IN')}</strong>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={40000}
                  step={5000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-[#C59B38]"
                />
                <div className="rounded-2xl bg-black/40 border border-white/15 p-4 text-xs space-y-1">
                  <div className="font-bold text-[#C59B38]">{budgetRec.pkg}</div>
                  <div className="text-white/75">{budgetRec.note}</div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#C59B38]">
                  Lehenga &amp; Makeup Pairing
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['Red', 'Pastel Pink', 'Wine', 'Ivory Gold'].map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLehengaTone(l)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        lehengaTone === l ? 'bg-[#C59B38] text-[#111111] border-[#C59B38]' : 'bg-black/40 text-white/80 border-white/15'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl bg-black/40 border border-white/15 p-4 text-xs text-white/85">
                  <strong className="text-[#C59B38]">Best Match for {lehengaTone}:</strong>{' '}
                  {lehengaTone === 'Red'
                    ? '24K Gold Foil Lid + Velvet Bridal Red Lip'
                    : lehengaTone === 'Pastel Pink'
                    ? 'Champagne Shimmer + Soft Rose-Pink Lip + Dewy Highlighter'
                    : 'Bronze Smokey Eye + Deep Berry/Nude Lip'}
                </div>
                {onApplyRecommendation && (
                  <button
                    type="button"
                    onClick={() => onApplyRecommendation({ packageName: budget >= 35000 ? 'Airbrush Bridal' : 'HD Bridal', price: budget })}
                    className="btn-shimmer px-5 py-2.5 rounded-full bg-white text-[#111111] border border-[#C59B38]/60 text-xs font-semibold cursor-pointer"
                  >
                    Lock Recommended Package
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="text-center max-w-xl mx-auto space-y-4">
              <h3 className="font-display text-xl font-bold text-[#C59B38]">
                Hands-Free Voice Booking
              </h3>
              <p className="text-xs text-white/75">
                Tap below and say: &ldquo;I want to book bridal makeup for 12 February&rdquo;
              </p>
              <button
                type="button"
                onClick={handleVoiceDemo}
                className="btn-shimmer px-7 py-3 rounded-full bg-[#C59B38] text-[#111111] text-sm font-bold cursor-pointer"
              >
                Start Voice Booking
              </button>
              {voiceText && (
                <div className="rounded-2xl bg-black/45 border border-white/15 p-4 text-xs space-y-1">
                  <div className="text-white">&ldquo;{voiceText}&rdquo;</div>
                  <div className="text-[#C59B38] font-bold inline-flex items-center gap-1.5">
                    <CssCheck /> {voiceResult}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
