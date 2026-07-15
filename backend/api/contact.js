// Vercel serverless function — POST /api/contact
// Sends the contact-form message via Resend (https://resend.com, free tier).
// Set RESEND_API_KEY in your Vercel project's Environment Variables.
// Without it configured, this returns 503 and the frontend falls back to a mailto link.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { name, email, message } = req.body || {};
  if (!message || typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'Email service not configured' });
    return;
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: ['pranshu.one@gmail.com'],
        reply_to: email || undefined,
        subject: `Portfolio contact from ${name || 'someone'}`,
        text: `${message}\n\n— ${name || 'Anonymous'} (${email || 'no email provided'})`,
      }),
    });

    if (!r.ok) {
      const details = await r.text();
      res.status(502).json({ error: 'Email provider error', details });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Unexpected error' });
  }
}
