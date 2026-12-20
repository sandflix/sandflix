import { applySecurityHeaders, enforceOrigin, checkRateLimit, inspectWafInput } from './_waf.js';

// Vercel Serverless Function for Sandflix Gemini Live API Ephemeral Token
export default async function handler(req, res) {
  applySecurityHeaders(req, res, { methods: 'POST, OPTIONS' });

  if (req.method === 'OPTIONS') {
    if (!enforceOrigin(req, res)) return;
    return res.status(200).end();
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!enforceOrigin(req, res)) return;
  if (!checkRateLimit(req, res, 'gemini-live-token', 12, 60000)) return;

  const wafCheck = inspectWafInput(req.body, 2048);
  if (!wafCheck.ok) {
    return res.status(wafCheck.status).json({ error: wafCheck.reason });
  }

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
      wsBaseUrl: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained'
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gemini token upstream error' });
  }
}
