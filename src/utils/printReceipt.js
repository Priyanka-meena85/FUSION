export function openBridalReceiptPrint(confirmation, shift = 'Morning') {
  if (!confirmation) return;
  const total = Number(confirmation.total_price || 0);
  const advance = Number(confirmation.advance_amount || 0);
  const balance = Math.max(0, total - advance);
  const reporting = shift === 'Morning' ? '5:30 AM (Morning Phera)' : '2:00 PM (Evening Reception)';
  const safe = (v) => String(v ?? '').replace(/[<>]/g, '');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ZOVI Receipt - ${safe(confirmation.receiptCode)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, Georgia, serif; background: #070709; color: #F5F3EE; margin: 0; padding: 32px; }
    .card { max-width: 640px; margin: 0 auto; background: #121215; border: 1.5px solid #D9B56F; border-radius: 20px; padding: 32px; }
    .brand { text-align: center; border-bottom: 1px solid rgba(245,243,238,0.12); padding-bottom: 18px; margin-bottom: 20px; }
    .brand h1 { margin: 0; letter-spacing: 6px; font-size: 26px; color: #F5F3EE; }
    .brand p { margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #D9B56F; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-family: -apple-system, sans-serif; font-size: 13px; }
    td { padding: 10px 4px; border-bottom: 1px solid rgba(245,243,238,0.08); }
    td.label { color: rgba(245,243,238,0.62); }
    td.val { text-align: right; font-weight: 600; color: #F5F3EE; }
    .total { font-size: 16px; color: #D9B56F; font-weight: 700; }
    .foot { margin-top: 20px; font-family: sans-serif; font-size: 11px; color: rgba(245,243,238,0.68); line-height: 1.6; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <h1>ZOVI</h1>
      <p>Bridal &amp; Unisex Atelier · Official Booking Receipt</p>
    </div>
    <table>
      <tr><td class="label">Receipt ID</td><td class="val">${safe(confirmation.receiptCode)}</td></tr>
      <tr><td class="label">Client Name</td><td class="val">${safe(confirmation.customer_name)}</td></tr>
      <tr><td class="label">Event Date</td><td class="val">${safe(confirmation.event_date)}</td></tr>
      <tr><td class="label">Reporting Shift</td><td class="val">${reporting}</td></tr>
      <tr><td class="label">Package</td><td class="val">${safe(confirmation.package_name)}</td></tr>
      <tr><td class="label">Venue City</td><td class="val">${safe(confirmation.city)}</td></tr>
      <tr><td class="label">Assigned Director</td><td class="val">${safe(confirmation.artist_name)}</td></tr>
      <tr><td class="label">Package Total (incl. Travel)</td><td class="val">₹${total.toLocaleString('en-IN')}</td></tr>
      <tr><td class="label">Advance / Paid Now</td><td class="val">₹${advance.toLocaleString('en-IN')}</td></tr>
      <tr><td class="label total">Balance Due on D-Day</td><td class="val total">₹${balance.toLocaleString('en-IN')}</td></tr>
    </table>
    <div class="foot">
      <strong>Studio Address:</strong> Naka Madar, Near Jain Mandir, Ajmer, Rajasthan (+91 98290 00000)<br/>
      <strong>Policy:</strong> 1 Free reschedule allowed up to D-7. 100% Mini Jain-certified backup director guarantee included.
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=760,height=900');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  } else {
    window.print();
  }
}
