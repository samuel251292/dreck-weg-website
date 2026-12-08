// Seiten-Tests: alle Seiten werden gebaut, haben Titel/Beschreibung/H1,
// interne Links funktionieren und es tauchen keine Beispiel-Kontaktdaten auf.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build, pageList } from '../scripts/build.mjs';
import { hasAsset } from '../src/render/assets.mjs';

const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));
const out = path.join(mkdtempSync(path.join(tmpdir(), 'dreckweg-site-')), 'dist');
const fileFor = (p) => path.join(out, p.endsWith('/') ? p + 'index.html' : p);
const pages = () => pageList(site).map((e) => e.url);

before(async () => { await build({ outDir: out, quiet: true }); });

test('Alle Seiten werden erzeugt', () => {
  const expected = ['/', '/leistungen/', '/ueber-uns/', '/anfrage/', '/kontakt/', '/faq/', '/referenzen/', '/impressum.html', '/datenschutz.html', '/404.html'];
  for (const s of site.services) expected.push(`/leistungen/${s.slug}/`);
  for (const p of expected) assert.ok(existsSync(fileFor(p)), `fehlt: ${p}`);
});

test('Jede Seite hat Titel, Beschreibung, genau eine H1 und lang="de"', () => {
  for (const p of pages()) {
    const html = readFileSync(fileFor(p), 'utf8');
    assert.match(html, /<html lang="de/, p);
    assert.match(html, /<title>[^<]{5,}<\/title>/, `${p}: title`);
    if (!p.startsWith('/admin')) assert.match(html, /<meta name="description" content="[^"]{20,}"/, `${p}: description`);
    // Der Betreiberbereich hat je eine H1 für Login- und Verwaltungsansicht (nur eine sichtbar).
    if (!p.startsWith('/admin')) assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${p}: h1`);
  }
});

test('Interne Links und Assets zeigen auf existierende Dateien', () => {
  const missing = new Set();
  for (const p of pages()) {
    const html = readFileSync(fileFor(p), 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      if (url.startsWith('/api/')) continue;
      const f = path.join(out, url.endsWith('/') ? url + 'index.html' : url);
      if (!existsSync(f)) missing.add(`${p} -> ${url}`);
    }
  }
  assert.deepEqual([...missing], []);
});

test('Keine erfundenen oder Beispiel-Kontaktdaten im sichtbaren Inhalt', () => {
  for (const p of pages()) {
    // Platzhalter-Attribute in Formularfeldern sind erlaubt ("z. B. ...").
    const html = readFileSync(fileFor(p), 'utf8').replace(/placeholder="[^"]*"/g, '');
    assert.doesNotMatch(html, /660 123 45 67|info@dreckweg\.at|max@beispiel/i, p);
  }
  const home = readFileSync(fileFor('/'), 'utf8');
  assert.ok(home.includes(site.contact.email), 'echte E-Mail fehlt');
});

test('Referenzen ohne echte Auftragsfotos sind noindex und nicht in der Sitemap', () => {
  const hasPhotos = site.beforeAfter.items.some((it) => !it.example);
  assert.equal(pageList(site).find((e) => e.url === '/referenzen/').sitemap, hasPhotos);
  if (!hasPhotos) assert.match(readFileSync(fileFor('/referenzen/'), 'utf8'), /<meta name="robots" content="noindex/);
});

test('Vorher-Nachher-Einträge sind vollständig und die Bilder vorhanden', () => {
  for (const it of site.beforeAfter.items) {
    assert.ok(it.caption, 'Beschriftung fehlt');
    for (const img of [it.before, it.after]) {
      assert.ok(img.src && img.width > 0 && img.height > 0 && img.alt, `unvollständig: ${JSON.stringify(img)}`);
      assert.ok(hasAsset(img.src), `Bild fehlt: ${img.src}`);
      // Browser zeigen AVIF-Dateien mit ungeraden Maßen nicht an (Vorher-Bild wäre unsichtbar)
      assert.ok(img.width % 2 === 0 && img.height % 2 === 0, `ungerade Bildmaße: ${img.src}`);
    }
  }
});

test('Leistungsseiten enthalten strukturierte Daten und Anfrage-Link mit Vorauswahl', () => {
  for (const s of site.services) {
    const html = readFileSync(fileFor(`/leistungen/${s.slug}/`), 'utf8');
    assert.match(html, /"@type":"Service"/, s.slug);
    assert.match(html, new RegExp(`/anfrage/\\?leistung=${s.id}`), s.slug);
  }
});

test('Kein sichtbarer Symbolbild-Hinweis auf den Seiten (auf Wunsch entfernt)', () => {
  for (const p of pages()) {
    assert.doesNotMatch(readFileSync(fileFor(p), 'utf8'), /kein abgebildetes Kundenprojekt/, p);
  }
});

test('Footer-Aufklapper verweisen auf vorhandene Listen', () => {
  const html = readFileSync(fileFor('/'), 'utf8');
  const ids = [...html.matchAll(/data-fold-toggle|aria-controls="(f-[a-z]+)"/g)].map((m) => m[1]).filter(Boolean);
  assert.deepEqual(ids, ['f-nav', 'f-services', 'f-contact']);
  for (const id of ids) assert.match(html, new RegExp(`<ul class="footer__list[^"]*" id="${id}"`));
});

test('Mehrere Vorher-Nachher-Projekte erscheinen auf der Startseite als Slider', async () => {
  const { renderHome } = await import('../src/render/pages/home.mjs');
  const img = { src: '/assets/img/reinigung.webp', width: 1200, height: 960, alt: 'Test' };
  const item = (caption) => ({ caption, before: img, after: img });
  const one = renderHome({ ...site, beforeAfter: { items: [item('A')] } });
  assert.ok(!one.includes('class="baslider"'), 'ein Projekt: kein Slider');
  const many = renderHome({ ...site, beforeAfter: { items: [item('A'), item('B'), item('C')] } });
  const slider = many.slice(many.indexOf('class="baslider"'));
  assert.ok(slider.includes('data-carousel') && slider.includes('data-prev') && slider.includes('data-next'));
  assert.equal((slider.match(/class="ba" data-ba/g) || []).length, 3);
  assert.equal((slider.slice(0, slider.indexOf('</ul>')).match(/<li /g) || []).length, 3);
});

test('Beispielbilder sind sichtbar als „Beispielhafte Darstellung“ gekennzeichnet', () => {
  const html = readFileSync(fileFor('/'), 'utf8') + readFileSync(fileFor('/referenzen/'), 'utf8');
  for (const it of site.beforeAfter.items.filter((x) => x.example)) {
    assert.ok(html.includes(`${it.caption} · Beispielhafte Darstellung`), it.caption);
  }
});

test('Bewertungen haben Blätter-Steuerung (Pfeile und Punkte)', () => {
  const html = readFileSync(fileFor('/'), 'utf8');
  for (const attr of ['data-reviews-list', 'data-reviews-controls', 'data-reviews-prev', 'data-reviews-next', 'data-reviews-dots']) {
    assert.ok(html.includes(attr), attr);
  }
});

test('Leistungsfotos: Dateien vorhanden, Alt-Text gesetzt, auf Startseite eingebunden', () => {
  const home = readFileSync(path.join(out, 'index.html'), 'utf8');
  for (const s of site.services) {
    if (!s.image) continue;
    assert.ok(hasAsset(s.image.src), `Bild fehlt: ${s.image.src}`);
    assert.ok(s.image.alt && s.image.alt.length > 5, `Alt-Text fehlt: ${s.id}`);
    assert.equal(s.image.width % 2 + s.image.height % 2, 0, `ungerade Bildmaße: ${s.id}`);
    assert.ok(home.includes(path.basename(s.image.src, path.extname(s.image.src))), `nicht eingebunden: ${s.id}`);
  }
});
