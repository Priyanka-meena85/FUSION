import React, { useEffect, useState } from 'react';
import { safeJsonFetch } from '../utils/api';
import { CssCheck, CssClock, CssCrown, CssLock } from './CssIcons';

function buildDemoAdminData() {
  const h47 = Date.now() + (47 * 3600 + 12 * 60) * 1000;
  const h11 = Date.now() + 11 * 3600 * 1000;
  return {
    stats: {
      todayBookings: 5,
      advanceCollected: 42500,
      pendingTimersCount: 2,
    },
    bookings: [
      { id: 1, customer_name: 'Ananya Rathore', city: 'Jaipur', event_date: '2026-02-12', package_name: 'HD Bridal', lehenga_colour: 'Red', jewellery: 'Kundan', artist_name: 'Riya Sen', total_price: 28500, advance_amount: 10000, status: 'locked', hold_expires_at: null, receipt_code: 'ZOV-2026-0212' },
      { id: 2, customer_name: 'Priya Sharma', city: 'Ajmer', event_date: '2026-02-14', package_name: 'Airbrush Bridal', lehenga_colour: 'Maroon', jewellery: 'Kundan', artist_name: 'Riya Sen', total_price: 35000, advance_amount: 10000, status: 'hold', hold_expires_at: h47, receipt_code: 'HOLD-2026-0214' },
      { id: 3, customer_name: 'Meera Jain', city: 'Ajmer', event_date: '2026-02-05', package_name: 'Engagement', lehenga_colour: 'Pastel', jewellery: 'Polki', artist_name: 'Neha Kapoor', total_price: 15000, advance_amount: 10000, status: 'locked', hold_expires_at: null, receipt_code: 'ZOV-2026-0205' },
      { id: 4, customer_name: 'Kavya Solanki', city: 'Kishangarh', event_date: '2026-02-21', package_name: 'HD Bridal', lehenga_colour: 'Pink', jewellery: 'Gold', artist_name: 'Simran Verma', total_price: 26500, advance_amount: 10000, status: 'hold', hold_expires_at: h11, receipt_code: 'HOLD-2026-0221' },
      { id: 5, customer_name: 'Rohan & Simran', city: 'Ajmer', event_date: '2026-02-18', package_name: 'Groom Package', lehenga_colour: 'Ivory', jewellery: 'Gold', artist_name: 'Arjun Mehta', total_price: 8000, advance_amount: 2500, status: 'locked', hold_expires_at: null, receipt_code: 'ZOV-2026-0218' },
    ],
    leads: [
      { id: 1, name: 'Priya Sharma', source: 'Instagram', city: 'Ajmer', event_date: '2026-02-14', makeup_type: 'Airbrush Bridal', status: '48-Hr Hold', notes: 'Red/Maroon Lehenga + Kundan' },
      { id: 2, name: 'Ananya Rathore', source: 'WhatsApp', city: 'Jaipur', event_date: '2026-02-12', makeup_type: 'HD Bridal', status: 'Confirmed', notes: 'Advance ₹10,000 paid via UPI' },
      { id: 3, name: 'Nidhi Agarwal', source: 'Website', city: 'Ajmer', event_date: '2026-02-24', makeup_type: 'Engagement', status: 'New', notes: 'Look Finder: Pastel + Polki' },
      { id: 4, name: 'Rohan Mathur', source: 'WhatsApp', city: 'Ajmer', event_date: '2026-02-19', makeup_type: 'Groom Package', status: 'New', notes: 'Beard styling + matte HD' },
    ],
    waitlist: [
      { id: 1, date_str: '2026-02-12', bride_name: 'Komal Rathore', phone: '+91 98288 71234', package_name: 'HD Bridal', notified: 0 },
    ],
    artists: [
      { id: 1, name: 'Riya Sen', specialty: 'Bridal & Airbrush Director', experience: '8+ Yrs · 320+ Brides', rating: 4.9, leave_dates: '2026-02-25' },
      { id: 2, name: 'Neha Kapoor', specialty: 'Pastel, Dewy & Engagement', experience: '6+ Yrs · 180+ Looks', rating: 4.8, leave_dates: '2026-02-16' },
      { id: 3, name: 'Arjun Mehta', specialty: 'Groom Grooming & Hair Styling', experience: '7+ Yrs · Unisex Lead', rating: 4.7, leave_dates: '2026-02-22' },
      { id: 4, name: 'Simran Verma', specialty: 'Pre-Bridal Skin & Hydra Facial', experience: '5+ Yrs · Skin Specialist', rating: 4.8, leave_dates: '' },
    ],
  };
}

