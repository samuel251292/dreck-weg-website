// Fügt ein Vorher-Nachher-Projekt hinzu (nur macOS, nutzt das eingebaute Programm "sips").
//
//   npm run vorher-nachher -- <vorher-foto> <nachher-foto> "<Beschriftung>"
//
// Beispiel:
//   npm run vorher-nachher -- ~/Desktop/kueche-vorher.jpg ~/Desktop/kueche-nachher.jpg "Küche nach Renovierung, Wien 1170"
//
// Was passiert:
//   1. Beide Fotos werden mittig auf das Format 16:10 zugeschnitten und auf max. 1200 × 750 px verkleinert.
//   2. Alle Metadaten (z. B. GPS-Standort, Kamera, Aufnahmezeit) werden entfernt.
//   3. Es entstehen je eine JPG- und eine kleinere AVIF-Datei in src/assets/img/referenzen/.
//   4. Das Projekt wird vorne in content/site.json (beforeAfter.items) eingetragen.
//      Das erste Projekt erscheint auch auf der Startseite, alle auf /referenzen/.
//
// Danach: Ergebnis mit "npm run dev" ansehen. Ist ein Foto falsch gedreht,
// mit --drehen-vorher 90 bzw. --drehen-nachher 90 (Grad im Uhrzeigersinn) erneut ausführen.
// Beispielbilder, die nicht aus einem eigenen Auftrag stammen: --beispiel anhängen
// (dann sichtbar als „Beispielhafte Darstellung“ gekennzeichnet).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'src/assets/img/referenzen');
const SITE_JSON = path.join(ROOT, 'content/site.json');
const RATIO = 16 / 10;
const MAX_W = 1200;

function fail(msg) {
  console.error(`\nFehler: ${msg}\n\nAufruf: npm run vorher-nachher -- <vorher-foto> <nachher-foto> "<Beschriftung>"\n`);
  process.exit(1);
}

const args = process.argv.slice(2);
const opts = {};
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--beispiel') opts.beispiel = true; // kein echter Auftrag → wird als „Beispielhafte Darstellung“ gekennzeichnet
  else if (args[i].startsWith('--')) opts[args[i].slice(2)] = args[++i];
  else positional.push(args[i]);
}
const [beforeFile, afterFile, caption = ''] = positional;
if (process.platform !== 'darwin') fail('Dieses Hilfsprogramm läuft nur auf einem Mac (es nutzt "sips").');
if (!beforeFile || !afterFile) fail('Bitte zwei Fotos angeben: zuerst Vorher, dann Nachher.');
for (const f of [beforeFile, afterFile]) if (!existsSync(f)) fail(`Datei nicht gefunden: ${f}`);
if (!caption.trim()) fail('Bitte eine kurze Beschriftung angeben, z. B. "Küche nach Renovierung, Wien 1170".');

const sips = (...a) => execFileSync('sips', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const size = (f) => {
  const out = sips('-g', 'pixelWidth', '-g', 'pixelHeight', f);
  return { w: Number(/pixelWidth: (\d+)/.exec(out)[1]), h: Number(/pixelHeight: (\d+)/.exec(out)[1]) };
};

const slugify = (s) => s.toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'projekt';

let slug = opts.name ? slugify(opts.name) : slugify(caption);
if (existsSync(path.join(OUT_DIR, `${slug}-vorher.jpg`))) slug = `${slug}-${Date.now().toString(36)}`;

const tmp = mkdtempSync(path.join(tmpdir(), 'vorher-nachher-'));
mkdirSync(OUT_DIR, { recursive: true });

function processPhoto(src, kind, rotate) {
  // Über BMP umwandeln: BMP kann keine Metadaten speichern – so sind GPS & Co. sicher entfernt.
  const bmp = path.join(tmp, `${kind}.bmp`);
  sips('-s', 'format', 'bmp', src, '--out', bmp);
  if (rotate) sips('-r', String(Number(rotate)), bmp);

  let { w, h } = size(bmp);
  // Gerade Pixelmaße: Browser zeigen AVIF-Dateien mit ungerader Breite/Höhe aus sips nicht an.
  const even = (n) => n - (n % 2);
  const cropW = even(Math.min(w, Math.round(h * RATIO)));
  const cropH = even(Math.min(h, Math.round(cropW / RATIO)));
  sips('-c', String(cropH), String(cropW), bmp); // mittig zuschneiden
  ({ w, h } = size(bmp));
  if (w > MAX_W) sips('-z', String(Math.round(MAX_W / RATIO)), String(MAX_W), bmp);
  ({ w, h } = size(bmp));

  const base = path.join(OUT_DIR, `${slug}-${kind}`);
  sips('-s', 'format', 'jpeg', '-s', 'formatOptions', '78', bmp, '--out', `${base}.jpg`);
  try { sips('-s', 'format', 'avif', '-s', 'formatOptions', '60', bmp, '--out', `${base}.avif`); }
  catch { console.warn(`Hinweis: AVIF konnte nicht erstellt werden (${kind}) – JPG wird verwendet.`); }
  return { src: `/assets/img/referenzen/${slug}-${kind}.jpg`, width: w, height: h };
}

try {
  const before = processPhoto(beforeFile, 'vorher', opts['drehen-vorher']);
  const after = processPhoto(afterFile, 'nachher', opts['drehen-nachher']);
  if (before.width !== after.width || before.height !== after.height) {
    console.warn('Hinweis: Die beiden Fotos haben unterschiedliche Größen – sie werden im Regler passend gestreckt.');
  }
  const text = caption.trim();
  const item = {
    caption: text,
    ...(opts.beispiel ? { example: true } : {}),
    before: { ...before, alt: `Vorher: ${text}` },
    after: { ...after, alt: `Nachher: ${text}` },
  };
  const site = JSON.parse(readFileSync(SITE_JSON, 'utf8'));
  site.beforeAfter.items.unshift(item);
  writeFileSync(SITE_JSON, JSON.stringify(site, null, 2) + '\n');
  console.log(`\nFertig: „${text}“ hinzugefügt.`);
  console.log(`  Bilder:  src/assets/img/referenzen/${slug}-vorher.jpg / -nachher.jpg (+ .avif)`);
  console.log('  Eintrag: content/site.json → beforeAfter.items (ganz vorne)');
  console.log('\nJetzt mit "npm run dev" ansehen: Startseite und /referenzen/.\n');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
