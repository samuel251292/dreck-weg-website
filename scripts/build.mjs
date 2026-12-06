// Produktions-Build: rendert alle Seiten aus content/site.json nach dist/ und kopiert die Assets.
import { mkdirSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadSite, ROOT } from '../server/content.mjs';
import { renderHome } from '../src/render/home.mjs';
import { renderImpressum, renderDatenschutz, render404 } from '../src/render/legal.mjs';
import { renderAdmin } from '../src/render/admin.mjs';

export async function build({ outDir = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const site = loadSite();
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(path.join(outDir, 'admin'), { recursive: true });
  cpSync(path.join(ROOT, 'src', 'assets'), path.join(outDir, 'assets'), { recursive: true });

  const pages = {
    'index.html': renderHome(site),
    'impressum.html': renderImpressum(site),
    'datenschutz.html': renderDatenschutz(site),
    '404.html': render404(site),
    'admin/index.html': renderAdmin(site),
  };
  for (const [file, html] of Object.entries(pages)) writeFileSync(path.join(outDir, file), html);

  const base = site.site.url.replace(/\/$/, '');
  writeFileSync(path.join(outDir, 'robots.txt'), site.site.published
    ? `User-agent: *\nDisallow: /admin/\nSitemap: ${base}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n');
  if (site.site.published) {
    writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/impressum.html', '/datenschutz.html'].map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
  }
  if (!quiet) console.log(`Build fertig: ${Object.keys(pages).length} Seiten → ${path.relative(ROOT, outDir)}/`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await build();
