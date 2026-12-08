// Tests für die E-Mail-Benachrichtigung (ohne echten Versand: fetch wird ersetzt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSite } from '../server/content.mjs';
import { createNotifier } from '../server/notify.mjs';

const site = loadSite();
const inquiry = {
  service: 'wohnung', date: '2027-03-05', timeWindow: 'vormittag', frequency: 'zweiwoechentlich', area: '80 m²',
  name: 'Anna <b>Test</b>', phone: '+43 660 123 45 67', email: 'anna@beispiel.at', message: 'Zeile 1\nZeile 2',
};
const fakeFetch = (calls, status = 200) => async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return { ok: status < 300, status }; };

test('Ohne API-Schlüssel ist die Benachrichtigung aus', () => {
  assert.equal(createNotifier({ site, apiKey: '' }), null);
});

test('Anfrage-E-Mail enthält alle Angaben, Antwortadresse und Link', async () => {
  const calls = [];
  const notify = createNotifier({ site, apiKey: 'test-key', to: 'a@beispiel.at, b@beispiel.at', fetchImpl: fakeFetch(calls) });
  assert.equal(await notify('inquiry', inquiry, { adminUrl: 'https://beispiel.at/admin/' }), true);
  const { url, init, body } = calls[0];
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(init.headers.Authorization, 'Bearer test-key');
  assert.deepEqual(body.to, ['a@beispiel.at', 'b@beispiel.at']);
  assert.equal(body.reply_to, 'anna@beispiel.at');
  assert.match(body.subject, /^Neue Anfrage: Wohnungs- & Hausreinigung/);
  for (const s of ['05.03.2027', 'Vormittag (08–12 Uhr)', 'Alle 2 Wochen', '80 m²', '+43 660 123 45 67', 'https://beispiel.at/admin/']) assert.ok(body.text.includes(s), s);
  assert.ok(body.html.includes('Anna &lt;b&gt;Test&lt;/b&gt;'), 'HTML wird maskiert');
  assert.ok(!body.html.includes('<b>Test</b>'));
});

test('Ohne Empfänger wird die Kontakt-E-Mail verwendet', async () => {
  const calls = [];
  const notify = createNotifier({ site, apiKey: 'k', fetchImpl: fakeFetch(calls) });
  await notify('review', { name: 'Max', rating: 5, service: null, text: 'Sehr gründlich und pünktlich, gerne wieder.' }, { adminUrl: 'x' });
  assert.deepEqual(calls[0].body.to, [site.contact.email]);
  assert.match(calls[0].body.subject, /Bewertung/);
  assert.equal(calls[0].body.reply_to, undefined);
});

test('Versandfehler werfen keinen Fehler', async () => {
  const failing = createNotifier({ site, apiKey: 'k', fetchImpl: async () => { throw new Error('offline'); } });
  assert.equal(await failing('inquiry', inquiry, { adminUrl: 'x' }), false);
  const rejected = createNotifier({ site, apiKey: 'k', fetchImpl: fakeFetch([], 403) });
  assert.equal(await rejected('inquiry', inquiry, { adminUrl: 'x' }), false);
});

test('Server meldet neue Anfragen, aber keinen Spam; Fehler stören die Anfrage nicht', async () => {
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const path = (await import('node:path')).default;
  const { createApp } = await import('../server/app.mjs');
  const notices = [];
  let fail = false;
  const { server } = await createApp({
    distDir: null, dataDir: path.join(mkdtempSync(path.join(tmpdir(), 'dreckweg-notify-')), 'data'),
    notify: async (type, data, opts) => { notices.push({ type, data, opts }); if (fail) throw new Error('kaputt'); },
  });
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (body) => fetch(base + '/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const valid = { ...inquiry, name: 'Anna Test', date: '', privacy: true, website: '', startedAt: Date.now() - 10000 };
  try {
    assert.equal((await post(valid)).status, 201);
    assert.equal(notices.length, 1);
    assert.equal(notices[0].type, 'inquiry');
    assert.equal(notices[0].data.name, 'Anna Test');
    assert.match(notices[0].opts.adminUrl, /^http:\/\/127\.0\.0\.1:\d+\/admin\/$/);
    assert.equal((await post({ ...valid, website: 'http://spam' })).status, 200);
    assert.equal(notices.length, 1, 'Spam wird nicht gemeldet');
    fail = true;
    assert.equal((await post(valid)).status, 201);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