function formatTimer(expiresAt, now) {
  const ms = Math.max(0, expiresAt - now);
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function AdminDashboard({ isOpen, onClose, refreshTrigger, demoMode = false, onUnauthorized, onLogout }) {
  const [data, setData] = useState(null);
  const [isDemoActive, setIsDemoActive] = useState(demoMode);
  const [selectedBride, setSelectedBride] = useState(null);
  const [activeTab, setActiveTab] = useState('operations'); // 'operations' | 'reports' | 'pro' | 'media'
  const [peakPricingOn, setPeakPricingOn] = useState(true);
  const [flashSent, setFlashSent] = useState(false);
  const [reminderStatus, setReminderStatus] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [now, setNow] = useState(Date.now());

  const handleImageUpload = (slot, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/admin/upload-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ slot, dataUrl: reader.result }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setUploadStatus(
            `Saved ${slot} (${data.provider || 'storage'}) — ${data.secure_url || data.path}`
          );
        } else {
          setUploadStatus(data.error || 'Upload failed. Ensure file is an image.');
        }
      } catch {
        setUploadStatus('Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const loadOverview = () => {
    if (demoMode) {
      const demo = buildDemoAdminData();
      setIsDemoActive(true);
      setData(demo);
      setSelectedBride((prev) => prev || demo.bookings[0]);
      return;
    }
    safeJsonFetch('/api/admin/overview')
      .then(({ res, data: d }) => {
        if (res.status === 401 && onUnauthorized) {
          onUnauthorized();
          return;
        }
        if (!res.ok || !d) return;
        setIsDemoActive(false);
        setData(d);
        if (d.bookings?.length && !selectedBride) {
          setSelectedBride(d.bookings[0]);
        }
      })
      .catch(() => {
        const demo = buildDemoAdminData();
        setIsDemoActive(true);
        setData(demo);
        setSelectedBride((prev) => prev || demo.bookings[0]);
      });
  };

  useEffect(() => {
    loadOverview();
  }, [refreshTrigger, isOpen, demoMode]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleMarkPaid = async (bookingId) => {
    if (isDemoActive) {
      setData((prev) => {
        if (!prev) return prev;
        const bookings = prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'locked', hold_expires_at: null } : b
        );
        return {
          ...prev,
          bookings,
          stats: {
            ...prev.stats,
            pendingTimersCount: bookings.filter((b) => b.status === 'hold').length,
          },
        };
      });
      return;
    }
    await safeJsonFetch(`/api/bookings/${bookingId}/pay`, { method: 'POST' });
    loadOverview();
  };

  const handleNotifyWaitlist = async (id) => {
    if (isDemoActive) {
      setData((prev) =>
        prev
          ? { ...prev, waitlist: prev.waitlist.map((w) => (w.id === id ? { ...w, notified: 1 } : w)) }
          : prev
      );
      return;
    }
    await safeJsonFetch(`/api/waitlist/${id}/notify`, { method: 'POST' });
    loadOverview();
  };

  const handleToggleArtistLeave = async (artistId) => {
    if (isDemoActive) {
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          artists: prev.artists.map((a) => {
            if (a.id !== artistId) return a;
            const list = a.leave_dates ? a.leave_dates.split(',').filter(Boolean) : [];
            const next = list.includes('2026-02-18') ? list.filter((d) => d !== '2026-02-18') : [...list, '2026-02-18'];
            return { ...a, leave_dates: next.join(',') };
          }),
        };
      });
      return;
    }
    await safeJsonFetch(`/api/artists/${artistId}/leave`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date_str: '2026-02-18' }),
    });
    loadOverview();
  };

  const handleRunReminders = async () => {
    setReminderStatus('Checking...');
    if (isDemoActive) {
      const holds = (data?.bookings || []).filter((b) => b.status === 'hold').length;
      const waits = (data?.waitlist || []).filter((w) => !w.notified).length;
      setReminderStatus(`Demo Check: ${holds} active 48-hr holds monitored & ${waits} waitlisted brides queued.`);
      return;
    }
    try {
      const { res, data: d } = await safeJsonFetch('/api/admin/run-reminders', { method: 'POST' });
      setReminderStatus(res.ok ? d.summary : d.error || 'Failed');
      loadOverview();
    } catch {
      setReminderStatus('Unable to reach server.');
    }
  };

  return (
    <section id="admin" className="reveal-section py-14 sm:py-18 px-4 bg-[#070709] text-[#F5F3EE]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B56F] bg-[#121215] px-3.5 py-1 rounded-full border border-[#D9B56F]/45">
                <CssCrown /> Owner Command Center
              </span>
              {isDemoActive && (
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#D9B56F]/15 border border-[#D9B56F]/50 text-[#D9B56F]">
                  Demo CRM Mode · Interactive Preview
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold mt-3 text-[#F5F3EE]">
              Zovi Admin Dashboard — CRM, Timers &amp; Reports
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('operations')}
              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                activeTab === 'operations'
                  ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                  : 'border-white/15 text-[#F5F3EE]/80 hover:border-[#D9B56F]'
              }`}
            >
              Live Operations
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                  : 'border-white/15 text-[#F5F3EE]/80 hover:border-[#D9B56F]'
              }`}
            >
              Monthly Reports
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pro')}
              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                activeTab === 'pro'
                  ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                  : 'border-white/15 text-[#F5F3EE]/80 hover:border-[#D9B56F]'
              }`}
            >
              Owner Pro Suite
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('media')}
              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                activeTab === 'media'
                  ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                  : 'border-white/15 text-[#F5F3EE]/80 hover:border-[#D9B56F]'
              }`}
            >
              Upload IG Photos
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 rounded-full border border-white/25 text-xs font-bold text-[#F5F3EE]/80 hover:border-[#D9B56F] cursor-pointer"
              >
                Lock
              </button>
            )}
            {isOpen && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-[#D9B56F] text-xs font-bold text-[#D9B56F] cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="rounded-2xl bg-[#121215] border border-white/10 p-5">
            <span className="text-xs uppercase tracking-wider text-[#F5F3EE]/60">Total Bookings</span>
            <div className="font-display text-3xl font-bold text-[#D9B56F] mt-1">
              {data?.stats?.todayBookings ?? 5}
            </div>
            <span className="text-[11px] text-[#F5F3EE]/70">Live from SQLite DB</span>
          </div>
          <div className="rounded-2xl bg-[#121215] border border-white/10 p-5">
            <span className="text-xs uppercase tracking-wider text-[#F5F3EE]/60">Advance Collected</span>
            <div className="font-display text-3xl font-bold text-[#D9B56F] mt-1">
              ₹{(data?.stats?.advanceCollected ?? 22500).toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-[#F5F3EE]/60">UPI &amp; ₹199 Token Advances</span>
          </div>
          <div className="rounded-2xl bg-[#121215] border border-white/10 p-5">
            <span className="text-xs uppercase tracking-wider text-[#F5F3EE]/60">Pending 48-Hr Timers</span>
            <div className="font-display text-3xl font-bold text-[#D9B56F] mt-1">
              {data?.stats?.pendingTimersCount ?? 2}
            </div>
            <span className="text-[11px] text-[#F5F3EE]/70">Auto-release if unpaid</span>
          </div>
        </div>

        {activeTab === 'media' ? (
          <div className="rounded-3xl bg-[#121215] border border-white/10 p-6 space-y-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#D9B56F]">
                1-Click Instagram Photo Uploader (No Code Needed)
              </h3>
              <p className="text-xs text-[#F5F3EE]/70 mt-1">
                Download your photos from @zovi.atelier and upload them directly to any slot below.
              </p>
              {uploadStatus && (
                <div className="mt-2 px-3 py-2 rounded-xl bg-[#070709] border border-[#D9B56F]/50 text-xs text-[#D9B56F]">
                  {uploadStatus}
                </div>
              )}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { slot: 'logo.jpg', label: 'Zovi Header Crest Slot' },
                { slot: 'bride-red.jpg', label: 'Red Lehenga Bride (Mirror)' },
                { slot: 'bride-pastel.jpg', label: 'Pastel Bride (Mirror)' },
                { slot: 'engagement.jpg', label: 'Engagement Look (Mirror)' },
                { slot: 'groom.jpg', label: 'Royal Groom Look (Mirror)' },
                { slot: 'nails.jpg', label: 'Nail Art Studio Photo' },
              ].map((item) => (
                <label
                  key={item.slot}
                  className="rounded-2xl bg-[#070709] border border-white/15 p-4 flex flex-col gap-2 cursor-pointer hover:border-[#D9B56F]"
                >
                  <span className="text-xs font-bold text-[#D9B56F]">{item.label}</span>
                  <span className="text-[10px] text-[#F5F3EE]/60">Target: /images/{item.slot}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(item.slot, e.target.files?.[0])}
                    className="text-[11px] text-[#F5F3EE]/80 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-[#D9B56F] file:text-[#070709] file:text-[10px] file:font-bold"
                  />
                </label>
              ))}
            </div>
          </div>
        ) : activeTab === 'pro' ? (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Artist Performance + Staff Commission */}
            <div className="rounded-3xl bg-[#121215] border border-white/10 p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#D9B56F]">
                Artist Performance &amp; Commission
              </h3>
              {[
                { name: 'Riya Sen', bookings: 14, rating: 4.9, repeat: '68%', comm: '₹18,400' },
                { name: 'Neha Kapoor', bookings: 9, rating: 4.8, repeat: '54%', comm: '₹11,200' },
                { name: 'Arjun Mehta', bookings: 11, rating: 4.7, repeat: '61%', comm: '₹9,800' },
              ].map((ar) => (
                <div key={ar.name} className="rounded-xl bg-[#070709] border border-white/10 p-3 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[#F5F3EE]">{ar.name}</div>
                    <div className="text-[11px] text-[#F5F3EE]/65">
                      {ar.bookings} Bookings · {ar.rating} Rating · {ar.repeat} Repeat
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#F5F3EE]/50 block">Commission</span>
                    <span className="font-bold text-[#D9B56F]">{ar.comm}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Peak Pricing + Flash Sale + Competitor Watch + Inventory */}
            <div className="rounded-3xl bg-[#121215] border border-white/10 p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between bg-[#070709] border border-white/10 p-3 rounded-xl">
                <div>
                  <div className="font-bold text-[#D9B56F]">Peak Wedding Season Smart Pricing</div>
                  <div className="text-[11px] text-[#F5F3EE]/65">Auto-adjusts Feb/Nov rates (+10% peak / off-season offers)</div>
                </div>
                <button
                  type="button"
                  onClick={() => setPeakPricingOn((p) => !p)}
                  className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
                    peakPricingOn ? 'bg-[#D9B56F] text-[#070709]' : 'bg-white/10 text-[#F5F3EE]'
                  }`}
                >
                  {peakPricingOn ? 'Peak ON' : 'Standard'}
                </button>
              </div>

              <div className="flex items-center justify-between bg-[#070709] border border-white/10 p-3 rounded-xl">
                <div>
                  <div className="font-bold text-[#D9B56F]">Cancelled Slot Flash Sale</div>
                  <div className="text-[11px] text-[#F5F3EE]/65">Blast 50 local clients: Today 4 PM Slot 20% OFF</div>
                </div>
                <button
                  type="button"
                  onClick={() => setFlashSent(true)}
                  className="px-3 py-1.5 rounded-full bg-[#D9B56F] text-[#070709] font-bold cursor-pointer"
                >
                  {flashSent ? 'Sent to 50!' : 'Send Flash Sale'}
                </button>
              </div>

              <div className="bg-[#070709] border border-white/10 p-3 rounded-xl space-y-1">
                <div className="font-bold text-[#D9B56F]">Competitor Price Watch (Ajmer)</div>
                <div className="flex justify-between text-[#F5F3EE]/80">
                  <span>HD Bridal (Zovi vs Local Luxury)</span>
                  <strong className="text-[#D9B56F]">₹25k vs ₹28k (Save ₹3,000)</strong>
                </div>
              </div>

              <div className="bg-[#070709] border border-[#D9B56F]/40 p-3 rounded-xl flex justify-between items-center">
                <span><strong>Inventory Alert:</strong> Setting Spray low (2 days left)</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D9B56F] text-[#070709] text-[10px] font-bold">Reorder</span>
              </div>

              <div className="bg-[#070709] border border-white/15 p-3 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#D9B56F]">Hold Watchdog &amp; WhatsApp Reminders</div>
                    <div className="text-[11px] text-[#F5F3EE]/65">Expire overdue holds &amp; notify waitlisted brides</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunReminders}
                    className="px-3 py-1.5 rounded-full bg-[#D9B56F] text-[#070709] font-bold cursor-pointer shrink-0"
                  >
                    Run Watchdog
                  </button>
                </div>
                {reminderStatus && <div className="text-[11px] text-[#D9B56F]">{reminderStatus}</div>}
              </div>
            </div>
          </div>
        ) : activeTab === 'reports' ? (
          /* Monthly Reports + Artist Leave Calendar */
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-[#121215] border border-white/10 p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#D9B56F]">Feb 2026 Business Report</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5F3EE]/70">Projected Monthly Revenue</span>
                  <span className="font-bold text-[#D9B56F]">
                    ₹{(data?.stats?.totalRevenueProjected ?? 113000).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5F3EE]/70">Top-Selling Package</span>
                  <span className="font-bold text-[#F5F3EE]">{data?.stats?.topPackage || 'HD Bridal'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-[#F5F3EE]/70">Referral Conversions (ZOVI500)</span>
                  <span className="font-bold text-[#D9B56F]">{data?.stats?.referralConversions ?? 4} Brides</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-[#121215] border border-white/10 p-6 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#D9B56F]">Artist Leave Calendar</h3>
              <p className="text-xs text-[#F5F3EE]/65">
                Toggle leave on 18 Feb to automatically block that artist&apos;s slot in the booking flow.
              </p>
              <div className="space-y-2">
                {(data?.artists || []).map((a) => {
                  const onLeave18 = a.leave_dates.includes('2026-02-18');
                  return (
                    <div key={a.id} className="flex items-center justify-between bg-[#070709] border border-white/10 p-3 rounded-xl text-xs">
                      <div>
                        <div className="font-bold text-[#F5F3EE]">{a.name}</div>
                        <div className="text-[11px] text-[#F5F3EE]/60">Leaves: {a.leave_dates || 'None'}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleArtistLeave(a.id)}
                        className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
                          onLeave18 ? 'bg-white/15 text-[#F5F3EE] border border-white/30' : 'bg-[#D9B56F] text-[#070709]'
                        }`}
                      >
                        {onLeave18 ? 'On Leave 18 Feb' : 'Toggle 18 Feb Leave'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              {/* Pending 48-Hr Timers */}
              <div className="rounded-3xl bg-[#121215] border border-white/10 p-5">
                <h3 className="font-display text-lg font-bold text-[#D9B56F] mb-3 flex items-center gap-2">
                  <CssClock /> Pending 48-Hr Hold Timers
                </h3>
                <div className="space-y-2.5">
                  {(data?.pendingTimers || []).length === 0 ? (
                    <p className="text-xs text-[#F5F3EE]/60">All active holds are paid &amp; locked!</p>
                  ) : (
                    data.pendingTimers.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-2xl bg-[#070709] border border-[#D9B56F]/40 p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-[#F5F3EE]">{b.customer_name} · {b.city}</div>
                          <div className="text-[11px] text-[#F5F3EE]/70">
                            {b.event_date} · {b.package_name} (Adv ₹{b.advance_amount.toLocaleString('en-IN')})
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-bold text-[#D9B56F]">
                            {formatTimer(b.hold_expires_at, now)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(b.id)}
                            className="press-bounce px-3 py-1.5 rounded-full bg-[#D9B56F] text-[#070709] text-[11px] font-bold cursor-pointer"
                          >
                            Mark Paid &amp; Lock
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Waitlist Auto-Refill */}
              <div className="rounded-3xl bg-[#121215] border border-white/10 p-5">
                <h3 className="font-display text-lg font-bold text-[#D9B56F] mb-3">
                  Waitlist &amp; Auto-Refill Queue
                </h3>
                <div className="space-y-2">
                  {(data?.waitlist || []).map((w) => (
                    <div key={w.id} className="rounded-xl bg-[#070709] border border-white/10 p-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-[#F5F3EE]">{w.bride_name}</span> · {w.date_str} ({w.package_name})
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(w.notified)}
                        onClick={() => handleNotifyWaitlist(w.id)}
                        className="px-3 py-1 rounded-full bg-white/10 text-[#D9B56F] font-bold text-[11px] border border-[#D9B56F]/40 cursor-pointer disabled:opacity-60"
                      >
                        {w.notified ? 'WhatsApp Sent' : 'Auto-Notify'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Unified Lead Inbox */}
              <div className="rounded-3xl bg-[#121215] border border-white/10 p-5">
                <h3 className="font-display text-lg font-bold text-[#D9B56F] mb-3">
                  Unified Lead Inbox (Instagram + WhatsApp + Web)
                </h3>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {(data?.leads || []).map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl bg-[#070709] border border-white/10 p-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#F5F3EE]">
                          {lead.name} <span className="text-[#D9B56F] font-normal">· {lead.city}</span>
                        </div>
                        <div className="text-[11px] text-[#F5F3EE]/65">
                          {lead.makeup_type} · {lead.event_date} · {lead.notes}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-white/10 border border-[#D9B56F]/40 text-[#D9B56F] text-[10px] font-bold">
                          {lead.source}
                        </span>
                        <div className="text-[10px] text-[#F5F3EE]/70 mt-1">{lead.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Bride Detail & Payment Tracking */}
            <div className="lg:col-span-5 rounded-3xl bg-[#121215] border border-[#D9B56F]/40 p-5">
              <h3 className="font-display text-lg font-bold text-[#D9B56F] mb-3">
                Bride Detail &amp; Payment History
              </h3>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {(data?.bookings || []).slice(0, 5).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBride(b)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      selectedBride?.id === b.id
                        ? 'bg-[#D9B56F] text-[#070709] border-[#D9B56F]'
                        : 'bg-[#070709] text-[#F5F3EE]/80 border-white/15'
                    }`}
                  >
                    {b.customer_name.split(' ')[0]}
                  </button>
                ))}
              </div>

              {selectedBride && (
                <div className="space-y-3 text-xs">
                  <div className="rounded-2xl bg-[#070709] p-4 border border-white/15 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#F5F3EE]/60">Bride Name</span>
                      <span className="font-bold text-[#D9B56F]">{selectedBride.customer_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#F5F3EE]/60">Event Date &amp; City</span>
                      <span>{selectedBride.event_date} · {selectedBride.city}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#F5F3EE]/60">Package</span>
                      <span>{selectedBride.package_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#F5F3EE]/60">Outfit &amp; Jewellery</span>
                      <span>{selectedBride.lehenga_colour || 'Red'} · {selectedBride.jewellery || 'Kundan'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#F5F3EE]/60">Assigned Artist</span>
                      <span>{selectedBride.artist_name || 'Riya Sen'}</span>
                    </div>
                    {selectedBride.upsells && (
                      <div className="flex justify-between text-[#D9B56F]">
                        <span>Upsells</span>
                        <span>{selectedBride.upsells}</span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl bg-[#070709] p-4 border border-white/15 space-y-2">
                    <div className="text-[11px] uppercase tracking-wider text-[#D9B56F] font-bold">
                      Payment History
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Receipt {selectedBride.receipt_code}</span>
                      <span className="font-bold text-[#D9B56F] inline-flex items-center gap-1">
                        {selectedBride.status === 'locked' ? <CssCheck /> : <CssLock />}
                        ₹{selectedBride.advance_amount.toLocaleString('en-IN')} ({selectedBride.status})
                      </span>
                    </div>
                    <div className="flex justify-between text-[#F5F3EE]/60 pt-1 border-t border-white/10">
                      <span>Balance Due on D-Day</span>
                      <span>
                        ₹{Math.max(0, selectedBride.total_price - selectedBride.advance_amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
