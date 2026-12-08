// API-Tests: Anfrage, Validierung, Spam-Schutz, Bewertungsfreigabe, Schutz des Betreiberbereichs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from '../scripts/build.mjs';
import { createApp } from '../server/app.mjs';

const tmp = mkdtempSync(path.join(tmpdir(), 'dreckweg-test-'));
const PASSWORD = 'test-passwort-1234';
let server, base;

before(async () => {
  await build({ outDir: path.join(tmp, 'dist'), quiet: true });
  // Mit TEST_DATABASE_URL laufen dieselben Tests gegen eine (leere!) Neon-Testdatenbank.
  ({ server } = await createApp({ distDir: path.join(tmp, 'dist'), dataDir: path.join(tmp, 'data'), databaseUrl: process.env.TEST_DATABASE_URL || '', adminPassword: PASSWORD, notify: null }));
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((r) => server.close(r)));

const post = (p, body, headers = {}) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const tomorrow = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const validInquiry = () => ({
  service: 'wohnung', date: tomorrow(), timeWindow: 'vormittag', frequency: 'zweiwoechentlich', area: '80 m²',
  name: 'Test Person', phone: '+43 660 123 45 67', email: 'test@beispiel.at', message: 'Bitte\nmit Fenstern',
  privacy: true, website: '', startedAt: Date.now() - 10000,
});

async function login() {
  const res = await post('/api/admin/login', { password: PASSWORD });
  assert.equal(res.status, 200);
  return res.headers.get('set-cookie').split(';')[0];
}

test('Startseite wird mit Sicherheitsheadern ausgeliefert', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  const html = await res.text();
  assert.match(html, /Sauberkeit/);
  assert.match(html, /tel:\+436767486841/);
  assert.match(html, /https:\/\/wa\.me\/436767486841/);
  assert.match(html, /noindex/); // noch nicht veröffentlicht
});

test('Rechtliche Seiten, 404 und Pfad-Schutz', async () => {
  assert.equal((await fetch(base + '/impressum.html')).status, 200);
  assert.equal((await fetch(base + '/datenschutz.html')).status, 200);
  assert.equal((await fetch(base + '/gibt-es-nicht')).status, 404);
  assert.notEqual((await fetch(base + '/%2e%2e/package.json')).status, 200);
});

test('Gültige Anfrage wird gespeichert', async () => {
  const res = await post('/api/inquiries', validInquiry());
  assert.equal(res.status, 201);
});

test('Ungültige Anfrage liefert Feldfehler', async () => {
  const res = await post('/api/inquiries', { ...validInquiry(), service: 'xyz', email: 'kaputt', phone: 'abc', name: '', privacy: false });
  assert.equal(res.status, 422);
  const body = await res.json();
  for (const f of ['service', 'email', 'phone', 'name', 'privacy']) assert.ok(body.fields[f], `Fehler für ${f} erwartet`);
});

test('Ungültiger Rhythmus wird abgelehnt', async () => {
  const res = await post('/api/inquiries', { ...validInquiry(), frequency: 'taeglich-3x' });
  assert.equal(res.status, 422);
  assert.ok((await res.json()).fields.frequency);
});

test('Datum in der Vergangenheit wird abgelehnt', async () => {
  const res = await post('/api/inquiries', { ...validInquiry(), date: '2020-01-01' });
  assert.equal(res.status, 422);
  assert.ok((await res.json()).fields.date);
});

test('Spam (Honeypot) wird still verworfen', async () => {
  const cookie = await login();
  const before = (await (await fetch(base + '/api/admin/inquiries', { headers: { cookie } })).json()).inquiries.length;
  const res = await post('/api/inquiries', { ...validInquiry(), website: 'http://spam' });
  assert.equal(res.status, 200);
  const afterCount = (await (await fetch(base + '/api/admin/inquiries', { headers: { cookie } })).json()).inquiries.length;
  assert.equal(afterCount, before);
});

