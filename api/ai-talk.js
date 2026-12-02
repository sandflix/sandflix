// Vercel Serverless Function for Sandflix AI Talk
// Store your API key safely in Vercel Project Settings -> Environment Variables:
//   GEMINI_API_KEY = <your-key>
// Never commit API keys to GitHub!

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.'
    });
  }

  try {
    const { message, history = [] } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: 'Missing message' });
    }

    const contents = [
      ...history.slice(-12),
      { role: 'user', parts: [{ text: String(message) }] }
    ];

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: 'You are Sandflix AI, a warm, natural, human-like entertainment companion for Sandflix (Movies, TV Shows, Music, Podcasts, Audiobooks). Reply concisely in the user’s language (Hindi, Hinglish, or English).'
            }]
          },
          contents
        })
      }
    );

    const data = await upstream.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response right now.';
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Upstream AI request failed' });
  }
}
