// Lokaler Node-Server: liefert dist/ aus und stellt die API bereit.
// Speichert in SQLite (DATA_DIR) oder – wenn DATABASE_URL gesetzt ist – in Neon/Postgres.
import http from 'node:http';
import { createHandler } from './handler.mjs';
import { loadSite } from './content.mjs';

export async function createApp({ distDir, dataDir, databaseUrl = '', adminPassword = '', production = false, trustProxy = false } = {}) {
  const store = databaseUrl
    ? (await import('./neon.mjs')).openNeon(databaseUrl)
    : (await import('./db.mjs')).openDb(dataDir);
  const handler = createHandler({ site: loadSite(), store, adminPassword, production, trustProxy, distDir });
  const server = http.createServer(handler);
  server.on('close', () => store.close());
  return { server, store, adminEnabled: handler.adminEnabled };
}
