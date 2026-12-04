const crypto = require('node:crypto');

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');
const revokedJtis = new Set();
let revocationStore = null;

function setRevocationStore(store) {
  revocationStore = store;
}

function isJtiRevoked(jti) {
  if (!jti) return false;
  if (revokedJtis.has(jti)) return true;
  if (revocationStore && typeof revocationStore.has === 'function') {
    return revocationStore.has(jti);
  }
  return false;
}
const WEAK_PROD_PINS = new Set(['1234', '12345', '123456', '0000', '2026', 'admin', 'password', 'root']);

function hashSecret(plainText) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainText), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyHashedSecret(plainText, storedHash) {
  if (typeof plainText !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const actualHex = crypto.scryptSync(plainText, salt, 64).toString('hex');
  return timingSafeMatch(actualHex, expectedHex);
}

function decodeBase32(str) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = String(str || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    bits += idx.toString(2).padStart(5, '0');
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

/**
 * RFC 6238 6-digit TOTP verification (±1 30s time step tolerance)
 */
function verifyTotpCode(base32Secret, code) {
  if (!base32Secret || typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
    return false;
  }
  const key = decodeBase32(base32Secret);
  if (key.length === 0) return false;
  const currentStep = Math.floor(Date.now() / 30000);
  for (let delta = -1; delta <= 1; delta++) {
    const step = currentStep + delta;
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(step));
    const hmac = crypto.createHmac('sha1', key).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const bin =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);
    const otp = String(bin % 1000000).padStart(6, '0');
    if (timingSafeMatch(otp, code.trim())) {
      return true;
    }
  }
  return false;
}

function getSecurityConfig() {
  const isProd = process.env.NODE_ENV === 'production';
  const adminPin = process.env.ADMIN_PIN;
  const adminPinHash = process.env.ADMIN_PIN_HASH;
  const sessionSecret = process.env.SESSION_SECRET;
  const mfaSecret = (process.env.ADMIN_MFA_SECRET || '').trim();

  if (isProd) {
    if (!adminPinHash && (!adminPin || adminPin.length < 4)) {
      throw new Error('FATAL: ADMIN_PIN_HASH or ADMIN_PIN (min 4 chars) must be set in production.');
    }
    if (adminPin && WEAK_PROD_PINS.has(adminPin.toLowerCase())) {
      throw new Error('FATAL: Weak/default ADMIN_PIN is not allowed in production.');
    }
    if (!sessionSecret || sessionSecret.length < 16) {
      throw new Error('FATAL: SESSION_SECRET environment variable must be set (min 16 chars) in production.');
    }
  }

  const effectivePin = adminPin || '2026';
  return {
    isProd,
    adminPin: effectivePin,
    adminPinHash: adminPinHash || hashSecret(effectivePin),
    sessionSecret: sessionSecret || EPHEMERAL_DEV_SECRET,
    mfaSecret,
  };
}

function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(payloadObj) {
  const { sessionSecret } = getSecurityConfig();
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const { sessionSecret } = getSecurityConfig();
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  if (!timingSafeMatch(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp <= Date.now()) return null;
    if (data.jti && isJtiRevoked(data.jti)) return null;
    return data;
  } catch {
    return null;
  }
}

function signAdminToken() {
  return signPayload({
    role: 'owner',
    jti: crypto.randomUUID(),
    exp: Date.now() + 24 * 3600 * 1000,
  });
}

function revokeAdminToken(token) {
  const data = verifySignedToken(token);
  if (data?.jti) {
    revokedJtis.add(data.jti);
    if (revocationStore && typeof revocationStore.add === 'function') {
      revocationStore.add(data.jti, data.exp);
    }
  }
}

function signStaffToken(staffId) {
  return signPayload({
    role: 'staff',
    staffId: Number(staffId),
    jti: crypto.randomUUID(),
    exp: Date.now() + 12 * 3600 * 1000,
  });
}

function extractStaffToken(req) {
  return req.cookies?.zovi_staff_session || '';
}

function signBookingToken(bookingId) {
  return signPayload({ role: 'bride', bookingId: Number(bookingId), exp: Date.now() + 90 * 24 * 3600 * 1000 });
}

function extractAdminToken(req) {
  return req.cookies?.fusion_admin_session || '';
}

function isTrustedOrigin(req) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  const allowed = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3001')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const origin = req.headers.origin;
  if (origin) {
    return allowed.includes(origin);
  }
  const referer = req.headers.referer;
  if (referer) {
    try {
      return allowed.includes(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return true; // Non-browser clients without Origin/Referer
}

function requireTrustedOrigin(req, res, next) {
  if (req.path.startsWith('/webhooks/')) {
    return next();
  }
  if (!isTrustedOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden: Untrusted origin (CSRF protection).' });
  }
  next();
}

function requireAdmin(req, res, next) {
  const data = verifySignedToken(extractAdminToken(req));
  if (!data || data.role !== 'owner') {
    return res.status(401).json({ error: 'Unauthorized: Valid owner session required' });
  }
  if (!isTrustedOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden: Untrusted origin for state-changing admin request' });
  }
  req.admin = data;
  next();
}

function requireStaff(req, res, next) {
  const data = verifySignedToken(extractStaffToken(req));
  if (!data || data.role !== 'staff' || !data.staffId) {
    return res.status(401).json({ error: 'Unauthorized: Staff sign-in required' });
  }
  if (!isTrustedOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden: Untrusted origin for state-changing staff request' });
  }
  req.staff = data;
  next();
}

function requireBookingAccess(req, res, next) {
  const adminData = verifySignedToken(extractAdminToken(req));
  if (adminData && adminData.role === 'owner') {
    if (!isTrustedOrigin(req)) {
      return res.status(403).json({ error: 'Forbidden: Untrusted origin' });
    }
    req.bookingAccess = { role: 'owner' };
    return next();
  }
  const bookingToken = req.headers['x-booking-token'] || req.cookies?.fusion_booking_token || '';
  const data = verifySignedToken(bookingToken);
  const targetId = Number(req.params.id);
  if (!data || data.role !== 'bride' || (targetId && data.bookingId !== targetId)) {
    return res.status(403).json({ error: 'Forbidden: Valid booking access token required' });
  }
  req.bookingAccess = data;
  next();
}

module.exports = {
  getSecurityConfig,
  hashSecret,
  verifyHashedSecret,
  verifyTotpCode,
  setRevocationStore,
  timingSafeMatch,
  signAdminToken,
  revokeAdminToken,
  signBookingToken,
  signStaffToken,
  extractStaffToken,
  requireStaff,
  isWeakSecret: (s) => WEAK_PROD_PINS.has(String(s).toLowerCase()),
  verifySignedToken,
  extractAdminToken,
  requireTrustedOrigin,
  requireAdmin,
  requireBookingAccess,
};
