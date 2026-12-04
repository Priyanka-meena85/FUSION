import React, { useCallback, useEffect, useState } from 'react';
import { safeJsonFetch } from '../../utils/api';

const STATUS_STYLES = {
  active: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
  pending: 'bg-[#C59B38]/15 text-[#C59B38] border-[#C59B38]/50',
  disabled: 'bg-white/10 text-white/60 border-white/20',
};

const inputCls =
  'w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#C59B38]';

async function api(path, method, body) {
  const { res, data } = await safeJsonFetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(data?.error || 'Request failed.');
  return data;
}

export default function AdminTeamPanel({ artists = [] }) {
  const [staff, setStaff] = useState([]);
  const [notice, setNotice] = useState({ kind: '', text: '' });
  const [form, setForm] = useState({ name: '', username: '', phone: '', secret: '', artistName: '' });
  const [busy, setBusy] = useState(false);

  const say = (kind, text) => setNotice({ kind, text });

  const load = useCallback(async () => {
    try {
      const d = await api('/api/admin/staff', 'GET');
      setStaff(d.staff);
    } catch (e) {
      say('error', e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const createStaff = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...form };
      if (!body.artistName) delete body.artistName;
      await api('/api/admin/staff', 'POST', body);
      setForm({ name: '', username: '', phone: '', secret: '', artistName: '' });
      say('ok', 'Staff account created and active.');
      load();
    } catch (err) {
      say('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const patch = async (id, body, okText) => {
    try {
      await api(`/api/admin/staff/${id}`, 'PATCH', body);
      say('ok', okText);
      load();
    } catch (err) {
      say('error', err.message);
    }
  };

  const resetPassword = (s) => {
    const next = window.prompt(`New password for ${s.name} (min 6 characters):`);
    if (next) patch(s.id, { resetSecret: next }, `Password reset for ${s.name}.`);
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}'s account permanently?`)) return;
    try {
      await api(`/api/admin/staff/${s.id}`, 'DELETE');
      say('ok', 'Account deleted.');
      load();
    } catch (err) {
      say('error', err.message);
    }
  };

  const pending = staff.filter((s) => s.status === 'pending');
  const artistNames = [...new Set(artists.map((a) => a.name))];

  return (
    <div className="space-y-6">
      {notice.text && (
        <div
          role="status"
          className={`px-3 py-2 rounded-xl text-xs border ${
            notice.kind === 'error' ? 'bg-red-500/10 border-red-400/40 text-red-200' : 'bg-white/10 border-[#C59B38]/50 text-[#C59B38]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {pending.length > 0 && (
        <div className="rounded-3xl bg-[#C59B38]/10 border border-[#C59B38]/50 p-5">
          <h3 className="font-display text-lg font-bold text-[#C59B38]">
            {pending.length} sign-up request{pending.length > 1 ? 's' : ''} waiting
          </h3>
          <div className="mt-3 space-y-2">
            {pending.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-black/30 border border-white/10 px-4 py-3">
                <div className="text-xs">
                  <div className="font-semibold text-white">{s.name}</div>
                  <div className="text-white/60">@{s.username} · {s.phone}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => patch(s.id, { status: 'active' }, `${s.name} approved.`)}
                    className="px-4 py-1.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(s)}
                    className="px-4 py-1.5 rounded-full border border-white/25 text-xs font-semibold text-white/80 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 rounded-3xl bg-white/[0.04] border border-white/15 p-5">
          <h3 className="font-display text-lg font-bold text-[#C59B38]">Staff accounts</h3>
          <p className="text-[11px] text-white/60 mt-1">
            Each artist signs in at <span className="font-mono">/staff</span> and sees only bookings assigned to the artist name below.
          </p>
          <div className="mt-4 space-y-2">
            {staff.length === 0 && <p className="text-xs text-white/50">No staff accounts yet.</p>}
            {staff.map((s) => (
              <div key={s.id} className="rounded-2xl bg-black/30 border border-white/10 px-4 py-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs">
                    <span className="font-semibold text-white">{s.name}</span>{' '}
                    <span className="text-white/50">@{s.username}</span>
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[s.status]}`}>
                    {s.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/60">
                  <label className="inline-flex items-center gap-1.5">
                    Artist:
                    <select
                      value={s.artist_name}
                      onChange={(e) => patch(s.id, { artistName: e.target.value }, 'Artist link updated.')}
                      className="bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-white"
                    >
                      {[...new Set([s.artist_name, ...artistNames])].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <span>{s.phone}</span>
                  <span>Last sign-in: {s.last_login_at || 'never'}</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {s.status !== 'active' ? (
                    <button type="button" onClick={() => patch(s.id, { status: 'active' }, `${s.name} activated.`)} className="px-3 py-1 rounded-full bg-[#C59B38] text-[#111111] text-[11px] font-bold cursor-pointer">
                      Activate
                    </button>
                  ) : (
                    <button type="button" onClick={() => patch(s.id, { status: 'disabled' }, `${s.name} disabled.`)} className="px-3 py-1 rounded-full border border-white/25 text-[11px] font-semibold text-white/80 cursor-pointer">
                      Disable
                    </button>
                  )}
                  <button type="button" onClick={() => resetPassword(s)} className="px-3 py-1 rounded-full border border-white/25 text-[11px] font-semibold text-white/80 cursor-pointer">
                    Reset password
                  </button>
                  <button type="button" onClick={() => remove(s)} className="px-3 py-1 rounded-full border border-red-400/40 text-[11px] font-semibold text-red-300 cursor-pointer">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={createStaff} className="lg:col-span-2 rounded-3xl bg-white/[0.04] border border-white/15 p-5 space-y-2.5 h-fit">
          <h3 className="font-display text-lg font-bold text-[#C59B38]">Add staff account</h3>
          <input className={inputCls} placeholder="Full name" aria-label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputCls} placeholder="Username (e.g. riya.sen)" aria-label="Username" required autoComplete="off" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <input className={inputCls} placeholder="Phone" aria-label="Phone" type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className={inputCls} placeholder="Temporary password (min 6)" aria-label="Temporary password" type="password" required autoComplete="new-password" value={form.secret} onChange={(e) => setForm({ ...form, secret: e.target.value })} />
          <select className={inputCls} aria-label="Linked artist" value={form.artistName} onChange={(e) => setForm({ ...form, artistName: e.target.value })}>
            <option value="">Link to artist: same as name</option>
            {artistNames.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <button type="submit" disabled={busy} className="btn-shimmer w-full py-2.5 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer disabled:opacity-60">
            {busy ? 'Creating…' : 'Create active account'}
          </button>
        </form>
      </div>
    </div>
  );
}
