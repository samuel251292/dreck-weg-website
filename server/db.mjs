// Speicherung von Anfragen und Bewertungen in einer SQLite-Datenbank (Node-eigenes Modul node:sqlite).
// Die Datenbank liegt im DATA_DIR – außerhalb des öffentlich ausgelieferten Ordners.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export function openDb(dataDir) {
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path.join(dataDir, 'dreckweg.sqlite'));
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      name TEXT NOT NULL,
      service TEXT,
      rating INTEGER NOT NULL,
      text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_at TEXT
    );
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );
  `);

  // Spalte „frequency“ (Rhythmus) nachrüsten, falls die Datenbank älter ist.
  if (!db.prepare('PRAGMA table_info(inquiries)').all().some((c) => c.name === 'frequency')) {
    db.exec('ALTER TABLE inquiries ADD COLUMN frequency TEXT');
  }

  // Begrenzung pro Aktion im Speicher (lokal reicht das; online übernimmt das die Datenbank).
  const hits = new Map();

  const now = () => new Date().toISOString();

  return {
    close: () => db.close(),

    addInquiry(i) {
      const r = db.prepare(`INSERT INTO inquiries (created_at, service, wish_date, time_window, frequency, area, name, phone, email, message)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(now(), i.service, i.date, i.timeWindow, i.frequency ?? null, i.area, i.name, i.phone, i.email, i.message);
      return Number(r.lastInsertRowid);
    },
    listInquiries: () => db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all(),
    setInquiryStatus: (id, status) => db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id).changes,
    deleteInquiry: (id) => db.prepare('DELETE FROM inquiries WHERE id = ?').run(id).changes,

    addReview(r) {
      const res = db.prepare(`INSERT INTO reviews (created_at, name, service, rating, text) VALUES (?, ?, ?, ?, ?)`)
        .run(now(), r.name, r.service, r.rating, r.text);
      return Number(res.lastInsertRowid);
    },
    listApprovedReviews: () => db.prepare(
      `SELECT id, created_at, name, service, rating, text FROM reviews WHERE status = 'approved' ORDER BY reviewed_at DESC`
    ).all(),
    listReviews: () => db.prepare('SELECT * FROM reviews ORDER BY id DESC').all(),
    setReviewStatus: (id, status) => db.prepare('UPDATE reviews SET status = ?, reviewed_at = ? WHERE id = ?').run(status, now(), id).changes,
    deleteReview: (id) => db.prepare('DELETE FROM reviews WHERE id = ?').run(id).changes,

    createSession(tokenHash, expiresAt) {
      db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(Date.now());
      db.prepare('INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)').run(tokenHash, expiresAt);
    },
    sessionValid: (tokenHash, now) =>
      Boolean(db.prepare('SELECT 1 FROM admin_sessions WHERE token_hash = ? AND expires_at > ?').get(tokenHash, now)),
    deleteSession: (tokenHash) => { db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash); },

    // true = erlaubt, false = Limit erreicht
    hit(key, limit, windowMs) {
      const t = Date.now();
      const list = (hits.get(key) || []).filter((x) => t - x < windowMs);
      if (list.length >= limit) { hits.set(key, list); return false; }
      list.push(t);
      hits.set(key, list);
      if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((x) => t - x < windowMs)) hits.delete(k);
      return true;
    },
  };
}
