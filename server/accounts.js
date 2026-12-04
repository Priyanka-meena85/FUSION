/**
 * Staff accounts, staff sign-in/sign-up, owner-managed settings and owner PIN change.
 * Uses the SQLite store (same file as bookings). Passwords/PINs are scrypt-hashed,
 * logins are rate limited and accounts lock for 15 minutes after 5 failed attempts.
 */
const { z } = require('zod');
const db = require('./db');
const {
  hashSecret,
  verifyHashedSecret,
  signStaffToken,
  extractStaffToken,
  revokeAdminToken,
  verifySignedToken,
  requireStaff,
  requireAdmin,
  isWeakSecret,
  getSecurityConfig,
} = require('./middleware/auth');
const { loginLimiter, writeLimiter } = require('./middleware/rateLimit');

const STAFF_COOKIE = 'zovi_staff_session';
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS staff_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    artist_name TEXT NOT NULL,
    secret_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until INTEGER NOT NULL DEFAULT 0,
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

try {
  const cols = db.prepare('PRAGMA table_info(bookings)').all().map((c) => c.name);
  if (!cols.includes('dispatch_status')) {
    db.exec("ALTER TABLE bookings ADD COLUMN dispatch_status TEXT NOT NULL DEFAULT 'Scheduled'");
  }
} catch {
  // bookings table is created by db.js; ignore if unavailable
}

// ---------------------------------------------------------------------------
// Settings (8 groups). Only fields the site actually reads are listed.
// ---------------------------------------------------------------------------
const DEFAULT_SETTINGS = {
  business: {
    name: 'Zovi — Bridal & Unisex Atelier',
    tagline: 'Bridal & Unisex Atelier · Ajmer',
    phone: '+91 98290 00000',
    whatsapp: '919829000000',
    email: '',
    address: 'Naka Madar, Near Jain Mandir, Ajmer',
  },
  hours: { text: '10 AM – 8:30 PM · Open 7 Days', holidayNote: '' },
  booking: { accepting: true, closedMessage: 'Online bridal bookings are paused. Please WhatsApp us to check availability.' },
  announcement: { enabled: false, text: '', link: '' },
  social: { instagram: 'https://www.instagram.com/zovi.atelier', googleReviews: '' },
  display: { defaultLanguage: 'en' },
  staffAccess: { signupOpen: true },
  // `security` group is write-only (owner PIN change) and never returned.
};

