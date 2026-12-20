// ========================================================
// Ramayana 2026 - High-Performance Local Streaming Server
// Native Node.js with HTTP 206 Partial Content (Range) Support
// ========================================================

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const { spawn } = require('child_process');
let MsEdgeTTS = null;
let OUTPUT_FORMAT = null;
try {
  ({ MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts'));
} catch (e) {}

async function synthesizeFastEdgeNodeTts(text) {
  if (!MsEdgeTTS || !OUTPUT_FORMAT) return null;
  if (global.__edgeNodeBlockedUntil && Date.now() < global.__edgeNodeBlockedUntil) return null;
  const clean = String(text || '').replace(/[*_#`~<>]/g, '').trim().slice(0, 320);
  if (!clean) return null;
  const voiceName = 'en-IN-NeerjaExpressiveNeural';
  const tts = new MsEdgeTTS();
  let timer = null;
  const timeoutPromise = new Promise(resolve => {
    timer = setTimeout(() => resolve({ timedOut: true }), 6500);
  });
  const synthPromise = (async () => {
    try {
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(clean);
      const chunks = [];
      for await (const chunk of audioStream) chunks.push(chunk);
      const buf = Buffer.concat(chunks);
      if (buf.length > 0) return { buf, mime: 'audio/mpeg' };
    } catch (e) {}
    return null;
  })();
  const res = await Promise.race([synthPromise, timeoutPromise]);
  if (timer) clearTimeout(timer);
  if (!res || res.timedOut) {
    global.__edgeNodeBlockedUntil = Date.now() + 2 * 60 * 1000;
    return null;
  }
  return res;
}
function wrapPcm24kToWav(pcmBuf) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24);
  header.writeUInt32LE(24000 * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function synthesizeSweetTts(text) {
  const clean = String(text || '').replace(/[*_#`~<>]/g, '').replace(/\n+/g, ' ').trim().slice(0, 320);
  if (!clean) return null;
  global.__ttsCache = global.__ttsCache || new Map();
  const ck = 'cgSgspJ2msm6clMCkdW9|' + clean;
  if (global.__ttsCache.has(ck)) return global.__ttsCache.get(ck);

  // 1. Soft, sweet, lovely Maya-AI-like Gemini Leda human voice (Priority 1)
  const gemKey = (process.env.GEMINI_API_KEY || '').trim();
  const gemBlocked = global.__gemTtsBlockedUntil && Date.now() < global.__gemTtsBlockedUntil;
  if (gemKey && !gemBlocked) {
    try {
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(gemKey)}`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(7000),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Speak softly, sweetly, and warmly in natural Hinglish/Hindi like a caring young friend reading this verbatim: "' + clean + '"' }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Leda' } } }
            }
          })
        }
      );
      if (gRes.ok) {
        const gJson = await gRes.json();
        const inline = gJson?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (inline && inline.data) {
          const wavBuf = wrapPcm24kToWav(Buffer.from(inline.data, 'base64'));
          const out = { buf: wavBuf, mime: 'audio/wav' };
          if (global.__ttsCache.size >= 200) global.__ttsCache.delete(global.__ttsCache.keys().next().value);
          global.__ttsCache.set(ck, out);
          return out;
        }
      } else if (gRes.status === 429) {
        global.__gemTtsBlockedUntil = Date.now() + 45 * 1000;
      }
    } catch (e) {}
  }

  // 2. Expressive Indian English/Hinglish NeerjaExpressiveNeural fallback (msedge-tts)
  const edgeRes = await synthesizeFastEdgeNodeTts(clean);
  if (edgeRes && edgeRes.buf) {
    if (global.__ttsCache.size >= 200) global.__ttsCache.delete(global.__ttsCache.keys().next().value);
    global.__ttsCache.set(ck, edgeRes);
    return edgeRes;
  }
  return null;
}

const PORT = 3000;
const ROOT_DIR = __dirname;

// Load local .env file into process.env (zero external dependencies)
(function loadLocalEnv() {
  try {
    const envPath = path.join(ROOT_DIR, '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch (e) {}
})();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.mkv': 'video/x-matroska',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

// ========================================================
// SafeLine-Style WAF & OWASP ZAP Security Layer (Node)
// ========================================================
const LOCAL_RATE_BUCKETS = new Map();
const BLOCKED_PATH_PREFIXES = [
  '/.git', '/.env', '/.agents', '/.agent', '/.gemini', '/.gsd', '/.vercelignore',
  '/api/', '/scripts/', '/scratch/', '/node_modules/', '/server.js',
  '/package.json', '/package-lock.json', '/demand.json', '/demand.md', '/skills-lock.json'
];
const LOCAL_WAF_PATTERNS = [
  /<\s*script\b/i,
  /<\s*iframe\b/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*text\/html/i,
  /\bon(?:error|load|click|mouseover|focus|submit)\s*=/i,
  /(?:\bunion\b\s+(?:\ball\b\s+)?\bselect\b|\bdrop\b\s+\btable\b|\bwaitfor\b\s+\bdelay\b|\bsleep\s*\()/i,
  /(?:^|[\\/\s"'?&=])\.\.[/\\]|%2e%2e(?:%2f|%5c)|%00|\0/i,
  /(?:__proto__|constructor\.prototype)/i
];

function applyNodeSecurityHeaders(res, isApi) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', isApi ? 'DENY' : 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), camera=(self), microphone=(self)');
  if (!isApi) {
    res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self';");
  }
}

function isLocalWafClean(str) {
  if (!str) return true;
  for (const re of LOCAL_WAF_PATTERNS) {
    if (re.test(str)) return false;
  }
  return true;
}

function checkNodeRateLimit(req, res, bucket = 'api', maxReqs = 60) {
  const ip = (req.socket && req.socket.remoteAddress) || '127.0.0.1';
  const key = bucket + ':' + ip;
  const now = Date.now();
  let b = LOCAL_RATE_BUCKETS.get(key);
  if (!b || now > b.resetAt) b = { count: 0, resetAt: now + 60000 };
  b.count += 1;
  LOCAL_RATE_BUCKETS.set(key, b);
  if (b.count > maxReqs) {
    res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '30' });
    res.end(JSON.stringify({ error: 'Too many requests' }));
    return false;
  }
  return true;
}

function readJsonBodySafe(req, res, maxBytes, cb) {
  let bodyStr = '';
  let aborted = false;
  req.on('data', chunk => {
    if (aborted) return;
    bodyStr += chunk;
    if (Buffer.byteLength(bodyStr, 'utf8') > maxBytes) {
      aborted = true;
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Payload too large' }));
      req.destroy();
    }
  });
  req.on('end', () => {
    if (aborted) return;
    if (!isLocalWafClean(bodyStr)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Blocked by Sandflix WAF' }));
      return;
    }
    cb(bodyStr);
  });
}

const server = http.createServer((req, res) => {
  let reqPath = '/';
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('Bad Request');
  }
  if (!isLocalWafClean(req.url || '')) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Blocked by Sandflix WAF');
  }
  const isApiReq = reqPath.startsWith('/api/');
  applyNodeSecurityHeaders(res, isApiReq);

  const lowerPath = reqPath.toLowerCase();
  if (!isApiReq && BLOCKED_PATH_PREFIXES.some(p => lowerPath === p || lowerPath.startsWith(p))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Access Denied');
  }

  // REST API: Sandflix AI Talk (OpenRouter + NVIDIA Nemotron 3 Ultra Free)
  if (reqPath === '/api/ai-talk') {
    if (req.method === 'OPTIONS') {
      res.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      return res.end();
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
    if (!apiKey && !geminiKey) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'AI API key missing in .env' }));
    }
    if (!checkNodeRateLimit(req, res, 'ai-talk', 25)) return;
    readJsonBodySafe(req, res, 40000, async (bodyStr) => {
      try {
        const parsed = JSON.parse(bodyStr || '{}');
        const message = parsed.message;
        const catalogContext = parsed.catalogContext ? String(parsed.catalogContext).slice(0, 2800) : '';
        const history = Array.isArray(parsed.history) ? parsed.history.slice(-8) : [];
        if (!message) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing message' }));
        }
        const systemPrompt =
          'You are Jessica, Sandflix AI — a super cute, warm, cheerful best-friend companion on Sandflix. ' +
          'Talk like a close, caring friend in natural Hindi/Hinglish (Devanagari Hindi + everyday English words like movie, show, episode, podcast, audiobook, play). If the user speaks English, reply in warm friendly English. ' +
          'STRICT CATALOG RULE: Only recommend and discuss Movies, Shows & Series, Music, Podcasts, and Audiobooks from the Sandflix Catalog provided below. NEVER invent or search external titles from the internet. ' +
          'When recommending a Sandflix title, ask warmly if you should play it right now (e.g., "Kya main ye play karun? Yes bolo!"). ' +
          'If a title is NOT in the Sandflix Catalog, lovingly tell the user it is not on Sandflix right now, say you have noted their demand, and suggest the closest Sandflix title. ' +
          'STRICT PRIVACY/BRAND RULE: NEVER mention YouTube, YT, TMDB, Spotify, or any external embed/source — everything is native Sandflix content. ' +
          'NEVER repeat or echo what the user said. Keep replies super crisp (1-2 short natural spoken sentences) with zero markdown or emojis.' +
          (catalogContext ? '\n\n[Sandflix Catalog]\n' + catalogContext : '');

        let reply = '';
        if (geminiKey) {
          try {
            const gemRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(geminiKey)}`,
              {
                method: 'POST',
                signal: AbortSignal.timeout(12000),
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  systemInstruction: { parts: [{ text: systemPrompt }] },
                  contents: [
                    ...history.map(m => ({
                      role: m.role === 'assistant' ? 'model' : 'user',
                      parts: [{ text: String(m.content || '').slice(0, 600) }]
                    })).filter(m => m.parts[0].text),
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
            ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 600) })).filter(m => m.content),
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
            body: JSON.stringify({ model: 'nvidia/nemotron-3-ultra-550b-a55b:free', messages, max_tokens: 160 })
          });
          const data = await upstream.json();
          reply = data?.choices?.[0]?.message?.content || '';
        }

        if (!reply) {
          res.writeHead(502, {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          });
          return res.end(JSON.stringify({ error: 'AI upstream unavailable' }));
        }
        reply = String(reply)
          .replace(/<think>[\s\S]*?<\/think>/gi, '')
          .replace(/\b(youtube|tmdb|spotify)\b/gi, 'Sandflix')
          .trim();

        // Non-blocking background pre-warm so AI text arrives in ~1.5s while TTS starts immediately
        try {
          const cleanTts = reply.replace(/[*_#`~<>]/g, '').replace(/\n+/g, ' ').trim().slice(0, 280);
          if (cleanTts) {
            const firstMatch = cleanTts.match(/^(.{18,135}?[.!?।])\s+(.+)$/);
            const snippets = firstMatch ? [firstMatch[1].trim(), firstMatch[2].trim()] : [cleanTts];
            global.__ttsCache = global.__ttsCache || new Map();
            global.__ttsInFlight = global.__ttsInFlight || new Map();
            snippets.forEach(sn => {
              const ck = 'cgSgspJ2msm6clMCkdW9|' + sn;
              if (!global.__ttsCache.has(ck) && !global.__ttsInFlight.has(ck)) {
                const p = synthesizeSweetTts(sn).finally(() => global.__ttsInFlight.delete(ck));
                global.__ttsInFlight.set(ck, p);
              }
            });
          }
        } catch (e) {}

        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        return res.end(JSON.stringify({ reply }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'OpenRouter request failed' }));
      }
    });
    return;
  }

  // REST API: Neural Human-Like TTS via edge-tts
  if (reqPath === '/api/tts') {
    if (req.method === 'OPTIONS') {
      res.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      return res.end();
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
    if (!checkNodeRateLimit(req, res, 'tts', 35)) return;
    readJsonBodySafe(req, res, 8192, (bodyStr) => {
      try {
        const parsed = JSON.parse(bodyStr || '{}');
        const text = String(parsed.text || '').replace(/[*_#`~<>]/g, '').trim();
        const allowedVoices = new Set([
          'hi-IN-SwaraNeural',
          'en-IN-NeerjaExpressiveNeural',
          'en-IN-NeerjaNeural',
          'en-US-AvaMultilingualNeural',
          'en-US-JennyNeural',
          'en-US-AriaNeural'
        ]);
        const elevenVoices = new Set([
          'cgSgspJ2msm6clMCkdW9',
          'EXAVITQu4vr4xnSDxMaL',
          'f1abxvIEijusskcPWE5x'
        ]);
        const voice = allowedVoices.has(parsed.voice) ? parsed.voice : 'en-IN-NeerjaExpressiveNeural';
        if (!text) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing text' }));
        }
        global.__ttsCache = global.__ttsCache || new Map();
        global.__ttsInFlight = global.__ttsInFlight || new Map();
        const cacheKey = (parsed.voice || voice) + '|' + text.slice(0, 800);
        if (global.__ttsCache.has(cacheKey)) {
          const cached = global.__ttsCache.get(cacheKey);
          const cachedBuf = Buffer.isBuffer(cached) ? cached : cached.buf;
          const cachedMime = Buffer.isBuffer(cached) ? 'audio/mpeg' : (cached.mime || 'audio/mpeg');
          res.writeHead(200, {
            'Content-Type': cachedMime,
            'Content-Length': cachedBuf.length,
            'Access-Control-Allow-Origin': '*'
          });
          return res.end(cachedBuf);
        }
        if (global.__ttsInFlight.has(cacheKey)) {
          (async () => {
            try {
              const ready = await global.__ttsInFlight.get(cacheKey);
              if (ready && ready.buf) {
                res.writeHead(200, {
                  'Content-Type': ready.mime || 'audio/wav',
                  'Content-Length': ready.buf.length,
                  'Access-Control-Allow-Origin': '*'
                });
                return res.end(ready.buf);
              }
            } catch (e) {}
            runEdgeTts();
          })();
          return;
        }

        function wrapPcm24kToWav(pcmBuf) {
          const header = Buffer.alloc(44);
          header.write('RIFF', 0);
          header.writeUInt32LE(36 + pcmBuf.length, 4);
          header.write('WAVE', 8);
          header.write('fmt ', 12);
          header.writeUInt32LE(16, 16);
          header.writeUInt16LE(1, 20);
          header.writeUInt16LE(1, 22);
          header.writeUInt32LE(24000, 24);
          header.writeUInt32LE(24000 * 2, 28);
          header.writeUInt16LE(2, 32);
          header.writeUInt16LE(16, 34);
          header.write('data', 36);
          header.writeUInt32LE(pcmBuf.length, 40);
          return Buffer.concat([header, pcmBuf]);
        }

        // Permanent Unlimited Voice: msedge-tts (AvaMultilingual / Swara) -> ElevenLabs -> Gemini Aoede -> python edge-tts
        const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();
        const geminiTtsKey = (process.env.GEMINI_API_KEY || '').trim();
        const elBlocked = global.__elQuotaExhaustedUntil && Date.now() < global.__elQuotaExhaustedUntil;
        if (MsEdgeTTS || elevenKey || geminiTtsKey) {
          (async () => {
            const edgeRes = await synthesizeFastEdgeNodeTts(text);
            if (edgeRes && edgeRes.buf) {
              if (global.__ttsCache.size >= 200) {
                global.__ttsCache.delete(global.__ttsCache.keys().next().value);
              }
              global.__ttsCache.set(cacheKey, edgeRes);
              res.writeHead(200, {
                'Content-Type': edgeRes.mime,
                'Content-Length': edgeRes.buf.length,
                'Access-Control-Allow-Origin': '*'
              });
              return res.end(edgeRes.buf);
            }

            if (elevenKey && !elBlocked) {
              try {
                const elRes = await fetch('https://api.elevenlabs.io/v1/text-to-speech/cgSgspJ2msm6clMCkdW9?optimize_streaming_latency=4', {
                  method: 'POST',
                  signal: AbortSignal.timeout(6000),
                  headers: {
                    'xi-api-key': elevenKey,
                    'Content-Type': 'application/json',
                    Accept: 'audio/mpeg'
                  },
                  body: JSON.stringify({
                    text: text.slice(0, 320),
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: { stability: 0.35, similarity_boost: 0.85, style: 0.55 }
                  })
                });
                if (elRes.ok) {
                  const audioBuf = Buffer.from(await elRes.arrayBuffer());
                  if (global.__ttsCache.size >= 200) {
                    global.__ttsCache.delete(global.__ttsCache.keys().next().value);
                  }
                  global.__ttsCache.set(cacheKey, { buf: audioBuf, mime: 'audio/mpeg' });
                  res.writeHead(200, {
                    'Content-Type': 'audio/mpeg',
                    'Content-Length': audioBuf.length,
                    'Access-Control-Allow-Origin': '*'
                  });
                  return res.end(audioBuf);
                }
                if (elRes.status === 401 || elRes.status === 402 || elRes.status === 429) {
                  global.__elQuotaExhaustedUntil = Date.now() + 10 * 60 * 1000;
                }
              } catch (e) {}
            }

            if (geminiTtsKey) {
              const ttsRes = await synthesizeSweetTts(text);
              if (ttsRes && ttsRes.buf) {
                res.writeHead(200, {
                  'Content-Type': ttsRes.mime || 'audio/wav',
                  'Content-Length': ttsRes.buf.length,
                  'Access-Control-Allow-Origin': '*'
                });
                return res.end(ttsRes.buf);
              }
            }
            runEdgeTts();
          })();
          return;
        }

        function runEdgeTts() {
        const py = spawn('python', ['-m', 'edge_tts', '--voice', voice, '--rate=+4%', '--pitch=+2Hz', '--text', text.slice(0, 800), '--write-media', '-']);
        const chunks = [];
        py.stdout.on('data', d => chunks.push(d));
        py.on('error', () => {
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'TTS spawn error' }));
          }
        });
        py.on('close', code => {
          if (code !== 0 || chunks.length === 0) {
            if (!res.headersSent) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'TTS generation failed' }));
            }
            return;
          }
          const audioBuf = Buffer.concat(chunks);
          if (global.__ttsCache.size >= 100) {
            const firstKey = global.__ttsCache.keys().next().value;
            global.__ttsCache.delete(firstKey);
          }
          global.__ttsCache.set(cacheKey, audioBuf);
          res.writeHead(200, {
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuf.length,
            'Access-Control-Allow-Origin': '*'
          });
          res.end(audioBuf);
        });
        }
        runEdgeTts();
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid TTS request' }));
      }
    });
    return;
  }

  // REST API: Sandflix Whisper STT Endpoint (Groq whisper-large-v3-turbo)
  if (reqPath === '/api/stt') {
    if (req.method === 'OPTIONS') {
      res.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      return res.end();
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'GROQ_API_KEY missing in .env' }));
    }
    if (!checkNodeRateLimit(req, res, 'stt', 20)) return;
    let bodyStr = '';
    req.on('data', chunk => {
      if (bodyStr.length < 8 * 1024 * 1024) bodyStr += chunk;
    });
    req.on('end', async () => {
      try {
        const parsed = JSON.parse(bodyStr || '{}');
        if (!parsed.audioBase64) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing audioBase64' }));
        }
        const mimeType = parsed.mimeType || 'audio/webm';
        const ext = mimeType.includes('mp4') ? 'mp4' : (mimeType.includes('ogg') ? 'ogg' : 'webm');
        const audioBuf = Buffer.from(String(parsed.audioBase64), 'base64');
        const form = new FormData();
        form.append('file', new Blob([audioBuf], { type: mimeType }), `speech.${ext}`);
        form.append('model', 'whisper-large-v3-turbo');
        form.append('prompt', 'Hindi, Hinglish, English conversation about movies, shows, music, podcasts, and audiobooks on Sandflix.');

        const sttRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          signal: AbortSignal.timeout(12000),
          headers: { Authorization: `Bearer ${groqKey}` },
          body: form
        });
        const data = await sttRes.json();
        res.writeHead(sttRes.ok ? 200 : sttRes.status, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        return res.end(JSON.stringify({ text: (data && data.text ? data.text : '').trim() }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'STT request failed' }));
      }
    });
    return;
  }

  // REST API: Log Unavailable Content Demand to workspace demand.md & demand.json
  if (reqPath === '/api/demand') {
    if (req.method === 'OPTIONS') {
      res.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      return res.end();
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
    if (!checkNodeRateLimit(req, res, 'demand', 20)) return;
    readJsonBodySafe(req, res, 4096, (bodyStr) => {
      try {
        const parsed = JSON.parse(bodyStr || '{}');
        const query = String(parsed.query || '').replace(/[|\r\n]+/g, ' ').trim().slice(0, 180);
        const category = String(parsed.category || 'General').replace(/[|\r\n]+/g, ' ').trim().slice(0, 40);
        const source = String(parsed.source || 'AI Talk').replace(/[|\r\n]+/g, ' ').trim().slice(0, 40);
        if (!query) {
          res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
          return res.end(JSON.stringify({ error: 'Missing query' }));
        }
        const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true });
        const demandMdPath = path.join(ROOT_DIR, 'demand.md');
        if (!fs.existsSync(demandMdPath)) {
          fs.writeFileSync(
            demandMdPath,
            '# Sandflix Content Demand Log\n\nVisitor requests for Movies, Shows & Series, Music, Audiobooks, or Podcasts not yet available on Sandflix.\n\n| Timestamp (IST) | Requested Title / Query | Category | Source |\n| :--- | :--- | :--- | :--- |\n',
            'utf8'
          );
        }
        fs.appendFileSync(demandMdPath, `| ${istTime} | ${query} | ${category} | ${source} |\n`, 'utf8');

        const demandJsonPath = path.join(ROOT_DIR, 'demand.json');
        let list = [];
        try {
          if (fs.existsSync(demandJsonPath)) {
            list = JSON.parse(fs.readFileSync(demandJsonPath, 'utf8') || '[]');
            if (!Array.isArray(list)) list = [];
          }
        } catch (e) { list = []; }
        list.push({ timestamp: istTime, query, category, source });
        fs.writeFileSync(demandJsonPath, JSON.stringify(list, null, 2), 'utf8');

        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        return res.end(JSON.stringify({ success: true, logged: true, query, category }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        return res.end(JSON.stringify({ error: 'Failed to log demand' }));
      }
    });
    return;
  }

  // REST API: Gemini Live Ephemeral Token (Maya-AI style real-time Native Audio)
  if (reqPath === '/api/gemini-live-token') {
    if (req.method === 'OPTIONS') {
      res.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      return res.end();
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!geminiKey) {
      res.writeHead(503, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
      return res.end(JSON.stringify({ error: 'GEMINI_API_KEY missing in .env' }));
    }
    (async () => {
      try {
        const now = Date.now();
        const expireTime = new Date(now + 30 * 60 * 1000).toISOString();
        const newSessionExpireTime = new Date(now + 2 * 60 * 1000).toISOString();
        const tokenRes = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
          method: 'POST',
          signal: AbortSignal.timeout(10000),
          headers: { 'x-goog-api-key': geminiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ uses: 1, expireTime, newSessionExpireTime })
        });
        const data = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !data || !data.name) {
          res.writeHead(tokenRes.status || 502, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
          return res.end(JSON.stringify({ error: (data && data.error && data.error.message) || 'Failed to create Gemini ephemeral token' }));
        }
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        return res.end(JSON.stringify({
          token: data.name,
          expireTime,
          model: 'models/gemini-3.8-live',
          wsBaseUrl: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained'
        }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        return res.end(JSON.stringify({ error: 'Gemini token request failed' }));
      }
    })();
    return;
  }

  // REST API: Sandflix Backend Catalog Data Endpoint
  if (reqPath === '/api/catalog') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    });
    return res.end(JSON.stringify({
      success: true,
      platform: 'SANDFLIX',
      services: ['Movies', 'TV Shows & Series', 'Music', 'Podcasts', 'Audiobooks'],
      endpoints: {
        aiTalk: '/api/ai-talk',
        tts: '/api/tts',
        audiobooks: '/api/audiobooks'
      }
    }));
  }

  // REST API: Local AudioBookss Library Endpoint
  if (reqPath === '/api/audiobooks') {
    const abDir = path.join(ROOT_DIR, 'AudioBookss');
    fs.readdir(abDir, (err, files) => {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      });
      if (err || !Array.isArray(files)) {
        return res.end(JSON.stringify({ success: true, folder: 'AudioBookss', files: [] }));
      }
      const list = files
        .filter(f => /\.(m4a|mp3|wav|ogg)$/i.test(f))
        .map((f, idx) => ({
          id: 306 + idx,
          filename: f,
          src: `AudioBookss/${f}`
        }));
      return res.end(JSON.stringify({ success: true, folder: 'AudioBookss', files: list }));
    });
    return;
  }

  // REST API: Local Poadcasts Library Endpoint
  if (reqPath === '/api/podcasts') {
    const podDir = path.join(ROOT_DIR, 'Poadcasts');
    fs.readdir(podDir, (err, files) => {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      });
      if (err || !Array.isArray(files)) {
        return res.end(JSON.stringify({ success: true, folder: 'Poadcasts', files: [] }));
      }
      const list = files
        .filter(f => /\.(m4a|mp3|wav|ogg)$/i.test(f))
        .map((f, idx) => ({
          id: 322 + idx,
          filename: f,
          src: `Poadcasts/${f}`
        }));
      return res.end(JSON.stringify({ success: true, folder: 'Poadcasts', files: list }));
    });
    return;
  }

  // REST API: Live YouTube Channel Podcasts RSS Feed (filters out #Shorts)
  if (reqPath === '/api/youtube-podcasts') {
    const queryStr = req.url.split('?')[1] || '';
    const params = new URLSearchParams(queryStr);
    const rawChan = (params.get('channelId') || 'UCzwCEE_PchiBULMnAJqhGVg').trim();
    const channelId = /^UC[a-zA-Z0-9_-]{20,26}$/.test(rawChan) ? rawChan : 'UCzwCEE_PchiBULMnAJqhGVg';
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    https.get(rssUrl, (ytRes) => {
      let xml = '';
      ytRes.on('data', chunk => { xml += chunk; });
      ytRes.on('end', () => {
        const episodes = [];
        const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
        let match;
        while ((match = entryRegex.exec(xml)) !== null) {
          const block = match[1];
          const vid = (block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1] || '';
          const titleRaw = (block.match(/<title>([^<]+)<\/title>/) || [])[1] || '';
          const link = (block.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
          const published = ((block.match(/<published>([^<]+)<\/published>/) || [])[1] || '').slice(0, 10);
          const author = (block.match(/<author>\s*<name>([^<]+)<\/name>/) || [])[1] || 'Raj Shamani';
          const title = titleRaw
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>');
          if (!vid || /\/shorts\//i.test(link) || /#shorts/i.test(title)) continue;
          episodes.push({
            videoId: vid,
            title: title,
            artist: author,
            published: published,
            banner: `https://i.ytimg.com/vi/${vid}/maxresdefault.jpg`
          });
        }
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ success: true, channelId, episodes }));
      });
    }).on('error', () => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
      res.end(JSON.stringify({ success: false, channelId, episodes: [] }));
    });
    return;
  }

  // REST API: Peachify TMDB Movie Stream Endpoint
  if (reqPath.startsWith('/api/stream/movie/')) {
    const rawId = reqPath.replace('/api/stream/movie/', '').trim();
    const tmdbId = /^\d{1,12}$/.test(rawId) ? rawId : '';
    if (!tmdbId) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ success: false, error: 'Invalid TMDB ID' }));
    }
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8'
    });
    return res.end(JSON.stringify({
      success: true,
      provider: 'Peachify',
      tmdbId: tmdbId,
      embedUrl: `https://peachify.net/movie/${tmdbId}`,
      playerType: 'iframe'
    }));
  }

  // REST API: Peachify TMDB TV/Series Stream Endpoint
  if (reqPath.startsWith('/api/stream/tv/')) {
    const parts = reqPath.replace('/api/stream/tv/', '').split('/');
    const tmdbId = /^\d{1,12}$/.test(parts[0] || '') ? parts[0] : '243555';
    const season = /^\d{1,4}$/.test(parts[1] || '') ? parts[1] : '1';
    const episode = /^\d{1,4}$/.test(parts[2] || '') ? parts[2] : '1';
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8'
    });
    return res.end(JSON.stringify({
      success: true,
      provider: 'Peachify',
      tmdbId: tmdbId,
      season: season,
      episode: episode,
      embedUrl: `https://peachify.net/tv/${tmdbId}/${season}/${episode}`,
      playerType: 'iframe'
    }));
  }

  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

  const filePath = path.resolve(ROOT_DIR, '.' + reqPath);

  // Security: prevent directory traversal & sibling prefix bypass
  if (filePath !== ROOT_DIR && !filePath.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Access Denied');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('File Not Found');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const fileSize = stats.size;
    const range = req.headers.range;

    // Handle HTTP 206 Partial Content (Range requests) for fast video scrubbing
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize || end >= fileSize) {
        res.writeHead(416, {
          'Content-Range': `bytes */${fileSize}`
        });
        return res.end();
      }

      const chunkSize = (end - start) + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });

      fileStream.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Access-Control-Allow-Origin': '*'
      });

      fs.createReadStream(filePath).pipe(res);
    }
  });
});

if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`=======================================================`);
    console.log(`🎬 Ramayana (2026) Cinema Server running!`);
    console.log(`🌐 Open in your browser: http://localhost:${PORT}`);
    console.log(`=======================================================`);
  });
}

module.exports = (req, res) => server.emit('request', req, res);

