const crypto = require('node:crypto');
const { timingSafeMatch } = require('./middleware/auth');
const { assertSafeOutboundUrl } = require('./security/ssrf');

/**
 * Production Integration Adapters (Razorpay + WhatsApp Business API)
 * Fails closed in production if Razorpay secrets are missing.
 */

const DEFAULT_UPI_ID = '8503996575@ybl';

function getUpiConfig() {
  return {
    vpa: String(process.env.UPI_ID || DEFAULT_UPI_ID).trim(),
    payeeName: String(process.env.UPI_PAYEE_NAME || 'Zovi Atelier').trim(),
  };
}

/**
 * Direct UPI payment (no gateway). Builds a upi://pay deep link for the owner's VPA.
 * UPI to a personal VPA cannot be verified automatically: the customer submits the
 * 12-digit UTR and the owner confirms receipt from the admin dashboard.
 */
async function createPaymentOrder({ amountInInr, receiptCode, customerName }) {
  const { vpa, payeeName } = getUpiConfig();
  const amount = Number(amountInInr);
  const orderId = `upi_${receiptCode}`;
  const params = new URLSearchParams({
    pa: vpa,
    pn: payeeName,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `${receiptCode} ${String(customerName || '').slice(0, 30)}`.trim(),
    tr: receiptCode,
  });
  return {
    provider: 'upi',
    orderId,
    vpa,
    payeeName,
    amount,
    currency: 'INR',
    status: 'created',
    upiLink: `upi://pay?${params.toString().replaceAll('+', '%20')}`,
  };
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (!keySecret) {
    if (isProd) {
      return false; // Fail closed in production
    }
    return typeof signature === 'string' && signature.startsWith('sim_sig_');
  }

  if (!orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeMatch(expected, signature);
}

async function fetchRazorpayPayment({ paymentId, orderId, expectedAmountPaise }) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (!keyId || !keySecret) {
    if (isProd) {
      throw new Error('Razorpay credentials are not configured in production.');
    }
    // In development simulation, only sim_pay_* IDs are recognized as captured
    if (typeof paymentId === 'string' && paymentId.startsWith('sim_pay_')) {
      return {
        id: paymentId,
        order_id: orderId,
        amount: expectedAmountPaise,
        currency: 'INR',
        status: 'captured',
      };
    }
    return null;
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const payUrl = assertSafeOutboundUrl(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    { allowedHosts: ['api.razorpay.com'] }
  );
  const res = await fetch(payUrl, {
    method: 'GET',
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) {
    return null;
  }
  return res.json();
}

function verifyWebhookSignature(rawBodyBuffer, signature) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !Buffer.isBuffer(rawBodyBuffer) || typeof signature !== 'string') {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBodyBuffer)
    .digest('hex');
  return timingSafeMatch(expected, signature);
}

function isPlaceholder(value) {
  return /replace-with|replace_me|your-whatsapp-provider|example.com|changeme/i.test(String(value || ''));
}

/**
 * Best-effort WhatsApp notification. NEVER throws: a notification failure
 * must not fail a booking or payment request.
 */
async function sendWhatsAppTemplate({ phone, templateName, params = [] }) {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;

  if (!apiUrl || !apiToken || isPlaceholder(apiUrl) || isPlaceholder(apiToken)) {
    return { delivered: true, provider: 'local-simulation', phone, templateName, params };
  }

  try {
    const safeWhatsappUrl = assertSafeOutboundUrl(apiUrl);
    const res = await fetch(safeWhatsappUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone, templateName, params }),
      signal: AbortSignal.timeout(4000),
    });
    return { delivered: res.ok, provider: 'whatsapp-business-api' };
  } catch {
    return { delivered: false, provider: 'whatsapp-business-api', error: 'send_failed' };
  }
}

module.exports = {
  createPaymentOrder,
  verifyRazorpaySignature,
  fetchRazorpayPayment,
  verifyWebhookSignature,
  sendWhatsAppTemplate,
};
