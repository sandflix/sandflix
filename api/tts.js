// Vercel Serverless Function for Sandflix AI Talk TTS
// Single consistent natural female voice (en-US-AvaMultilingualNeural) for Hindi, Hinglish & English.
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

let elevenAuthFailed = false;

async function synthesizeEdgeTts(text) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('en-US-AvaMultilingualNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { rate: '+6%', pitch: '+3Hz' });
  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    const clean = String(text || '').replace(/[*_#`~<>]/g, '').trim().slice(0, 800);
    if (!clean) return res.status(400).json({ error: 'Missing text' });

    // Priority 1: Live Colab T4 GPU / Dedicated Voice-Clone Endpoint (uses jessica_girl_ref.wav)
    const cloneEndpoint = process.env.VOICE_CLONE_ENDPOINT_URL || 'https://known-unknown-precious-operational.trycloudflare.com';
    let cloneErr = '';
    if (cloneEndpoint) {
      try {
        const cloneRes = await fetch(cloneEndpoint, {
          method: 'POST',
          signal: AbortSignal.timeout(9000),
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (compatible; SandflixTTS/1.0)',
            Accept: 'audio/wav, */*'
          },
          body: JSON.stringify({
            text: clean,
            api_key: process.env.VOICE_CLONE_API_KEY || undefined
          })
        });
        if (cloneRes.ok) {
          const cloneBuf = Buffer.from(await cloneRes.arrayBuffer());
          res.setHeader('Content-Type', cloneRes.headers.get('content-type') || 'audio/wav');
          res.setHeader('Content-Length', cloneBuf.length);
          res.setHeader('X-TTS-Source', 'colab-clone');
          return res.status(200).send(cloneBuf);
        }
        cloneErr = 'http_' + cloneRes.status;
      } catch (e) {
        cloneErr = e && e.message ? e.message.slice(0, 60) : 'fetch_err';
      }
    }

    const elevenKey = process.env.ELEVENLABS_API_KEY;
    if (elevenKey && !elevenAuthFailed) {
      try {
        const upstream = await fetch('https://api.elevenlabs.io/v1/text-to-speech/cgSgspJ2msm6clMCkdW9?optimize_streaming_latency=3', {
          method: 'POST',
          signal: AbortSignal.timeout(4500),
          headers: {
            'xi-api-key': elevenKey,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg'
          },
          body: JSON.stringify({
            text: clean,
            model_id: 'eleven_multilingual_v2',
            voice_settings: { stability: 0.35, similarity_boost: 0.85, style: 0.55 }
          })
        });
        if (upstream.ok) {
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Content-Length', buf.length);
          res.setHeader('X-TTS-Source', 'elevenlabs');
          if (cloneErr) res.setHeader('X-Clone-Err', cloneErr);
          return res.status(200).send(buf);
        }
        if (upstream.status === 401 || upstream.status === 403) {
          elevenAuthFailed = true;
        }
      } catch (_) {}
    }

    const edgeBuf = await synthesizeEdgeTts(clean);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', edgeBuf.length);
    res.setHeader('X-TTS-Source', 'edge-tts');
    if (cloneErr) res.setHeader('X-Clone-Err', cloneErr);
    return res.status(200).send(edgeBuf);
  } catch (err) {
    return res.status(500).json({ error: 'TTS upstream error' });
  }
}
