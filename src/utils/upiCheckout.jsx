import { useState } from 'react';
import { createRoot } from 'react-dom/client';

function UpiDialog({ payment, description, onSubmit, onCancel }) {
  const [utr, setUtr] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const amountLabel = Number(payment.amount).toLocaleString('en-IN');

  const copyVpa = async () => {
    try {
      await navigator.clipboard.writeText(payment.vpa);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const clean = utr.trim();
    if (!/^\d{12}$/.test(clean)) {
      setError('Enter the 12-digit UTR / transaction ID shown in your UPI app after paying.');
      return;
    }
    onSubmit(clean);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pay with UPI"
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
    >
      <form
        onSubmit={submit}
        style={{ background: '#fff', color: '#111', borderRadius: 16, maxWidth: 420, width: '100%', padding: 22, fontFamily: 'inherit', boxShadow: '0 20px 60px rgba(0,0,0,.35)' }}
      >
        <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Pay ₹{amountLabel} via UPI</h3>
        <p style={{ margin: '4px 0 14px', fontSize: 13, opacity: 0.65 }}>{description}</p>

        <a
          href={payment.upiLink}
          style={{ display: 'block', textAlign: 'center', background: '#111', color: '#fff', padding: '12px 14px', borderRadius: 10, fontWeight: 600, textDecoration: 'none' }}
        >
          Open UPI app &amp; pay ₹{amountLabel}
        </a>

        <div style={{ margin: '14px 0', padding: 12, background: '#F5F5F7', borderRadius: 10, fontSize: 13 }}>
          <div style={{ opacity: 0.65 }}>Or pay manually to this UPI ID ({payment.payeeName}):</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
            <strong style={{ fontFamily: 'monospace', fontSize: 15 }}>{payment.vpa}</strong>
            <button type="button" onClick={copyVpa} style={{ border: '1px solid #ccc', background: '#fff', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 12 }}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div style={{ marginTop: 6, opacity: 0.65 }}>Amount: ₹{amountLabel} · Note: {payment.orderId.replace(/^upi_/, '')}</div>
        </div>

        <label style={{ fontSize: 13, fontWeight: 600 }} htmlFor="upi-utr">After paying, enter the 12-digit UTR / transaction ID</label>
        <input
          id="upi-utr"
          inputMode="numeric"
          maxLength={12}
          value={utr}
          onChange={(e) => { setUtr(e.target.value.replace(/\D/g, '')); setError(''); }}
          placeholder="e.g. 412345678901"
          style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #ccc', borderRadius: 10, fontSize: 15, boxSizing: 'border-box' }}
        />
        {error && <p style={{ color: '#b00020', fontSize: 12, margin: '6px 0 0' }}>{error}</p>}

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="button" onClick={onCancel} style={{ flex: 1, padding: 11, borderRadius: 10, border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}>
            Cancel
          </button>
          <button type="submit" style={{ flex: 1, padding: 11, borderRadius: 10, border: 0, background: '#C59B38', color: '#111', fontWeight: 700, cursor: 'pointer' }}>
            I have paid
          </button>
        </div>
        <p style={{ fontSize: 11, opacity: 0.55, margin: '10px 0 0' }}>
          Your slot is confirmed once the salon verifies the payment (usually within a few hours).
        </p>
      </form>
    </div>
  );
}

/**
 * Opens a UPI payment dialog for the server-issued order.
 * Resolves { orderId, paymentId: <UTR> } after the customer submits their UTR.
 */
export function openUpiCheckout({ payment, description }) {
  if (!payment || !payment.orderId || !payment.upiLink) {
    return Promise.reject(new Error('Missing server-generated UPI payment order.'));
  }
  return new Promise((resolve, reject) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const close = () => {
      root.unmount();
      host.remove();
    };
    root.render(
      <UpiDialog
        payment={payment}
        description={description}
        onSubmit={(utr) => {
          close();
          resolve({ orderId: payment.orderId, paymentId: utr });
        }}
        onCancel={() => {
          close();
          const err = new Error('Payment cancelled. Your temporary hold remains active.');
          err.code = 'CHECKOUT_CANCELLED';
          reject(err);
        }}
      />
    );
  });
}
