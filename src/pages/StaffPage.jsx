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
    city: 'Ajmer · Zovi Obsidian Atelier',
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
      <div className="min-h-[80vh] bg-[#070709] flex items-center justify-center px-4 py-14">
        <form
          onSubmit={handleStaffLogin}
          className="w-full max-w-md rounded-3xl bg-[#121215] border border-[#D9B56F]/40 p-7 text-center shadow-2xl space-y-4"
        >
          <div className="w-12 h-12 mx-auto rounded-full bg-[#070709] border border-[#D9B56F] text-[#D9B56F] flex items-center justify-center">
            <CssCrown />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9B56F] font-bold">
              Zovi Bridal &amp; Unisex Squad
            </span>
            <h1 className="font-display text-2xl font-bold text-[#F5F3EE] mt-1">
              Staff Morning Dispatch View
            </h1>
            <p className="text-xs text-[#F5F3EE]/60 mt-1">
              View your assigned brides, saved outfit/jewellery prep notes &amp; update live arrival status.
            </p>
          </div>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Staff PIN (1010)"
            className="w-full text-center font-mono tracking-[0.3em] px-4 py-3 rounded-2xl bg-[#070709] border border-white/15 text-[#D9B56F] text-sm focus:outline-none focus:border-[#D9B56F]"
          />
          {err && <p className="text-xs text-[#D9B56F] font-semibold">{err}</p>}
          <button
            type="submit"
            className="btn-shimmer w-full py-3 rounded-full bg-[#D9B56F] text-[#070709] text-xs font-bold cursor-pointer"
          >
            Sign In to Staff Dispatch
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(true)}
            className="press-bounce w-full py-2.5 rounded-full bg-[#070709] border border-[#D9B56F]/50 text-[#F5F3EE] text-xs font-semibold cursor-pointer"
          >
            Open Demo Staff View (PIN: 1010)
          </button>
          <div className="text-[11px] text-[#F5F3EE]/55 pt-2">
            <Link to="/admin" className="text-[#F5F3EE] font-semibold underline decoration-[#D9B56F]">
              Switch to Owner Admin CRM &rarr;
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const visible = assignments.filter((a) => a.artist === activeArtist);

  return (
    <div className="bg-[#070709] text-[#F5F3EE] min-h-[80vh]">
      <PageHero
        eyebrow="Staff Morning Dispatch"
        title="Zovi Squad Schedule &"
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
                    ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                    : 'bg-[#121215] text-[#F5F3EE]/80 border-white/15 hover:border-[#D9B56F]'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="text-xs font-semibold text-[#F5F3EE]/60 hover:text-[#F5F3EE] underline cursor-pointer"
          >
            Lock Staff View
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {visible.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-[#121215] border border-white/10 p-6 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-[#070709] text-[#D9B56F] border border-[#D9B56F]/40">
                    {item.packageName}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#F5F3EE]">{item.date}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#F5F3EE]">{item.bride}</h3>
                <div className="text-xs text-[#F5F3EE]/65 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1"><CssClock /> {item.shift}</span>
                  <span className="inline-flex items-center gap-1"><CssPin /> {item.city}</span>
                </div>
                <div className="rounded-2xl bg-[#070709] border border-white/10 p-3 text-xs text-[#F5F3EE]/80">
                  <strong className="text-[#F5F3EE]">Prep Specs:</strong> {item.prep}
                </div>
                <div className="text-[11px] text-[#D9B56F] font-semibold inline-flex items-center gap-1.5">
                  <CssCheck /> Digital Skin-Patch Consent Signed
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-[#F5F3EE]/45 block text-[10px] uppercase">Live ETA Status</span>
                  <strong className="text-[#D9B56F]">{item.dispatchStatus}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => cycleDispatch(item.id)}
                  className="btn-shimmer px-4 py-2 rounded-full bg-[#F5F3EE] hover:bg-[#D9B56F] border border-[#D9B56F]/40 text-[#070709] text-xs font-bold cursor-pointer transition-colors"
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