const settingsSchemas = {
  business: z
    .object({
      name: z.string().trim().min(2).max(80),
      tagline: z.string().trim().max(120),
      phone: z.string().trim().max(24),
      whatsapp: z.string().trim().regex(/^\d{10,15}$/, 'WhatsApp number must be digits with country code, e.g. 919829000000'),
      email: z.string().trim().max(120).refine((v) => v === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'Invalid email'),
      address: z.string().trim().max(200),
    })
    .strict(),
  hours: z.object({ text: z.string().trim().min(2).max(120), holidayNote: z.string().trim().max(160) }).strict(),
  booking: z.object({ accepting: z.boolean(), closedMessage: z.string().trim().max(200) }).strict(),
  announcement: z
    .object({
      enabled: z.boolean(),
      text: z.string().trim().max(160),
      link: z.string().trim().max(200).refine((v) => v === '' || /^(https?:\/\/|\/)/.test(v), 'Link must start with http(s):// or /'),
    })
    .strict(),
  social: z
    .object({
      instagram: z.string().trim().max(200).refine((v) => v === '' || /^https:\/\//.test(v), 'Must be an https:// link'),
      googleReviews: z.string().trim().max(300).refine((v) => v === '' || /^https:\/\//.test(v), 'Must be an https:// link'),
    })
    .strict(),
  display: z.object({ defaultLanguage: z.enum(['en', 'hi']) }).strict(),
  staffAccess: z.object({ signupOpen: z.boolean() }).strict(),
};

function readSettings() {
  const out = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const rows = db.prepare('SELECT key, value FROM app_settings').all();
  for (const r of rows) {
    if (!(r.key in out)) continue;
    try {
      out[r.key] = { ...out[r.key], ...JSON.parse(r.value) };
    } catch {
      // keep default
    }
  }
  return out;
}

function writeSetting(key, value) {
  db.prepare(
    `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, JSON.stringify(value));
}

function getOwnerPinHash() {
  const row = db.prepare("SELECT value FROM app_settings WHERE key = 'owner_pin_hash'").get();
  if (!row) return null;
  try {
    return JSON.parse(row.value);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------
const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{3,30}$/, 'Username: 3-30 letters, numbers, dot, dash or underscore');
const secretField = z.string().min(6, 'Use at least 6 characters').max(64);

const staffSignupSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    username: usernameField,
    phone: z.string().trim().refine((v) => v.replace(/\D/g, '').length >= 10, 'Enter a valid 10-digit phone'),
    secret: secretField,
  })
  .strict();

const staffLoginSchema = z.object({ username: usernameField, secret: z.string().min(1).max(64) }).strict();

const adminStaffCreateSchema = staffSignupSchema.extend({ artistName: z.string().trim().min(2).max(60).optional() }).strict();

const adminStaffPatchSchema = z
  .object({
    status: z.enum(['active', 'disabled', 'pending']).optional(),
    artistName: z.string().trim().min(2).max(60).optional(),
    resetSecret: secretField.optional(),
  })
  .strict();

const dispatchSchema = z
  .object({ status: z.enum(['Scheduled', 'On the Way (ETA 20m)', 'Arrived at Venue', 'Completed']) })
  .strict();

const changePinSchema = z.object({ currentPin: z.string().min(4).max(64), newPin: z.string().min(6).max(64) }).strict();

function publicStaff(r) {
  return {
    id: r.id,
    username: r.username,
    name: r.name,
    phone: r.phone,
    artist_name: r.artist_name,
    status: r.status,
    last_login_at: r.last_login_at,
    created_at: r.created_at,
  };
}

function firstIssue(parsed) {
  return parsed.error.issues[0]?.message || 'Invalid input.';
}

function setStaffCookie(res, token) {
  res.cookie(STAFF_COOKIE, token, {
    httpOnly: true,
    secure: getSecurityConfig().isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 12 * 3600 * 1000,
  });
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function register(app) {
  // Public settings (safe subset)
  app.get('/api/settings/public', (_req, res) => {
    const s = readSettings();
    res.json({
      business: s.business,
      hours: s.hours,
      booking: s.booking,
      announcement: s.announcement,
      social: s.social,
      display: s.display,
      staffSignupOpen: s.staffAccess.signupOpen,
    });
  });

  // ----- Staff auth -----
  app.post('/api/staff/signup', loginLimiter, (req, res) => {
    if (!readSettings().staffAccess.signupOpen) {
      return res.status(403).json({ error: 'Staff sign-up is closed. Ask the owner to create your account.' });
    }
    const parsed = staffSignupSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) });
    const { name, username, phone, secret } = parsed.data;
    if (isWeakSecret(secret)) return res.status(400).json({ error: 'That password is too common. Choose another.' });
    try {
      db.prepare(
        `INSERT INTO staff_accounts (username, name, phone, artist_name, secret_hash, status) VALUES (?, ?, ?, ?, ?, 'pending')`
      ).run(username, name, phone, name, hashSecret(secret));
    } catch (e) {
      if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: 'That username is already taken.' });
      return res.status(500).json({ error: 'Could not create account.' });
    }
    res.status(201).json({ ok: true, message: 'Request sent. The owner must approve your account before you can sign in.' });
  });

  app.post('/api/staff/login', loginLimiter, (req, res) => {
    const parsed = staffLoginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Enter your username and password.' });
    const { username, secret } = parsed.data;
    const row = db.prepare('SELECT * FROM staff_accounts WHERE username = ?').get(username);
    const generic = { error: 'Incorrect username or password.' };
    if (!row) {
      // Constant-ish work to avoid username enumeration by timing
      verifyHashedSecret(secret, hashSecret('x'));
      return res.status(401).json(generic);
    }
    if (row.locked_until > Date.now()) {
      return res.status(429).json({ error: 'Account temporarily locked after repeated failures. Try again in 15 minutes.' });
    }
    if (!verifyHashedSecret(secret, row.secret_hash)) {
      const fails = row.failed_attempts + 1;
      if (fails >= MAX_FAILS) {
        db.prepare('UPDATE staff_accounts SET failed_attempts = 0, locked_until = ? WHERE id = ?').run(Date.now() + LOCK_MS, row.id);
      } else {
        db.prepare('UPDATE staff_accounts SET failed_attempts = ? WHERE id = ?').run(fails, row.id);
      }
      return res.status(401).json(generic);
    }
    if (row.status === 'pending') return res.status(403).json({ error: 'Your account is waiting for owner approval.' });
    if (row.status !== 'active') return res.status(403).json({ error: 'This account is disabled. Contact the owner.' });
    db.prepare("UPDATE staff_accounts SET failed_attempts = 0, locked_until = 0, last_login_at = datetime('now') WHERE id = ?").run(row.id);
    setStaffCookie(res, signStaffToken(row.id));
    res.json({ ok: true, staff: publicStaff(row) });
  });

  app.get('/api/staff/session', (req, res) => {
    const data = verifySignedToken(extractStaffToken(req));
    if (!data || data.role !== 'staff') return res.status(401).json({ authenticated: false });
    const row = db.prepare('SELECT * FROM staff_accounts WHERE id = ?').get(data.staffId);
    if (!row || row.status !== 'active') return res.status(401).json({ authenticated: false });
    res.json({ authenticated: true, staff: publicStaff(row) });
  });

  app.post('/api/staff/logout', (req, res) => {
    revokeAdminToken(extractStaffToken(req));
    res.clearCookie(STAFF_COOKIE, { path: '/' });
    res.json({ ok: true });
  });

  function activeStaff(req, res, next) {
    const row = db.prepare('SELECT * FROM staff_accounts WHERE id = ?').get(req.staff.staffId);
    if (!row || row.status !== 'active') return res.status(401).json({ error: 'Account is not active.' });
    req.staffRow = row;
    next();
  }

  app.get('/api/staff/assignments', requireStaff, activeStaff, (req, res) => {
    const today = new Date();
    today.setDate(today.getDate() - 3);
    const since = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const rows = db
      .prepare(
        `SELECT id, customer_name, phone, city, event_date, package_name, makeup_type, lehenga_colour, jewellery,
                status, dispatch_status, receipt_code
           FROM bookings
          WHERE artist_name = ? AND event_date >= ? AND status IN ('confirmed','locked','token_locked','hold')
          ORDER BY event_date ASC, id ASC`
      )
      .all(req.staffRow.artist_name, since);
    res.json({ staff: publicStaff(req.staffRow), assignments: rows });
  });

  app.patch('/api/staff/assignments/:id/dispatch', writeLimiter, requireStaff, activeStaff, (req, res) => {
    const id = Number(req.params.id);
    const parsed = dispatchSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid request.' });
    const info = db
      .prepare('UPDATE bookings SET dispatch_status = ? WHERE id = ? AND artist_name = ?')
      .run(parsed.data.status, id, req.staffRow.artist_name);
    if (!info.changes) return res.status(404).json({ error: 'Assignment not found.' });
    res.json({ ok: true, status: parsed.data.status });
  });

  // ----- Owner: staff management -----
  app.get('/api/admin/staff', requireAdmin, (_req, res) => {
    res.json({ staff: db.prepare('SELECT * FROM staff_accounts ORDER BY id DESC').all().map(publicStaff) });
  });

  app.post('/api/admin/staff', writeLimiter, requireAdmin, (req, res) => {
    const parsed = adminStaffCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) });
    const { name, username, phone, secret, artistName } = parsed.data;
    if (isWeakSecret(secret)) return res.status(400).json({ error: 'That password is too common. Choose another.' });
    try {
      const info = db
        .prepare(
          `INSERT INTO staff_accounts (username, name, phone, artist_name, secret_hash, status) VALUES (?, ?, ?, ?, ?, 'active')`
        )
        .run(username, name, phone, artistName || name, hashSecret(secret));
      res.status(201).json({ ok: true, id: Number(info.lastInsertRowid) });
    } catch (e) {
      if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: 'That username is already taken.' });
      res.status(500).json({ error: 'Could not create account.' });
    }
  });

  app.patch('/api/admin/staff/:id', writeLimiter, requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const parsed = adminStaffPatchSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: parsed.success ? 'Invalid id.' : firstIssue(parsed) });
    const row = db.prepare('SELECT * FROM staff_accounts WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Staff account not found.' });
    const { status, artistName, resetSecret } = parsed.data;
    if (resetSecret && isWeakSecret(resetSecret)) return res.status(400).json({ error: 'That password is too common.' });
    db.prepare('UPDATE staff_accounts SET status = ?, artist_name = ?, secret_hash = ?, failed_attempts = 0, locked_until = 0 WHERE id = ?').run(
      status || row.status,
      artistName || row.artist_name,
      resetSecret ? hashSecret(resetSecret) : row.secret_hash,
      id
    );
    res.json({ ok: true });
  });

  app.delete('/api/admin/staff/:id', writeLimiter, requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id.' });
    db.prepare('DELETE FROM staff_accounts WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // ----- Owner: settings -----
  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    const { mfaSecret } = getSecurityConfig();
    res.json({ settings: readSettings(), security: { mfaEnabled: Boolean(mfaSecret), pinOverridden: Boolean(getOwnerPinHash()) } });
  });

  app.put('/api/admin/settings/:group', writeLimiter, requireAdmin, (req, res) => {
    const schema = settingsSchemas[req.params.group];
    if (!schema) return res.status(404).json({ error: 'Unknown settings group.' });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) });
    writeSetting(req.params.group, parsed.data);
    res.json({ ok: true, settings: readSettings() });
  });

  app.post('/api/admin/change-pin', loginLimiter, requireAdmin, (req, res) => {
    const parsed = changePinSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'New PIN must be at least 6 characters.' });
    const { adminPinHash } = getSecurityConfig();
    const currentHash = getOwnerPinHash() || adminPinHash;
    if (!verifyHashedSecret(parsed.data.currentPin, currentHash)) {
      return res.status(401).json({ error: 'Current PIN is incorrect.' });
    }
    if (isWeakSecret(parsed.data.newPin)) return res.status(400).json({ error: 'That PIN is too common. Choose another.' });
    writeSetting('owner_pin_hash', hashSecret(parsed.data.newPin));
    res.json({ ok: true });
  });
}

module.exports = { register, getOwnerPinHash, readSettings };
