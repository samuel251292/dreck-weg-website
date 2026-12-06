// HTTP-Server ohne externe Abhängigkeiten: liefert die gebaute Website (dist/) aus
// und stellt die API für Anfragen, Bewertungen und den Betreiberbereich bereit.
import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { openDb } from './db.mjs';
import { validateInquiry, validateReview, looksLikeBot } from './validation.mjs';
import { loadSite } from './content.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

const SESSION_COOKIE = 'dw_admin';
const SESSION_TTL = 1000 * 60 * 60 * 8; // 8 Stunden
const MAX_BODY = 16 * 1024;

// Einfache Begrenzung pro IP und Aktion (im Speicher).
function createRateLimiter() {
  const hits = new Map();
  return (key, limit, windowMs) => {
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= limit) { hits.set(key, list); return false; }
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
    return true;
  };
}

function sha256(s) { return createHash('sha256').update(String(s)).digest(); }

export function createApp({ distDir, dataDir, adminPassword = '', production = false, trustProxy = false } = {}) {
  const site = loadSite();
  const db = openDb(dataDir);
  const allow = createRateLimiter();
  const sessions = new Map(); // token -> Ablaufzeit
  const adminEnabled = typeof adminPassword === 'string' && adminPassword.length >= 12;
  const adminHash = adminEnabled ? sha256(adminPassword) : null;

  const clientIp = (req) => {
    if (trustProxy) {
      const fwd = req.headers['x-forwarded-for'];
      if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
    }
    return req.socket.remoteAddress || 'unknown';
  };

  const send = (res, status, body, headers = {}) => {
    const isJson = typeof body !== 'string';
    const payload = isJson ? JSON.stringify(body) : body;
    res.writeHead(status, {
      ...SECURITY_HEADERS,
      'Content-Type': isJson ? MIME['.json'] : MIME['.txt'],
      'Cache-Control': 'no-store',
      ...headers,
    });
    res.end(payload);
  };

  const readJson = (req) => new Promise((resolve, reject) => {
    const type = req.headers['content-type'] || '';
    if (!type.includes('application/json')) return reject(Object.assign(new Error('Nur JSON erlaubt.'), { status: 415 }));
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('Anfrage zu groß.'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
        resolve(data);
      } catch { reject(Object.assign(new Error('Ungültige Daten.'), { status: 400 })); }
    });
    req.on('error', reject);
  });

  const parseCookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';').map((c) => {
    const i = c.indexOf('=');
    return i < 0 ? [c.trim(), ''] : [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1).trim())];
  }));

  const isAdmin = (req) => {
    const token = parseCookies(req)[SESSION_COOKIE];
    if (!token) return false;
    const exp = sessions.get(token);
    if (!exp || exp < Date.now()) { sessions.delete(token); return false; }
    return true;
  };

  // Schutz gegen Cross-Site-Anfragen bei schreibenden Aktionen.
  const sameOrigin = (req) => {
    const origin = req.headers.origin;
    if (!origin) return true; // z. B. curl/Tests; Cookie ist zusätzlich SameSite=Strict
    try { return new URL(origin).host === req.headers.host; } catch { return false; }
  };

  const cookie = (value, maxAgeSec) =>
    `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${production ? '; Secure' : ''}`;

  async function handleApi(req, res, url) {
    const ip = clientIp(req);
    const method = req.method;
    const p = url.pathname;

    if (method !== 'GET' && !sameOrigin(req)) return send(res, 403, { error: 'Nicht erlaubt.' });

    // --- Öffentliche Endpunkte ---
    if (p === '/api/inquiries' && method === 'POST') {
      if (!allow(`inq:${ip}`, 5, 15 * 60 * 1000)) return send(res, 429, { error: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut oder rufen Sie uns an.' });
      const body = await readJson(req);
      if (looksLikeBot(body)) return send(res, 200, { ok: true }); // still verwerfen
      const result = validateInquiry(body, site);
      if (!result.ok) return send(res, 422, { error: 'Bitte prüfen Sie die markierten Felder.', fields: result.errors });
      db.addInquiry(result.value);
      return send(res, 201, { ok: true });
    }

    if (p === '/api/reviews' && method === 'GET') {
      return send(res, 200, { reviews: db.listApprovedReviews() });
    }

    if (p === '/api/reviews' && method === 'POST') {
      if (!allow(`rev:${ip}`, 3, 60 * 60 * 1000)) return send(res, 429, { error: 'Zu viele Bewertungen in kurzer Zeit. Bitte versuchen Sie es später erneut.' });
      const body = await readJson(req);
      if (looksLikeBot(body)) return send(res, 200, { ok: true });
      const result = validateReview(body, site);
      if (!result.ok) return send(res, 422, { error: 'Bitte prüfen Sie die markierten Felder.', fields: result.errors });
      db.addReview(result.value);
      return send(res, 201, { ok: true });
    }

    // --- Betreiberbereich ---
    if (p === '/api/admin/login' && method === 'POST') {
      if (!adminEnabled) return send(res, 503, { error: 'Betreiberbereich ist nicht eingerichtet (ADMIN_PASSWORD fehlt).' });
      if (!allow(`login:${ip}`, 5, 15 * 60 * 1000)) return send(res, 429, { error: 'Zu viele Anmeldeversuche. Bitte warten Sie 15 Minuten.' });
      const body = await readJson(req);
      const ok = typeof body.password === 'string' && timingSafeEqual(sha256(body.password), adminHash);
      if (!ok) return send(res, 401, { error: 'Passwort falsch.' });
      const token = randomBytes(32).toString('hex');
      sessions.set(token, Date.now() + SESSION_TTL);
      return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(token, SESSION_TTL / 1000) });
    }

    if (p === '/api/admin/logout' && method === 'POST') {
      const token = parseCookies(req)[SESSION_COOKIE];
      if (token) sessions.delete(token);
      return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
    }

    if (p === '/api/admin/session' && method === 'GET') {
      return send(res, 200, { authenticated: isAdmin(req), enabled: adminEnabled });
    }

    if (p.startsWith('/api/admin/')) {
      if (!isAdmin(req)) return send(res, 401, { error: 'Bitte anmelden.' });
      if (p === '/api/admin/inquiries' && method === 'GET') return send(res, 200, { inquiries: db.listInquiries() });
      if (p === '/api/admin/reviews' && method === 'GET') return send(res, 200, { reviews: db.listReviews() });

      let m = /^\/api\/admin\/inquiries\/(\d+)$/.exec(p);
      if (m && method === 'PATCH') {
        const body = await readJson(req);
        if (!['neu', 'kontaktiert', 'angebot', 'erledigt'].includes(body.status)) return send(res, 422, { error: 'Ungültiger Status.' });
        return db.setInquiryStatus(Number(m[1]), body.status) ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Nicht gefunden.' });
      }
      if (m && method === 'DELETE') {
        return db.deleteInquiry(Number(m[1])) ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Nicht gefunden.' });
      }

      m = /^\/api\/admin\/reviews\/(\d+)$/.exec(p);
      if (m && method === 'PATCH') {
        const body = await readJson(req);
        if (!['approved', 'rejected', 'pending'].includes(body.status)) return send(res, 422, { error: 'Ungültiger Status.' });
        return db.setReviewStatus(Number(m[1]), body.status) ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Nicht gefunden.' });
      }
      if (m && method === 'DELETE') {
        return db.deleteReview(Number(m[1])) ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Nicht gefunden.' });
      }
    }

    return send(res, 404, { error: 'Nicht gefunden.' });
  }

  function serveStatic(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Methode nicht erlaubt');
    let rel;
    try { rel = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Ungültige Adresse'); }
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(distDir, '.' + rel);
    if (!file.startsWith(path.resolve(distDir) + path.sep)) return send(res, 403, 'Nicht erlaubt');

    let target = file;
    let st;
    try { st = statSync(target); if (st.isDirectory()) { target = path.join(target, 'index.html'); st = statSync(target); } }
    catch {
      try { target = path.join(distDir, '404.html'); st = statSync(target); }
      catch { return send(res, 404, 'Nicht gefunden'); }
      res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': MIME['.html'] });
      return req.method === 'HEAD' ? res.end() : createReadStream(target).pipe(res);
    }

    const ext = path.extname(target).toLowerCase();
    const isAsset = rel.startsWith('/assets/');
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': isAsset && production ? 'public, max-age=604800' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(target).pipe(res);
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
      else serveStatic(req, res, url);
    } catch (err) {
      const status = err.status || 500;
      if (status === 500) console.error('Serverfehler:', err.message); // keine Formulardaten loggen
      if (!res.headersSent) send(res, status, { error: status === 500 ? 'Interner Fehler. Bitte versuchen Sie es später erneut.' : err.message });
    }
  });

  server.on('close', () => db.close());
  return { server, adminEnabled };
}
