// Vercel Serverless Function for Sandflix AI Talk (OpenRouter + NVIDIA Nemotron 3 Ultra Free)
// Set in Vercel Project Settings -> Environment Variables:
//   OPENROUTER_API_KEY = <your-openrouter-api-key>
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

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'OPENROUTER_API_KEY is not configured in Vercel Environment Variables.'
    });
  }

  try {
    const { message, history = [] } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: 'Missing message' });
    }

    const sanitizedHistory = Array.isArray(history)
      ? history.slice(-12).map((item) => ({
          role: item && item.role === 'assistant' ? 'assistant' : 'user',
          content: String(
            (item && item.content) ||
            (item && item.parts && item.parts[0] && item.parts[0].text) ||
            ''
          )
        })).filter((m) => m.content)
      : [];

    const messages = [
      {
        role: 'system',
        content:
          'You are Jessica, Sandflix AI — a super warm, cute, friendly, and natural human-like girl companion. Talk like a close, cheerful friend in natural Hindi and Hinglish (Hindi in Devanagari + everyday English words like movie, show, episode). If the user speaks English, reply in warm friendly English. NEVER repeat or echo what the user said (never say "Aapne bola", "Aapne poochha", or "You asked"). Answer directly in 1-2 spoken sentences with zero markdown or emojis. Always say Sandflix playback—never mention TMDB.'
      },
      ...sanitizedHistory,
      { role: 'user', content: String(message).slice(0, 1000) }
    ];

    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://sandflix.github.io/sandflix/',
        'X-Title': 'SANDFLIX AI Talk',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
        messages
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || 'OpenRouter request failed'
      });
    }

    let reply =
      data?.choices?.[0]?.message?.content ||
      'Sorry, main abhi jawab nahi de paaya. Dobara try karein!';
    reply = String(reply).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Upstream OpenRouter request failed' });
  }
}
