/* ============================================================
   /api/notify.js — Vercel serverless function
   Sends email notification via Resend when a quote is submitted.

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

  const html = `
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

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: NOTIFY_FROM,
        to: [NOTIFY_TO],
        reply_to: email,
        subject: `New Quote Request — ${escHtml(name)} (${escHtml(service)})`,
        html,
      }),
    });

    if (!r.ok) {
      const body = await r.text();
      console.error('Resend API error:', r.status, body);
      return res.status(500).json({ error: 'Email send failed' });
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
