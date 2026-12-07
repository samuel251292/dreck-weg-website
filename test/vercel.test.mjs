// Tests für den Online-Betrieb (Vercel + Neon), ohne echte Datenbank.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { sqlEndpoint } from '../server/neon.mjs';

test('Neon-HTTP-Adresse wird aus der Verbindungs-URL abgeleitet', () => {
  assert.equal(sqlEndpoint('postgresql://u:p@ep-cool-name-123456-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require'),
    'https://api.eu-central-1.aws.neon.tech/sql');
});

test('Vercel-Funktion antwortet ohne Datenbank verständlich mit 503', async () => {
  delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL;
  const { default: fn } = await import('../api/handler.mjs');
  const server = http.createServer(fn);
  await new Promise((r) => server.listen(0, r));
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/reviews`);
    assert.equal(res.status, 503);
    assert.match((await res.json()).error, /Datenbank/);
  } finally { await new Promise((r) => server.close(r)); }
});

test('vercel.json leitet /api/* an die Funktion und setzt Sicherheitsheader', async () => {
  const { readFileSync } = await import('node:fs');
  const cfg = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(cfg.outputDirectory, 'dist');
  assert.ok(cfg.rewrites.some((r) => r.source === '/api/:path*' && r.destination === '/api/handler'));
  const keys = cfg.headers.find((h) => h.source === '/(.*)').headers.map((h) => h.key);
  for (const k of ['Content-Security-Policy', 'X-Frame-Options', 'X-Content-Type-Options']) assert.ok(keys.includes(k));
});
