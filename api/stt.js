// Vercel Serverless Function for Sandflix AI Talk STT (Groq Whisper large-v3-turbo)
// Set GROQ_API_KEY in Vercel Environment Variables (free at console.groq.com)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    return res.status(503).json({ error: 'GROQ_API_KEY not configured' });
  }

  try {
    const { audioBase64, mimeType = 'audio/webm' } = req.body || {};
    if (!audioBase64) return res.status(400).json({ error: 'Missing audioBase64' });

    const audioBuf = Buffer.from(String(audioBase64), 'base64');
    const ext = mimeType.includes('mp4') ? 'mp4' : (mimeType.includes('ogg') ? 'ogg' : 'webm');
    const form = new FormData();
    form.append('file', new Blob([audioBuf], { type: mimeType }), `speech.${ext}`);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('prompt', 'Hindi, Hinglish, English conversation about movies, shows, music, podcasts, and audiobooks on Sandflix.');

    const upstream = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: { Authorization: `Bearer ${groqKey}` },
      body: form
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error?.message || 'Whisper STT failed' });
    }

    return res.status(200).json({ text: (data && data.text ? data.text : '').trim() });
  } catch (err) {
    return res.status(500).json({ error: 'STT upstream error' });
  }
}
