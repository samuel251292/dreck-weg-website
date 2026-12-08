// Lokaler Node-Server: liefert dist/ aus und stellt die API bereit.
// Speichert in SQLite (DATA_DIR) oder – wenn DATABASE_URL gesetzt ist – in Neon/Postgres.
import http from 'node:http';
import { createHandler } from './handler.mjs';
import { loadSite } from './content.mjs';
import { createNotifier } from './notify.mjs';

export async function createApp({ distDir, dataDir, databaseUrl = '', adminPassword = '', production = false, trustProxy = false, notify } = {}) {
  const store = databaseUrl
    ? (await import('./neon.mjs')).openNeon(databaseUrl)
    : (await import('./db.mjs')).openDb(dataDir);
  const site = loadSite();
  const notifier = notify !== undefined ? notify : createNotifier({
    site, apiKey: process.env.RESEND_API_KEY, to: process.env.NOTIFY_EMAIL, from: process.env.NOTIFY_FROM,
  });
  const handler = createHandler({ site, store, adminPassword, production, trustProxy, distDir, notify: notifier });
  const server = http.createServer(handler);
  server.on('close', () => store.close());
  return { server, store, adminEnabled: handler.adminEnabled, notifyEnabled: Boolean(notifier) };
}
