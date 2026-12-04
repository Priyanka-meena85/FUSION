import React, { useEffect, useState } from 'react';
import { safeJsonFetch } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';

const inputCls =
  'w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#C59B38]';

function Field({ label, hint, children }) {
  return (
    <label className="block text-[11px] text-white/70 space-y-1">
      <span className="font-semibold text-white/85">{label}</span>
      {children}
      {hint && <span className="block text-white/45">{hint}</span>}
    </label>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2.5 text-xs text-white/85 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[#C59B38] w-4 h-4" />
      {label}
    </label>
  );
}

function Card({ n, title, desc, children, onSave, saving }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      className="rounded-3xl bg-white/[0.04] border border-white/15 p-5 space-y-3"
    >
      <div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B38] font-bold">Setting {n} of 8</div>
        <h3 className="font-display text-lg font-bold text-white">{title}</h3>
        <p className="text-[11px] text-white/55">{desc}</p>
      </div>
      <div className="space-y-3">{children}</div>
      {onSave && (
        <button type="submit" disabled={saving} className="btn-shimmer px-5 py-2 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer disabled:opacity-60">
          {saving ? 'Saving…' : 'Save'}
        </button>
      )}
    </form>
  );
}

export default function AdminSettingsPanel() {
  const { refresh } = useSettings();
  const [s, setS] = useState(null);
  const [security, setSecurity] = useState({});
  const [notice, setNotice] = useState({ kind: '', text: '' });
  const [saving, setSaving] = useState('');
  const [pins, setPins] = useState({ currentPin: '', newPin: '', confirm: '' });

  useEffect(() => {
    safeJsonFetch('/api/admin/settings')
      .then(({ res, data }) => {
        if (!res.ok) throw new Error(data?.error || 'Could not load settings.');
        setS(data.settings);
        setSecurity(data.security || {});
      })
      .catch((e) => setNotice({ kind: 'error', text: e.message }));
  }, []);

  const set = (group, key, value) => setS((prev) => ({ ...prev, [group]: { ...prev[group], [key]: value } }));

  const save = async (group) => {
    setSaving(group);
    setNotice({ kind: '', text: '' });
    try {
      const { res, data } = await safeJsonFetch(`/api/admin/settings/${group}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s[group]),
      });
      if (!res.ok) throw new Error(data?.error || 'Save failed.');
      setS(data.settings);
      setNotice({ kind: 'ok', text: 'Saved. The live site now uses the new value.' });
      refresh();
    } catch (e) {
      setNotice({ kind: 'error', text: e.message });
    } finally {
      setSaving('');
    }
  };

  const changePin = async () => {
    if (pins.newPin !== pins.confirm) {
      setNotice({ kind: 'error', text: 'New PIN and confirmation do not match.' });
      return;
    }
    setSaving('security');
    try {
      const { res, data } = await safeJsonFetch('/api/admin/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPin: pins.currentPin, newPin: pins.newPin }),
      });
      if (!res.ok) throw new Error(data?.error || 'Could not change PIN.');
      setPins({ currentPin: '', newPin: '', confirm: '' });
      setSecurity((p) => ({ ...p, pinOverridden: true }));
      setNotice({ kind: 'ok', text: 'Owner PIN changed. Use the new PIN next time you sign in.' });
    } catch (e) {
      setNotice({ kind: 'error', text: e.message });
    } finally {
      setSaving('');
    }
  };

  if (!s) {
    return <p className="text-xs text-white/60">{notice.text || 'Loading settings…'}</p>;
  }

  return (
    <div className="space-y-5">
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

      <div className="grid md:grid-cols-2 gap-5">
        <Card n={1} title="Business profile" desc="Shown in the footer, navbar and WhatsApp buttons." saving={saving === 'business'} onSave={() => save('business')}>
          <Field label="Business name"><input className={inputCls} value={s.business.name} onChange={(e) => set('business', 'name', e.target.value)} /></Field>
          <Field label="Tagline"><input className={inputCls} value={s.business.tagline} onChange={(e) => set('business', 'tagline', e.target.value)} /></Field>
          <Field label="Display phone"><input className={inputCls} value={s.business.phone} onChange={(e) => set('business', 'phone', e.target.value)} /></Field>
          <Field label="WhatsApp number" hint="Digits with country code, e.g. 919829000000"><input className={inputCls} inputMode="numeric" value={s.business.whatsapp} onChange={(e) => set('business', 'whatsapp', e.target.value)} /></Field>
          <Field label="Email (optional)"><input className={inputCls} type="email" value={s.business.email} onChange={(e) => set('business', 'email', e.target.value)} /></Field>
          <Field label="Address"><input className={inputCls} value={s.business.address} onChange={(e) => set('business', 'address', e.target.value)} /></Field>
        </Card>

        <Card n={2} title="Opening hours" desc="Shown in the footer and contact details." saving={saving === 'hours'} onSave={() => save('hours')}>
          <Field label="Hours text"><input className={inputCls} value={s.hours.text} onChange={(e) => set('hours', 'text', e.target.value)} /></Field>
          <Field label="Holiday / special note" hint="e.g. Closed on Diwali. Leave empty for none."><input className={inputCls} value={s.hours.holidayNote} onChange={(e) => set('hours', 'holidayNote', e.target.value)} /></Field>
        </Card>

        <Card n={3} title="Online booking" desc="Pause new bookings (e.g. when fully booked). Enforced on the server." saving={saving === 'booking'} onSave={() => save('booking')}>
          <Toggle checked={s.booking.accepting} onChange={(v) => set('booking', 'accepting', v)} label="Accept new online bookings" />
          <Field label="Message shown when paused"><input className={inputCls} value={s.booking.closedMessage} onChange={(e) => set('booking', 'closedMessage', e.target.value)} /></Field>
        </Card>

        <Card n={4} title="Announcement bar" desc="A gold strip at the very top of every page." saving={saving === 'announcement'} onSave={() => save('announcement')}>
          <Toggle checked={s.announcement.enabled} onChange={(v) => set('announcement', 'enabled', v)} label="Show announcement" />
          <Field label="Text"><input className={inputCls} maxLength={160} value={s.announcement.text} onChange={(e) => set('announcement', 'text', e.target.value)} /></Field>
          <Field label="Link (optional)" hint="/book or https://…"><input className={inputCls} value={s.announcement.link} onChange={(e) => set('announcement', 'link', e.target.value)} /></Field>
        </Card>

        <Card n={5} title="Social links" desc="Used in the footer." saving={saving === 'social'} onSave={() => save('social')}>
          <Field label="Instagram URL"><input className={inputCls} value={s.social.instagram} onChange={(e) => set('social', 'instagram', e.target.value)} /></Field>
          <Field label="Google reviews URL (optional)"><input className={inputCls} value={s.social.googleReviews} onChange={(e) => set('social', 'googleReviews', e.target.value)} /></Field>
        </Card>

        <Card n={6} title="Language" desc="Default language for new visitors. They can still switch EN / हिं." saving={saving === 'display'} onSave={() => save('display')}>
          <Field label="Default language">
            <select className={inputCls} value={s.display.defaultLanguage} onChange={(e) => set('display', 'defaultLanguage', e.target.value)}>
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
            </select>
          </Field>
        </Card>

        <Card n={7} title="Staff access" desc="Control whether artists can request an account on /staff." saving={saving === 'staffAccess'} onSave={() => save('staffAccess')}>
          <Toggle checked={s.staffAccess.signupOpen} onChange={(v) => set('staffAccess', 'signupOpen', v)} label="Allow staff sign-up requests" />
          <p className="text-[11px] text-white/50">Requests always need your approval in the Team tab before the artist can sign in.</p>
        </Card>

        <Card n={8} title="Owner security" desc={security.pinOverridden ? 'PIN was changed from the dashboard.' : 'Currently using the PIN from the server configuration.'}>
          <Field label="Current PIN"><input className={inputCls} type="password" autoComplete="current-password" value={pins.currentPin} onChange={(e) => setPins({ ...pins, currentPin: e.target.value })} /></Field>
          <Field label="New PIN (min 6 characters)"><input className={inputCls} type="password" autoComplete="new-password" value={pins.newPin} onChange={(e) => setPins({ ...pins, newPin: e.target.value })} /></Field>
          <Field label="Confirm new PIN"><input className={inputCls} type="password" autoComplete="new-password" value={pins.confirm} onChange={(e) => setPins({ ...pins, confirm: e.target.value })} /></Field>
          <button type="button" disabled={saving === 'security' || !pins.newPin} onClick={changePin} className="btn-shimmer px-5 py-2 rounded-full bg-[#C59B38] text-[#111111] text-xs font-bold cursor-pointer disabled:opacity-60">
            {saving === 'security' ? 'Changing…' : 'Change PIN'}
          </button>
          <p className="text-[11px] text-white/50">Authenticator MFA: {security.mfaEnabled ? 'enabled (server config)' : 'not enabled — set ADMIN_MFA_SECRET to turn it on'}.</p>
        </Card>
      </div>
    </div>
  );
}
