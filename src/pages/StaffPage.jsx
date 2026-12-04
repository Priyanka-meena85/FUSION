import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import { CssCheck, CssClock, CssCrown, CssPin } from '../components/CssIcons';
import { isoDateFromToday } from '../data/salonData';
import { safeJsonFetch } from '../utils/api';
import { useSettings } from '../context/SettingsContext';

// Sample data, shown only in the offline demo view (no server).
const DEMO_ASSIGNMENTS = [
  {
    id: 1,
    artist: 'Riya Sen',
    bride: 'Ananya Rathore',
    date: isoDateFromToday(9),
    shift: 'Morning (5:30 AM Reporting)',
    city: 'Jaipur · Rambagh Road Venue',
    packageName: 'HD Royal Bridal',
    prep: 'Deep Red Velvet Lehenga · Kundan Choker · Hazel Lens · 24" Extension',
    dispatchStatus: 'Scheduled',
  },
  {
    id: 2,
    artist: 'Riya Sen',
    bride: 'Priya Sharma',
    date: isoDateFromToday(11),
    shift: 'Morning (5:30 AM Reporting)',
    city: 'Ajmer · Ana Sagar Link Road',
    packageName: 'Airbrush Bridal',
    prep: 'Maroon Zardosi · Kundan & Polki · Silicone-free Temptu Mist',
    dispatchStatus: 'Scheduled',
  },
];

const DISPATCH_ORDER = ['Scheduled', 'On the Way (ETA 20m)', 'Arrived at Venue', 'Completed'];

const fieldCls =
  'w-full px-4 py-3 rounded-2xl bg-[#F5F5F7] border border-[#111111]/15 text-sm focus:outline-none focus:border-[#C59B38]';

function normalize(a) {
  return {
    id: a.id,
    bride: a.customer_name ?? a.bride,
    date: a.event_date ?? a.date,
    shift: a.shift || '',
    city: a.city,
    packageName: a.package_name ?? a.packageName,
    prep:
      a.prep ||
      [a.lehenga_colour && `${a.lehenga_colour} lehenga`, a.jewellery && `${a.jewellery} jewellery`, a.makeup_type]
        .filter(Boolean)
        .join(' · ') ||
      'No prep notes yet',
    phone: a.phone,
    status: a.status,
    dispatchStatus: a.dispatch_status ?? a.dispatchStatus ?? 'Scheduled',
  };
}

