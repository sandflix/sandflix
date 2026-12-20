import { applySecurityHeaders, enforceOrigin, checkRateLimit, inspectWafInput } from './_waf.js';

// Vercel Serverless Function for logging unavailable Sandflix content demand
export default async function handler(req, res) {
  applySecurityHeaders(req, res, { methods: 'POST, OPTIONS' });

  if (req.method === 'OPTIONS') {
    if (!enforceOrigin(req, res)) return;
    return res.status(200).end();
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!enforceOrigin(req, res)) return;
  if (!checkRateLimit(req, res, 'demand', 20, 60000)) return;

  const wafCheck = inspectWafInput(req.body, 4096);
  if (!wafCheck.ok) {
    return res.status(wafCheck.status).json({ error: wafCheck.reason });
  }

  try {
    const { query, category = 'General', source = 'web' } = req.body || {};
    const clean = String(query || '').trim().slice(0, 200);
    if (!clean) return res.status(400).json({ error: 'Missing query' });
    return res.status(200).json({ success: true, logged: true, query: clean, category, source });
  } catch (err) {
    return res.status(500).json({ error: 'Demand log error' });
  }
}
