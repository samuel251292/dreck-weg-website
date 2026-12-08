// Startet den Server. Umgebungsvariablen siehe .env.example.
import path from 'node:path';
import { existsSync } from 'node:fs';
import { createApp } from './app.mjs';
import { ROOT } from './content.mjs';

const distDir = path.join(ROOT, 'dist');
if (!existsSync(path.join(distDir, 'index.html'))) {
  console.error('dist/ fehlt – bitte zuerst "npm run build" ausführen.');
  process.exit(1);
}

const port = Number(process.env.PORT) || 3000;
const { server, adminEnabled, notifyEnabled } = await createApp({
  distDir,
  databaseUrl: process.env.DATABASE_URL || '',
  dataDir: path.resolve(ROOT, process.env.DATA_DIR || 'data'),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  production: process.env.NODE_ENV === 'production',
  trustProxy: process.env.TRUST_PROXY === '1',
});

server.listen(port, () => {
  console.log(`Dreck Weg läuft auf http://localhost:${port}`);
  if (!notifyEnabled) console.log('Hinweis: E-Mail-Benachrichtigung aus – RESEND_API_KEY in .env setzen.');
  if (!adminEnabled) console.log('Hinweis: Betreiberbereich deaktiviert – ADMIN_PASSWORD (mind. 12 Zeichen) in .env setzen.');
});

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => server.close(() => process.exit(0)));
