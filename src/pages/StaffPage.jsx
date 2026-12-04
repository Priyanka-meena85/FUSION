import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import { CssCheck, CssClock, CssCrown, CssPin } from '../components/CssIcons';

const STAFF_ROSTER = ['Riya Sen', 'Neha Kapoor', 'Kavita Joshi', 'Arjun Mehta'];

const INITIAL_ASSIGNMENTS = [
  {
    id: 1,
    artist: 'Riya Sen',
    bride: 'Ananya Rathore',
    date: '2026-02-12',
    shift: 'Morning (5:30 AM Reporting)',
    city: 'Jaipur · Rambagh Road Venue',
    packageName: 'HD Royal Bridal',
    prep: 'Deep Red Velvet Lehenga · Kundan Choker · Hazel Lens · 24" Extension',
    patchSigned: true,
    dispatchStatus: 'Scheduled',
  },
  {
    id: 2,
    artist: 'Riya Sen',
    bride: 'Priya Sharma',
    date: '2026-02-14',
    shift: 'Morning (5:30 AM Reporting)',
    city: 'Ajmer · Ana Sagar Link Road',
    packageName: 'Airbrush Bridal',
    prep: 'Maroon Zardosi · Kundan & Polki · Silicone-free Temptu Mist',
    patchSigned: true,
    dispatchStatus: 'Scheduled',
  },
  {
    id: 3,
    artist: 'Neha Kapoor',
    bride: 'Meera Jain',
    date: '2026-02-05',
    shift: 'Evening (4:00 PM Reporting)',
    city: 'Ajmer · Fusion White Atelier',
    packageName: 'Pastel Engagement',
    prep: 'Blush Pastel Gown · Polki Drop · Dewy Glass Skin',
    patchSigned: true,
    dispatchStatus: 'Completed',
  },
  {
    id: 4,
    artist: 'Kavita Joshi',
    bride: 'Ananya Rathore',
    date: '2026-02-12',
    shift: 'Morning (6:00 AM Parallel)',
    city: 'Jaipur · Rambagh Road Venue',
    packageName: 'Double-Dupatta & Jadau Bun',
    prep: 'Fresh mogra gajra + Marwari double-dupatta safety pin lock',
    patchSigned: true,
    dispatchStatus: 'Scheduled',
  },
  {
    id: 5,
    artist: 'Arjun Mehta',
    bride: 'Rohan Mathur (Groom)',
    date: '2026-02-18',
    shift: 'Morning (8:00 AM Reporting)',
    city: 'Ajmer · Naka Madar Studio',
    packageName: 'Royal Groom Package',
    prep: 'Ivory Sherwani · Matte HD Skin + Beard Sculpt + Safa Sync',
    patchSigned: true,
    dispatchStatus: 'Scheduled',
  },
];

export default function StaffPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [activeArtist, setActiveArtist] = useState('Riya Sen');
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);

  const handleStaffLogin = (e) => {
    e.preventDefault();
    if (pin.trim() === '1010' || pin.trim() === '2026') {
      setUnlocked(true);
      setErr('');
    } else {
      setErr('Enter Staff PIN (1010) or Owner PIN (2026), or use Demo Staff Access.');
    }
  };

  const cycleDispatch = (id) => {
    const order = ['Scheduled', 'On the Way (ETA 20m)', 'Arrived at Venue', 'Completed'];
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const idx = order.indexOf(a.dispatchStatus);
        const next = order[(idx + 1) % order.length];
        return { ...a, dispatchStatus: next };
      })
    );
  };

  if (!unlocked) {
    return (
      <div className="min-h-[80vh] bg-[#F5F5F7] flex items-center justify-center px-4 py-14">
        <form
          onSubmit={handleStaffLogin}
          className="w-full max-w-md rounded-3xl bg-white border border-[#111111]/10 p-7 text-center shadow-xl space-y-4"
        >
          <div className="w-12 h-12 mx-auto rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center">
            <CssCrown />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
              Fusion Artist &amp; Squad Portal
            </span>
            <h1 className="font-display text-2xl font-bold text-[#111111] mt-1">
              Staff Morning Dispatch View
            </h1>
            <p className="text-xs text-[#111111]/60 mt-1">
              View your assigned brides, saved outfit/jewellery prep notes &amp; update live arrival status.
            </p>
          </div>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Staff PIN (1010)"
            className="w-full text-center font-mono tracking-[0.3em] px-4 py-3 rounded-2xl bg-[#F5F5F7] border border-[#111111]/15 text-sm"
          />
          {err && <p className="text-xs text-[#C59B38] font-semibold">{err}</p>}
          <button
            type="submit"
            className="btn-shimmer w-full py-3 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer"
          >
            Sign In to Staff Dispatch
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(true)}
            className="press-bounce w-full py-2.5 rounded-full bg-[#F5F5F7] border border-[#C59B38]/50 text-[#111111] text-xs font-semibold cursor-pointer"
          >
            Open Demo Staff View (PIN: 1010)
          </button>
          <div className="text-[11px] text-[#111111]/55 pt-2">
            <Link to="/admin" className="text-[#111111] font-semibold underline decoration-[#C59B38]">
              Switch to Owner Admin CRM &rarr;
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const visible = assignments.filter((a) => a.artist === activeArtist);

  return (
    <div className="bg-[#F5F5F7] min-h-[80vh]">
      <PageHero
        eyebrow="Staff Morning Dispatch"
        title="Artist Schedule &"
        accentWord="Prep Notes"
        subtitle="Check your assigned wedding mornings, outfit & jewellery specs, and update live arrival ETA for your brides."
        image="/images/artist-riya.jpg"
        imageCaption={`Logged In: ${activeArtist}`}
      />

      <section className="py-12 px-4 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {STAFF_ROSTER.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setActiveArtist(name)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition ${
                  activeArtist === name
                    ? 'bg-[#111111] text-[#C59B38] border-[#111111]'
                    : 'bg-white text-[#111111]/75 border-[#111111]/10 hover:border-[#C59B38]'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="text-xs font-semibold text-[#111111]/55 underline cursor-pointer"
          >
            Lock Staff View
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {visible.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-white border border-[#111111]/10 p-6 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[#111111] border border-[#C59B38]/40">
                    {item.packageName}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#111111]">{item.date}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#111111]">{item.bride}</h3>
                <div className="text-xs text-[#111111]/60 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1"><CssClock /> {item.shift}</span>
                  <span className="inline-flex items-center gap-1"><CssPin /> {item.city}</span>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] border border-[#111111]/10 p-3 text-xs text-[#111111]/75">
                  <strong className="text-[#111111]">Prep Specs:</strong> {item.prep}
                </div>
                <div className="text-[11px] text-[#C59B38] font-semibold inline-flex items-center gap-1.5">
                  <CssCheck /> Digital Skin-Patch Consent Signed
                </div>
              </div>

              <div className="pt-3 border-t border-[#111111]/8 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-[#111111]/45 block text-[10px] uppercase">Live ETA Status</span>
                  <strong className="text-[#C59B38]">{item.dispatchStatus}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => cycleDispatch(item.id)}
                  className="btn-shimmer px-4 py-2 rounded-full bg-[#111111] hover:bg-[#111111]/90 border border-[#C59B38]/40 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Update Dispatch Status
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
