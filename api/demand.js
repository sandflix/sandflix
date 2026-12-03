// Vercel Serverless Function for logging unavailable Sandflix content demand
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { query, category = 'General', source = 'web' } = req.body || {};
    const clean = String(query || '').trim().slice(0, 200);
    if (!clean) return res.status(400).json({ error: 'Missing query' });
    return res.status(200).json({ success: true, logged: true, query: clean, category, source });
  } catch (err) {
    return res.status(500).json({ error: 'Demand log error' });
  }
}
