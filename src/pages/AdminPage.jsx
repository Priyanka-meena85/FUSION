import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminDashboard from '../components/AdminDashboard';
import { safeJsonFetch } from '../utils/api';
import { CssCrown, CssLock, CssSparkle } from '../components/CssIcons';

export default function AdminPage({ refreshTrigger }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [pin, setPin] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    safeJsonFetch('/api/admin/session')
      .then(({ res, data }) => {
        setApiAvailable(true);
        if (data?.mfaEnabled) setMfaEnabled(true);
        if (res.ok && data?.authenticated) {
          setIsAuthenticated(true);
          setDemoMode(false);
        }
      })
      .catch(() => {
        setApiAvailable(false);
        setIsAuthenticated(false);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = { pin };
      if (mfaCode.trim()) payload.mfaCode = mfaCode.trim();
      const { res, data } = await safeJsonFetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        if (data?.mfaRequired) setMfaEnabled(true);
        setError(data.error || 'Invalid PIN');
      } else {
        setDemoMode(false);
        setIsAuthenticated(true);
        setPin('');
        setMfaCode('');
      }
    } catch {
      // Static Vercel / offline fallback: allow demo PIN 2026 seamlessly
      setApiAvailable(false);
      if (pin.trim() === '2026') {
        setDemoMode(true);
        setIsAuthenticated(true);
        setPin('');
      } else {
        setError('Incorrect PIN. You can open the sample-data demo CRM below.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEnterDemo = () => {
    setError('');
    setDemoMode(true);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    if (!demoMode) {
      safeJsonFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    }
    setDemoMode(false);
    setIsAuthenticated(false);
  };

  if (checkingSession) {
    return (
      <div className="min-h-[75vh] bg-[#111111] text-white flex items-center justify-center px-4 py-16">
        <p className="text-xs uppercase tracking-widest text-[#C59B38]">Verifying Owner Session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] bg-[#111111] text-white flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md space-y-4">
          <form
            onSubmit={handleLogin}
            className="rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-[#C59B38]/40 p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.6)] space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-white/10 border border-[#C59B38] flex items-center justify-center text-[#C59B38]">
              <CssLock />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B38] font-bold">
                Protected Area · Zovi Atelier
              </span>
              <h1 className="font-display text-2xl font-bold mt-1 text-white">Owner Admin Sign-In</h1>
              <p className="text-xs text-white/65 mt-1">
                Sign in with Owner PIN to manage live bookings, 48-hr holds, revenue &amp; CRM leads.
              </p>
            </div>

            {!apiAvailable && (
              <div className="rounded-xl bg-white/5 border border-[#C59B38]/40 px-3 py-2 text-[11px] text-[#C59B38]">
                Running in Static Hosting Preview — only the sample-data Demo CRM is available.
              </div>
            )}

            <input
              type="password"
              inputMode="numeric"
              maxLength={32}
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={import.meta.env.DEV ? 'Enter Owner PIN (dev: 2026)' : 'Enter Owner PIN'}
              aria-label="Owner PIN"
              autoComplete="off"
              className="w-full text-center tracking-[0.35em] font-mono text-base px-4 py-3 rounded-2xl bg-black/50 border border-white/20 text-[#C59B38] focus:outline-none focus:border-[#C59B38]"
            />

            {mfaEnabled && (
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="6-Digit Authenticator MFA"
                className="w-full text-center tracking-[0.35em] font-mono text-sm px-4 py-2.5 rounded-2xl bg-black/50 border border-white/20 text-white focus:outline-none focus:border-[#C59B38]"
              />
            )}

            {error && <p className="text-xs text-[#C59B38]">{error}</p>}

            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="btn-shimmer w-full py-3 rounded-full bg-white text-[#111111] border border-[#C59B38]/60 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Sign In With Owner PIN'}
              </button>

              {(!apiAvailable || import.meta.env.DEV) && (
                <button
                  type="button"
                  onClick={handleEnterDemo}
                  className="press-bounce w-full py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <CssSparkle size={12} /> 1-Click Demo Admin CRM (Instant Access)
                </button>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/65">
              <span>{import.meta.env.DEV ? <>Dev PIN: <strong className="text-[#C59B38] font-mono">2026</strong></> : 'Owner access only'}</span>
              <Link to="/staff" className="inline-flex items-center gap-1 text-[#C59B38] hover:underline font-semibold">
                <CssCrown /> Staff sign-in &rarr;
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-[#111111]">
      <AdminDashboard
        refreshTrigger={refreshTrigger}
        demoMode={demoMode}
        onUnauthorized={handleLogout}
        onLogout={handleLogout}
      />
    </div>
  );
}