test('Betreiberbereich ist ohne Anmeldung geschützt', async () => {
  assert.equal((await fetch(base + '/api/admin/inquiries')).status, 401);
  assert.equal((await fetch(base + '/api/admin/reviews')).status, 401);
  assert.equal((await post('/api/admin/login', { password: 'falsch-falsch-falsch' })).status, 401);
});

test('Fremde Herkunft (Origin) wird bei schreibenden Anfragen abgelehnt', async () => {
  const res = await post('/api/inquiries', validInquiry(), { Origin: 'https://boese.example' });
  assert.equal(res.status, 403);
});

test('Bewertung erscheint erst nach Freigabe', async () => {
  const res = await post('/api/reviews', { name: 'Maria K.', service: 'buero', rating: 5, text: 'Sehr gründlich und pünktlich gearbeitet, gerne wieder.', consent: true, website: '', startedAt: Date.now() - 10000 });
  assert.equal(res.status, 201);

  let pub = await (await fetch(base + '/api/reviews')).json();
  assert.equal(pub.reviews.length, 0, 'darf vor Freigabe nicht öffentlich sein');

  const cookie = await login();
  const all = await (await fetch(base + '/api/admin/reviews', { headers: { cookie } })).json();
  assert.equal(all.reviews[0].status, 'pending');
  const id = all.reviews[0].id;

  const patch = await fetch(`${base}/api/admin/reviews/${id}`, { method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'approved' }) });
  assert.equal(patch.status, 200);

  pub = await (await fetch(base + '/api/reviews')).json();
  assert.equal(pub.reviews.length, 1);
  assert.equal(pub.reviews[0].name, 'Maria K.');
  assert.equal(pub.reviews[0].status, undefined, 'interne Felder nicht öffentlich');
});

test('Ungültige Bewertung wird abgelehnt', async () => {
  const res = await post('/api/reviews', { name: 'X', rating: 9, text: 'kurz', consent: false, website: '', startedAt: Date.now() - 10000 });
  assert.equal(res.status, 422);
  const { fields } = await res.json();
  for (const f of ['name', 'rating', 'text', 'consent']) assert.ok(fields[f]);
});

test('Anfragestatus ändern und löschen', async () => {
  const cookie = await login();
  const { inquiries } = await (await fetch(base + '/api/admin/inquiries', { headers: { cookie } })).json();
  const id = inquiries[0].id;
  assert.equal(inquiries[0].message, 'Bitte\nmit Fenstern');
  assert.equal(inquiries[0].frequency, 'zweiwoechentlich');
  const h = { cookie, 'Content-Type': 'application/json' };
  assert.equal((await fetch(`${base}/api/admin/inquiries/${id}`, { method: 'PATCH', headers: h, body: JSON.stringify({ status: 'kontaktiert' }) })).status, 200);
  assert.equal((await fetch(`${base}/api/admin/inquiries/${id}`, { method: 'PATCH', headers: h, body: JSON.stringify({ status: 'quatsch' }) })).status, 422);
  assert.equal((await fetch(`${base}/api/admin/inquiries/${id}`, { method: 'DELETE', headers: h })).status, 200);
});

test('Sitzungsstatus ohne Anmeldung', async () => {
  const d = await (await fetch(base + '/api/admin/session')).json();
  assert.deepEqual(d, { authenticated: false, enabled: true });
});

test('Abmelden beendet die Sitzung', async () => {
  const cookie = await login();
  await post('/api/admin/logout', {}, { cookie });
  assert.equal((await fetch(base + '/api/admin/inquiries', { headers: { cookie } })).status, 401);
});

test('Anfrage-Rate-Limit greift', async () => {
  // Bereits 1 gültige + mehrere Versuche von 127.0.0.1 → spätestens nach 5 im Fenster 429
  let last;
  for (let i = 0; i < 6; i++) last = await post('/api/inquiries', validInquiry());
  assert.equal(last.status, 429);
});
