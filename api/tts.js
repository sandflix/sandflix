// Vercel Serverless Function for Sandflix AI Talk TTS (ElevenLabs Multilingual v2)
// Set ELEVENLABS_API_KEY in Vercel Environment Variables for studio-grade human female voice.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const elevenKey = process.env.ELEVENLABS_API_KEY;
  if (!elevenKey) {
    return res.status(503).json({ error: 'ELEVENLABS_API_KEY not configured' });
  }

  try {
    const { text } = req.body || {};
    const clean = String(text || '').replace(/[*_#`~<>]/g, '').trim().slice(0, 800);
    if (!clean) return res.status(400).json({ error: 'Missing text' });

    // Permanent ElevenLabs Voice ID: f1abxvIEijusskcPWE5x (with Free-Plan premade fallback EXAVITQu4vr4xnSDxMaL)
    const primaryVoice = process.env.ELEVENLABS_VOICE_ID || 'f1abxvIEijusskcPWE5x';
    const callEleven = (vId) => fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vId}`, {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        'xi-api-key': elevenKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg'
      },
      body: JSON.stringify({
        text: clean,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.45, similarity_boost: 0.8 }
      })
    });
    let upstream = await callEleven(primaryVoice);
    if (upstream.status === 402 && primaryVoice !== 'EXAVITQu4vr4xnSDxMaL') {
      upstream = await callEleven('EXAVITQu4vr4xnSDxMaL');
    }

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'ElevenLabs TTS failed' });
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', buf.length);
    return res.status(200).send(buf);
  } catch (err) {
    return res.status(500).json({ error: 'TTS upstream error' });
  }
}
