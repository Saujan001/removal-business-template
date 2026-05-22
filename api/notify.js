/* ============================================================
   /api/notify.js — Vercel serverless function
   Sends two emails via Resend when a quote is submitted:
     1. Business notification to NOTIFY_TO
     2. Confirmation email to the customer

   Environment variables required (set in Vercel dashboard):
     RESEND_API_KEY   — your Resend API key (re_xxxxxxxxx)
     NOTIFY_TO        — email to receive notifications (e.g. info@aamaremoval.com.au)
     NOTIFY_FROM      — verified sender (e.g. quotes@aamaremoval.com.au)
   ============================================================ */

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { RESEND_API_KEY, NOTIFY_TO, NOTIFY_FROM } = process.env;

  if (!RESEND_API_KEY || !NOTIFY_TO || !NOTIFY_FROM) {
    console.warn('Resend env vars not configured — skipping email');
    return res.status(200).json({ ok: true, skipped: true });
  }

  const {
    name, phone, email, service,
    moving_from, moving_to, preferred_date, message
  } = req.body;

  /* --- 1. Business notification email --- */
  const businessHtml = `
    <h2>New Quote Request — AAMA Removal & Cleaning</h2>
    <table style="border-collapse:collapse;width:100%;font-family:sans-serif;font-size:15px">
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600;width:160px">Name</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${escHtml(name)}</td></tr>
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Phone</td><td style="padding:8px 12px;border-bottom:1px solid #eee"><a href="tel:${escHtml(phone)}">${escHtml(phone)}</a></td></tr>
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Email</td><td style="padding:8px 12px;border-bottom:1px solid #eee"><a href="mailto:${escHtml(email)}">${escHtml(email)}</a></td></tr>
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Service</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${escHtml(service)}</td></tr>
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Moving From</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${escHtml(moving_from)}</td></tr>
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Moving To</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${escHtml(moving_to)}</td></tr>
      <tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Preferred Date</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${escHtml(preferred_date)}</td></tr>
      ${message ? `<tr><td style="padding:8px 12px;background:#f5f5f5;font-weight:600">Message</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${escHtml(message)}</td></tr>` : ''}
    </table>
    <p style="margin-top:20px;font-family:sans-serif;font-size:13px;color:#888">Submitted via AAMA website at ${new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' })} AEST</p>
  `;

  /* --- 2. Customer confirmation email --- */
  const customerHtml = `
    <div style="font-family:sans-serif;font-size:16px;line-height:1.6;color:#1a1a1a;max-width:600px">
      <p>Hi ${escHtml(name)},</p>
      <p>Thank you for getting in touch with AAMA Removal &amp; Cleaning.</p>
      <p>We have received your enquiry and will call you back shortly to discuss your requirements and provide a free quote.</p>
      <p>If you need to speak to us urgently, call us anytime on <a href="tel:+61433703066" style="color:#C0392B;font-weight:600">0433 703 066</a> or <a href="tel:+61403730350" style="color:#C0392B;font-weight:600">0403 730 350</a>. We are available 24/7.</p>
      <p style="margin-top:32px">Warm regards,<br>
      <strong>AAMA Removal &amp; Cleaning Team</strong><br>
      Sydney, NSW</p>
    </div>
  `;

  const sendEmail = (payload) =>
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

  try {
    const [bizRes, custRes] = await Promise.all([
      sendEmail({
        from: NOTIFY_FROM,
        to: [NOTIFY_TO],
        reply_to: email,
        subject: `New Quote Request — ${escHtml(name)} (${escHtml(service)})`,
        html: businessHtml,
      }),
      sendEmail({
        from: NOTIFY_FROM,
        to: [email],
        subject: 'Thanks for your enquiry — AAMA Removal & Cleaning',
        html: customerHtml,
      }),
    ]);

    if (!bizRes.ok) {
      const body = await bizRes.text();
      console.error('Resend business email error:', bizRes.status, body);
      return res.status(500).json({ error: 'Business notification failed' });
    }

    if (!custRes.ok) {
      /* Non-fatal — business was notified; log and continue */
      const body = await custRes.text();
      console.warn('Resend customer confirmation error:', custRes.status, body);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Notify handler error:', err);
    return res.status(500).json({ error: 'Internal error' });
  }
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
