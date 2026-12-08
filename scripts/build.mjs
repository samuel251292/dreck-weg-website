// Produktions-Build: rendert alle Seiten aus content/site.json nach dist/, bündelt das CSS und kopiert die Assets.
import { mkdirSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadSite, ROOT } from '../server/content.mjs';
import { bundleCss } from '../src/render/assets.mjs';
import { servicePath } from '../src/render/components/shell.mjs';
import { renderHome } from '../src/render/pages/home.mjs';
import { renderServices, renderServiceDetail } from '../src/render/pages/services.mjs';
import { renderInquiry, renderContact, renderFaq, renderAbout, renderReferences } from '../src/render/pages/info.mjs';
import { renderImpressum, renderDatenschutz, render404 } from '../src/render/pages/legal.mjs';
import { renderAdmin } from '../src/render/pages/admin.mjs';

// URL-Pfad → Datei in dist/
const fileFor = (url) => (url.endsWith('/') ? `${url.slice(1)}index.html` : url.slice(1));

export function pageList(site) {
  return [
    { url: '/', html: renderHome(site), sitemap: true },
    { url: '/leistungen/', html: renderServices(site), sitemap: true },
    ...site.services.map((s) => ({ url: servicePath(s), html: renderServiceDetail(site, s), sitemap: true })),
    { url: '/ueber-uns/', html: renderAbout(site), sitemap: true },
    { url: '/referenzen/', html: renderReferences(site), sitemap: site.beforeAfter.items.some((it) => !it.example) }, // ohne echte Auftragsfotos: noindex
    { url: '/anfrage/', html: renderInquiry(site), sitemap: true },
    { url: '/kontakt/', html: renderContact(site), sitemap: true },
    { url: '/faq/', html: renderFaq(site), sitemap: true },
    { url: '/impressum.html', html: renderImpressum(site), sitemap: true },
    { url: '/datenschutz.html', html: renderDatenschutz(site), sitemap: true },
    { url: '/404.html', html: render404(site), sitemap: false },
    { url: '/admin/', html: renderAdmin(site), sitemap: false },
  ];
}

export async function build({ outDir = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const site = loadSite();
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(path.join(ROOT, 'src', 'assets'), path.join(outDir, 'assets'), { recursive: true });
  mkdirSync(path.join(outDir, 'assets', 'css'), { recursive: true });
  writeFileSync(path.join(outDir, 'assets', 'css', 'main.css'), bundleCss());

  const pages = pageList(site);
  for (const p of pages) {
    const file = path.join(outDir, fileFor(p.url));
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, p.html);
  }

  const base = site.site.url.replace(/\/$/, '');
  writeFileSync(path.join(outDir, 'robots.txt'), site.site.published
    ? `User-agent: *\nDisallow: /admin/\nSitemap: ${base}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n');
  if (site.site.published) {
    const urls = pages.filter((p) => p.sitemap).map((p) => `  <url><loc>${base}${p.url}</loc></url>`).join('\n');
    writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  }
  if (!quiet) console.log(`Build fertig: ${pages.length} Seiten → ${path.relative(ROOT, outDir)}/`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await build();
