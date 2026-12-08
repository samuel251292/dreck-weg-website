// Asset-Hilfen: CSS-Bündel aus src/styles/ und Cache-Busting per Inhalts-Hash.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ASSET_ROOT = new URL('../assets/', import.meta.url);
const STYLE_ROOT = new URL('../styles/', import.meta.url);

// Reihenfolge ist wichtig: Tokens → Basis → Komponenten → Seiten → Betreiberbereich
export const STYLE_FILES = ['tokens.css', 'base.css', 'components.css', 'pages.css', 'admin.css'];

export function bundleCss() {
  return STYLE_FILES.map((f) => `/* ${f} */\n${readFileSync(new URL(f, STYLE_ROOT), 'utf8')}`).join('\n');
}

const versions = new Map();
// Hängt einen Inhalts-Hash an, damit Browser nach jeder Änderung die neue Datei laden.
export function asset(url) {
  if (!versions.has(url)) {
    let v = '';
    try {
      const content = url === '/assets/css/main.css'
        ? bundleCss()
        : readFileSync(new URL(url.replace(/^\/assets\//, ''), ASSET_ROOT));
      v = createHash('sha256').update(content).digest('hex').slice(0, 10);
    } catch { /* Datei fehlt → ohne Version */ }
    versions.set(url, v ? `${url}?v=${v}` : url);
  }
  return versions.get(url);
}

// Prüft, ob eine Datei unter /assets/… existiert (z. B. optionale AVIF-Variante).
export function hasAsset(url) {
  return url.startsWith('/assets/') && existsSync(new URL(url.replace(/^\/assets\//, ''), ASSET_ROOT));
}
