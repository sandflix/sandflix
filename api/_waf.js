// Sandflix Security Engine — SafeLine WAF + OWASP ZAP Headers + MobSF Origin Shield
// Applied across Vercel Serverless Functions and Node server.js

const RATE_BUCKETS = new Map();

const TRUSTED_ORIGINS = new Set([
  'https://sandflix.github.io',
  'https://sandflix-delta.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);

export function isTrustedOrigin(origin) {
  if (!origin || typeof origin !== 'string') return false;
  const clean = origin.trim().replace(/\/+$/, '');
  if (TRUSTED_ORIGINS.has(clean)) return true;
  if (/^https:\/\/sandflix[a-z0-9-]*\.vercel\.app$/i.test(clean)) return true;
  return false;
}

export function applySecurityHeaders(req, res, opts = {}) {
  const origin = req && req.headers ? req.headers.origin : '';
  if (origin && isTrustedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else if (!origin) {
    res.setHeader('Access-Control-Allow-Origin', 'https://sandflix.github.io');
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', opts.methods || 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', opts.cacheControl || 'no-store, no-cache, must-revalidate, private');
}

export function enforceOrigin(req, res) {
  const origin = req && req.headers ? req.headers.origin : '';
  if (origin && !isTrustedOrigin(origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return false;
  }
  return true;
}

export function checkRateLimit(req, res, bucketKey = 'api', maxReqs = 45, windowMs = 60000) {
  const fwd = (req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || '';
  const ip = String(fwd).split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || 'unknown';
  const key = `${bucketKey}:${ip}`;
  const now = Date.now();

  let entry = RATE_BUCKETS.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
  }
  entry.count += 1;
  RATE_BUCKETS.set(key, entry);

  // Prevent unbounded bucket memory growth
  if (RATE_BUCKETS.size > 4000) {
    for (const [k, v] of RATE_BUCKETS.entries()) {
      if (now > v.resetAt) RATE_BUCKETS.delete(k);
    }
  }

  if (entry.count > maxReqs) {
    const retrySec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retrySec));
    res.status(429).json({ error: 'Too many requests. Please slow down.' });
    return false;
  }
  return true;
}

// SafeLine-inspired semantic attack & prototype-pollution patterns
const ATTACK_PATTERNS = [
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

export function hasPrototypePollutionKey(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 5) return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => hasPrototypePollutionKey(item, depth + 1));
  }
  for (const key of Object.keys(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return true;
    }
    if (Object.prototype.hasOwnProperty.call(obj, key) && hasPrototypePollutionKey(obj[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

export function inspectWafInput(value, maxLen = 20000) {
  if (value == null) return { ok: true };
  const str = typeof value === 'string' ? value : JSON.stringify(value);
  if (str.length > maxLen) {
    return { ok: false, status: 413, reason: 'Payload size limit exceeded' };
  }
  if (typeof value === 'object' && hasPrototypePollutionKey(value)) {
    return { ok: false, status: 403, reason: 'Blocked prototype pollution attempt' };
  }
  for (const re of ATTACK_PATTERNS) {
    if (re.test(str)) {
      return { ok: false, status: 403, reason: 'Blocked suspicious payload pattern' };
    }
  }
  return { ok: true };
}
