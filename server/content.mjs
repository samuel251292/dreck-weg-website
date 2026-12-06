// Lädt die zentrale Inhaltsdatei content/site.json.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadSite() {
  const raw = readFileSync(path.join(ROOT, 'content', 'site.json'), 'utf8');
  const site = JSON.parse(raw);
  const required = ['site', 'contact', 'services', 'steps', 'form', 'legal', 'nav'];
  for (const key of required) {
    if (!site[key]) throw new Error(`content/site.json: Abschnitt "${key}" fehlt.`);
  }
  return site;
}
