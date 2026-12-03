// Vercel Serverless Function for Sandflix Gemini Live API Ephemeral Token
// Set GEMINI_API_KEY in Vercel Environment Variables (never expose in frontend JS).

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!geminiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const now = Date.now();
    const expireTime = new Date(now + 30 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(now + 2 * 60 * 1000).toISOString();

    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        'x-goog-api-key': geminiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        uses: 1,
        expireTime,
        newSessionExpireTime
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || !data || !data.name) {
      return res.status(upstream.status || 502).json({
        error: (data && data.error && data.error.message) || 'Failed to create Gemini ephemeral token'
      });
    }

    return res.status(200).json({
      token: data.name,
      expireTime,
      model: 'models/gemini-3.8-live',
      wsBaseUrl: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent'
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gemini token upstream error' });
  }
}
