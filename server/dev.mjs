// Entwicklung: baut die Seite, startet den Server und baut bei Änderungen in src/ oder content/ automatisch neu.
// (Änderungen am Servercode in server/ erfordern einen Neustart von "npm run dev".)
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { build } from '../scripts/build.mjs';
import { ROOT } from './content.mjs';

await build();
await import('./start.mjs');

let timer;
const rebuild = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    // Build in eigenem Prozess, damit geänderte Render-Module frisch geladen werden
    spawn(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], { stdio: 'inherit' });
  }, 120);
};
for (const dir of ['src', 'content']) watch(path.join(ROOT, dir), { recursive: true }, rebuild);
console.log('Beobachte src/ und content/ – Änderungen werden automatisch neu gebaut.');
