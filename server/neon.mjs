// Speicherung in Neon (Postgres) über Neons HTTP-Schnittstelle – ohne zusätzliche Pakete.
// Wird online auf Vercel verwendet; die Verbindung kommt aus DATABASE_URL,
// die Vercel beim Verbinden der Neon-Datenbank automatisch setzt.
// Gleiche Methoden wie der SQLite-Store in server/db.mjs.

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS inquiries (
    id BIGSERIAL PRIMARY KEY,
    created_at TEXT NOT NULL,
    service TEXT NOT NULL,
    wish_date TEXT,
    time_window TEXT,
    area TEXT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'neu'
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    created_at TEXT NOT NULL,
    name TEXT NOT NULL,
    service TEXT,
    rating INTEGER NOT NULL,
    text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    reviewed_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    expires_at BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rate_hits (
    key TEXT NOT NULL,
    at BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS rate_hits_key_at ON rate_hits (key, at)`,
  `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS frequency TEXT`,
];

export function sqlEndpoint(connectionString) {
  const { hostname } = new URL(connectionString);
  return `https://${hostname.replace(/^[^.]+\./, 'api.')}/sql`;
}

export function openNeon(connectionString) {
  const endpoint = sqlEndpoint(connectionString);

  async function q(query, params = []) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Neon-Connection-String': connectionString,
        'Neon-Raw-Text-Output': 'true',
        'Neon-Array-Mode': 'false',
      },
      body: JSON.stringify({ query, params }),
    });
    if (!res.ok) {
      // Nur Statuscode und Fehlermeldung der Datenbank, keine Formulardaten.
      let msg = '';
      try { msg = (await res.json()).message || ''; } catch { /* leer */ }
      throw new Error(`Datenbankfehler ${res.status}${msg ? `: ${msg}` : ''}`);
    }
    return res.json(); // { rows, rowCount, ... } – Werte kommen als Text
  }

  let ready = null;
  const init = () => (ready ??= (async () => { for (const s of SCHEMA) await q(s); })().catch((e) => { ready = null; throw e; }));
  const run = async (query, params) => { await init(); return q(query, params); };

  const now = () => new Date().toISOString();
  const num = (rows, ...keys) => rows.map((r) => { for (const k of keys) if (r[k] != null) r[k] = Number(r[k]); return r; });

  return {
    close() {},
    init,

    async addInquiry(i) {
      const r = await run(`INSERT INTO inquiries (created_at, service, wish_date, time_window, frequency, area, name, phone, email, message)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [now(), i.service, i.date, i.timeWindow, i.frequency ?? null, i.area, i.name, i.phone, i.email, i.message]);
      return Number(r.rows[0].id);
    },
    listInquiries: async () => num((await run('SELECT * FROM inquiries ORDER BY id DESC')).rows, 'id'),
    setInquiryStatus: async (id, status) => (await run('UPDATE inquiries SET status = $1 WHERE id = $2', [status, id])).rowCount,
    deleteInquiry: async (id) => (await run('DELETE FROM inquiries WHERE id = $1', [id])).rowCount,

    async addReview(r) {
      const res = await run('INSERT INTO reviews (created_at, name, service, rating, text) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [now(), r.name, r.service, r.rating, r.text]);
      return Number(res.rows[0].id);
    },
    listApprovedReviews: async () => num((await run(
      `SELECT id, created_at, name, service, rating, text FROM reviews WHERE status = 'approved' ORDER BY reviewed_at DESC`
    )).rows, 'id', 'rating'),
    listReviews: async () => num((await run('SELECT * FROM reviews ORDER BY id DESC')).rows, 'id', 'rating'),
    setReviewStatus: async (id, status) => (await run('UPDATE reviews SET status = $1, reviewed_at = $2 WHERE id = $3', [status, now(), id])).rowCount,
    deleteReview: async (id) => (await run('DELETE FROM reviews WHERE id = $1', [id])).rowCount,

    async createSession(tokenHash, expiresAt) {
      await run('DELETE FROM admin_sessions WHERE expires_at < $1', [Date.now()]);
      await run('INSERT INTO admin_sessions (token_hash, expires_at) VALUES ($1, $2)', [tokenHash, expiresAt]);
    },
    sessionValid: async (tokenHash, t) =>
      (await run('SELECT 1 FROM admin_sessions WHERE token_hash = $1 AND expires_at > $2', [tokenHash, t])).rows.length > 0,
    async deleteSession(tokenHash) { await run('DELETE FROM admin_sessions WHERE token_hash = $1', [tokenHash]); },

    // true = erlaubt, false = Limit erreicht. Zählt Versuche im Zeitfenster pro (gehashtem) Schlüssel.
    async hit(key, limit, windowMs) {
      const t = Date.now();
      const r = await run(`WITH c AS (SELECT count(*) AS n FROM rate_hits WHERE key = $1 AND at > $2),
        ins AS (INSERT INTO rate_hits (key, at) SELECT $1, $3 FROM c WHERE c.n < $4 RETURNING 1)
        SELECT (SELECT count(*) FROM ins) AS inserted`, [key, t - windowMs, t, limit]);
      if (Math.random() < 0.05) await run('DELETE FROM rate_hits WHERE at < $1', [t - 24 * 60 * 60 * 1000]);
      return Number(r.rows[0].inserted) > 0;
    },
  };
}