export default function StaffPage() {
  const { settings } = useSettings();
  const [phase, setPhase] = useState('checking'); // checking | auth | dashboard
  const [mode, setMode] = useState('signin'); // signin | signup
  const [apiUp, setApiUp] = useState(true);
  const [demo, setDemo] = useState(false);
  const [staff, setStaff] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [form, setForm] = useState({ name: '', username: '', phone: '', secret: '' });
  const [notice, setNotice] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  const loadAssignments = useCallback(async () => {
    const { res, data } = await safeJsonFetch('/api/staff/assignments');
    if (res.status === 401) {
      setPhase('auth');
      setStaff(null);
      return;
    }
    if (!res.ok) throw new Error(data?.error || 'Could not load assignments.');
    setStaff(data.staff);
    setAssignments(data.assignments.map(normalize));
    setPhase('dashboard');
  }, []);

  useEffect(() => {
    safeJsonFetch('/api/staff/session')
      .then(({ res }) => (res.ok ? loadAssignments() : setPhase('auth')))
      .catch(() => {
        setApiUp(false);
        setPhase('auth');
      });
  }, [loadAssignments]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice({ kind: '', text: '' });
    try {
      const isSignup = mode === 'signup';
      const body = isSignup
        ? { name: form.name, username: form.username, phone: form.phone, secret: form.secret }
        : { username: form.username, secret: form.secret };
      const { res, data } = await safeJsonFetch(isSignup ? '/api/staff/signup' : '/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setNotice({ kind: 'error', text: data?.error || 'Something went wrong.' });
        return;
      }
      if (isSignup) {
        setNotice({ kind: 'ok', text: data.message });
        setMode('signin');
        setForm({ name: '', username: form.username, phone: '', secret: '' });
        return;
      }
      setForm({ name: '', username: '', phone: '', secret: '' });
      await loadAssignments();
    } catch {
      setApiUp(false);
      setNotice({ kind: 'error', text: 'Cannot reach the server. Try again shortly.' });
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    if (!demo) await safeJsonFetch('/api/staff/logout', { method: 'POST' }).catch(() => {});
    setDemo(false);
    setStaff(null);
    setAssignments([]);
    setNotice({ kind: '', text: '' });
    setPhase('auth');
  };

  const cycleDispatch = async (item) => {
    const next = DISPATCH_ORDER[(DISPATCH_ORDER.indexOf(item.dispatchStatus) + 1) % DISPATCH_ORDER.length];
    if (!demo) {
      try {
        const { res, data } = await safeJsonFetch(`/api/staff/assignments/${item.id}/dispatch`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: next }),
        });
        if (!res.ok) {
          setNotice({ kind: 'error', text: data?.error || 'Could not update status.' });
          return;
        }
      } catch {
        setNotice({ kind: 'error', text: 'Cannot reach the server.' });
        return;
      }
    }
    setAssignments((prev) => prev.map((a) => (a.id === item.id ? { ...a, dispatchStatus: next } : a)));
  };

  const openDemo = () => {
    setDemo(true);
    setStaff({ name: 'Riya Sen (demo)', artist_name: 'Riya Sen' });
    setAssignments(DEMO_ASSIGNMENTS.map(normalize));
    setPhase('dashboard');
  };

  if (phase === 'checking') {
    return (
      <div className="min-h-[70vh] bg-[#0B0B0D] text-white flex items-center justify-center">
        <p className="text-xs uppercase tracking-widest text-[#C59B38]">Checking session…</p>
      </div>
    );
  }

  if (phase === 'auth') {
    const isSignup = mode === 'signup';
    const signupOpen = settings.staffSignupOpen !== false;
    return (
      <div className="min-h-[80vh] bg-[#0B0B0D] flex items-center justify-center px-4 py-14">
        <form
          onSubmit={submit}
          className="w-full max-w-md rounded-3xl bg-white border border-[#C59B38]/40 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.6)] space-y-4"
        >
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#111111] text-[#C59B38] flex items-center justify-center">
              <CssCrown />
            </div>
            <span className="block mt-3 text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">
              Zovi Artist &amp; Squad Portal
            </span>
            <h1 className="font-display text-2xl font-bold text-[#111111] mt-1">
              {isSignup ? 'Request a staff account' : 'Staff sign-in'}
            </h1>
            <p className="text-xs text-[#111111]/60 mt-1">
              {isSignup
                ? 'The owner approves new accounts before you can sign in.'
                : 'See your assigned brides, prep notes and update live arrival status.'}
            </p>
          </div>

          {signupOpen && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F5F5F7] border border-[#111111]/10 text-xs font-semibold">
              {[
                ['signin', 'Sign in'],
                ['signup', 'Request account'],
              ].map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setNotice({ kind: '', text: '' });
                  }}
                  className={`py-2 rounded-full cursor-pointer transition ${
                    mode === m ? 'bg-[#111111] text-[#C59B38]' : 'text-[#111111]/60'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {isSignup && (
            <>
              <input
                className={fieldCls}
                placeholder="Full name"
                aria-label="Full name"
                autoComplete="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className={fieldCls}
                placeholder="Phone number"
                aria-label="Phone number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </>
          )}
          <input
            className={fieldCls}
            placeholder="Username"
            aria-label="Username"
            autoComplete="username"
            required
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          <input
            className={fieldCls}
            placeholder={isSignup ? 'Create password (min 6 characters)' : 'Password'}
            aria-label="Password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
            value={form.secret}
            onChange={(e) => setForm({ ...form, secret: e.target.value })}
          />

          {notice.text && (
            <p
              role="status"
              className={`text-xs font-semibold ${notice.kind === 'ok' ? 'text-emerald-700' : 'text-[#B3261E]'}`}
            >
              {notice.text}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || !apiUp}
            className="btn-shimmer w-full py-3 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Please wait…' : isSignup ? 'Send request' : 'Sign in'}
          </button>

          {!apiUp && (
            <button
              type="button"
              onClick={openDemo}
              className="press-bounce w-full py-2.5 rounded-full bg-[#F5F5F7] border border-[#C59B38]/50 text-[#111111] text-xs font-semibold cursor-pointer"
            >
              Server offline — open demo view (sample data)
            </button>
          )}

          <div className="text-center text-[11px] text-[#111111]/55 pt-1">
            <Link to="/admin" className="text-[#111111] font-semibold underline decoration-[#C59B38]">
              Owner sign-in &rarr;
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F5F7] min-h-[80vh]">
      <PageHero
        eyebrow="Staff Morning Dispatch"
        title="Artist Schedule &"
        accentWord="Prep Notes"
        subtitle="Check your assigned wedding mornings, outfit & jewellery specs, and update live arrival ETA for your brides."
        image="/images/artist-riya.jpg"
        imageCaption={`Signed in: ${staff?.name || ''}`}
      />

      <section className="py-12 px-4 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[#111111]/70">
            Showing bookings assigned to <strong className="text-[#111111]">{staff?.artist_name}</strong>
            {demo && <span className="ml-2 text-[11px] font-bold text-[#C59B38]">DEMO · SAMPLE DATA</span>}
          </div>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-full border border-[#111111]/20 text-xs font-semibold text-[#111111] hover:border-[#C59B38] cursor-pointer"
          >
            Sign out
          </button>
        </div>

        {notice.text && (
          <p role="status" className="text-xs font-semibold text-[#B3261E]">
            {notice.text}
          </p>
        )}

        {assignments.length === 0 && (
          <div className="rounded-3xl bg-white border border-[#111111]/10 p-8 text-center text-sm text-[#111111]/60">
            No upcoming bookings are assigned to you yet.
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-5">
          {assignments.map((item) => (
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
                  {item.shift && (
                    <span className="inline-flex items-center gap-1">
                      <CssClock /> {item.shift}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <CssPin /> {item.city}
                  </span>
                  {item.phone && (
                    <a href={`tel:${item.phone}`} className="underline decoration-[#C59B38]">
                      {item.phone}
                    </a>
                  )}
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] border border-[#111111]/10 p-3 text-xs text-[#111111]/75">
                  <strong className="text-[#111111]">Prep Specs:</strong> {item.prep}
                </div>
                {item.status === 'hold' ? (
                  <div className="text-[11px] text-[#B3261E] font-semibold">Advance pending (48-hr hold)</div>
                ) : (
                  <div className="text-[11px] text-[#C59B38] font-semibold inline-flex items-center gap-1.5">
                    <CssCheck /> Date locked
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#111111]/8 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-[#111111]/45 block text-[10px] uppercase">Live ETA Status</span>
                  <strong className="text-[#C59B38]">{item.dispatchStatus}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => cycleDispatch(item)}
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
