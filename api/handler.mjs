// Vercel-Funktion: alle Aufrufe unter /api/* landen hier (siehe vercel.json).
// Die statischen Seiten liefert Vercel direkt aus dist/ aus.
import { createHandler } from '../server/handler.mjs';
import { openNeon } from '../server/neon.mjs';
import { loadSite } from '../server/content.mjs';

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

let handler = null;
function getHandler() {
  if (handler) return handler;
  if (!databaseUrl) return null;
  handler = createHandler({
    site: loadSite(),
    store: openNeon(databaseUrl),
    adminPassword: process.env.ADMIN_PASSWORD || '',
    production: true,
    trustProxy: true, // Vercel setzt x-forwarded-for zuverlässig
  });
  return handler;
}

export default async function vercelHandler(req, res) {
  const h = getHandler();
  if (!h) {
    res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ error: 'Datenbank ist noch nicht verbunden. Bitte rufen Sie uns an oder schreiben Sie per WhatsApp.' }));
    return;
  }
  return h(req, res);
}
