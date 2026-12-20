// Vercel Serverless Function for Sandflix AI Talk (OpenRouter + NVIDIA Nemotron 3 Ultra Free)
// Set in Vercel Project Settings -> Environment Variables:
//   OPENROUTER_API_KEY = <your-openrouter-api-key>
// Never commit API keys to GitHub!

import { applySecurityHeaders, enforceOrigin, checkRateLimit, inspectWafInput } from './_waf.js';

export default async function handler(req, res) {
  applySecurityHeaders(req, res, { methods: 'POST, OPTIONS' });

  if (req.method === 'OPTIONS') {
    if (!enforceOrigin(req, res)) return;
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!enforceOrigin(req, res)) return;
  if (!checkRateLimit(req, res, 'ai-talk', 25, 60000)) return;

  const wafCheck = inspectWafInput(req.body, 36000);
  if (!wafCheck.ok) {
    return res.status(wafCheck.status).json({ error: wafCheck.reason });
  }

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (!apiKey && !geminiKey) {
    return res.status(503).json({
      error: 'AI API key is not configured in Vercel Environment Variables.'
    });
  }

  try {
    const { message, history = [], catalogContext = '' } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: 'Missing message' });
    }

    const sanitizedHistory = Array.isArray(history)
      ? history.slice(-8).map((item) => ({
          role: item && item.role === 'assistant' ? 'assistant' : 'user',
          content: String(
            (item && item.content) ||
            (item && item.parts && item.parts[0] && item.parts[0].text) ||
            ''
          )
        })).filter((m) => m.content)
      : [];

    const safeCatalog = catalogContext ? String(catalogContext).slice(0, 14000) : '';
    const systemPrompt =
      'You are Jessica, Sandflix AI — a super cute, warm, cheerful best-friend companion on Sandflix. ' +
      'Talk like a close, caring friend in natural Hindi/Hinglish (Devanagari Hindi + everyday English words like movie, show, episode, podcast, audiobook, play). If the user speaks English, reply in warm friendly English. ' +
      'STRICT CATALOG RULE: Only recommend and discuss Movies, Shows & Series, Music, Podcasts, and Audiobooks from the Sandflix Catalog provided below. NEVER invent or search external titles from the internet. ' +
      'When recommending a Sandflix title, ask warmly if you should play it right now (e.g., "Kya main ye play karun? Yes bolo!"). ' +
      'If a title is NOT in the Sandflix Catalog, lovingly tell the user it is not on Sandflix right now, say you have noted their demand, and suggest the closest Sandflix title. ' +
      'STRICT PRIVACY/BRAND RULE: NEVER mention YouTube, YT, TMDB, Spotify, or any external embed/source — everything is native Sandflix content. ' +
      'NEVER repeat or echo what the user said. Keep replies super crisp (1-2 short natural spoken sentences) with zero markdown or emojis.' +
      (safeCatalog ? '\n\n[Sandflix Catalog]\n' + safeCatalog : '');

    let reply = '';
    if (geminiKey) {
      try {
        const gemRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            signal: AbortSignal.timeout(7000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [
                ...sanitizedHistory.map((m) => ({
                  role: m.role === 'assistant' ? 'model' : 'user',
                  parts: [{ text: m.content.slice(0, 600) }]
                })),
                { role: 'user', parts: [{ text: String(message).slice(0, 800) }] }
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 160
              }
            })
          }
        );
        if (gemRes.ok) {
          const gData = await gemRes.json();
          reply = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        }
      } catch (e) {}
    }

    if (!reply && apiKey) {
      const messages = [
        { role: 'system', content: systemPrompt },
        ...sanitizedHistory,
        { role: 'user', content: String(message).slice(0, 800) }
      ];

      const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(9000),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://sandflix.github.io/sandflix/',
          'X-Title': 'SANDFLIX AI Talk',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
          messages,
          max_tokens: 160
        })
      });

      const data = await upstream.json();
      if (upstream.ok) {
        reply = data?.choices?.[0]?.message?.content || '';
      }
    }

    if (!reply) reply = 'Sorry dost, ek second phir se try karein!';
    reply = String(reply)
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/\b(youtube|tmdb|spotify)\b/gi, 'Sandflix')
      .trim();
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Upstream OpenRouter request failed' });
  }
}
