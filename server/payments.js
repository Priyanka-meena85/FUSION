const crypto = require('node:crypto');
const { timingSafeMatch } = require('./middleware/auth');
const { assertSafeOutboundUrl } = require('./security/ssrf');

/**
 * Production Integration Adapters (Razorpay + WhatsApp Business API)
 * Fails closed in production if Razorpay secrets are missing.
 */

async function createPaymentOrder({ amountInInr, receiptCode, customerName }) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (!keyId || !keySecret) {
    if (isProd) {
      throw new Error('Razorpay credentials are not configured in production.');
    }
    return {
      provider: 'local-simulation',
      orderId: `sim_order_${receiptCode}`,
      paymentId: `sim_pay_${receiptCode}`,
      signature: `sim_sig_${receiptCode}`,
      amount: Number(amountInInr) * 100,
      currency: 'INR',
      status: 'created',
    };
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const orderUrl = assertSafeOutboundUrl('https://api.razorpay.com/v1/orders', {
    allowedHosts: ['api.razorpay.com'],
  });
  const res = await fetch(orderUrl, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Number(amountInInr) * 100,
      currency: 'INR',
      receipt: receiptCode,
      notes: { customerName },
    }),
  });
  if (!res.ok) {
    throw new Error(`Razorpay order creation failed with status ${res.status}`);
  }
  const data = await res.json();
  return { provider: 'razorpay', keyId, orderId: data.id, ...data };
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

async function sendWhatsAppTemplate({ phone, templateName, params = [] }) {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;

  if (!apiUrl || !apiToken) {
    return {
      delivered: true,
      provider: 'local-simulation',
      phone,
      templateName,
      params,
    };
  }

  const safeWhatsappUrl = assertSafeOutboundUrl(apiUrl);
  const res = await fetch(safeWhatsappUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ phone, templateName, params }),
  });
  return { delivered: res.ok, provider: 'whatsapp-business-api' };
}

module.exports = {
  createPaymentOrder,
  verifyRazorpaySignature,
  fetchRazorpayPayment,
  verifyWebhookSignature,
  sendWhatsAppTemplate,
};
