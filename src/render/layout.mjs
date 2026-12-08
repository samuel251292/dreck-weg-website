// Grundgerüst: <head>, Header mit Navigation, Footer und „Nach oben“-Button.
import { esc, telHref, waHref, mailHref } from './util.mjs';
import { icon } from './icons.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ASSET_ROOT = new URL('../assets/', import.meta.url);
const assetVersions = new Map();
// Hängt einen Inhalts-Hash an, damit Browser nach jeder Änderung die neue Datei laden.
export function asset(url) {
  if (!assetVersions.has(url)) {
    let v = '';
    try { v = createHash('sha256').update(readFileSync(new URL(url.replace(/^\/assets\//, ''), ASSET_ROOT))).digest('hex').slice(0, 10); } catch {}
    assetVersions.set(url, v ? `${url}?v=${v}` : url);
  }
  return assetVersions.get(url);
}

export function logo(site, { tag = true } = {}) {
  const l = site.site.logo;
  return `<img class="brand__logo" src="${esc(l.src)}" width="${l.width}" height="${l.height}" alt="${esc(site.site.name)}">${tag ? `<span class="brand__tag">${esc(site.site.tagline)}</span>` : ''}`;
}

function jsonLd(site) {
  const c = site.contact;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.site.name,
    description: site.site.description,
    telephone: c.phone,
    email: c.email,
    areaServed: { '@type': 'City', name: c.serviceArea },
    address: { '@type': 'PostalAddress', streetAddress: c.address.street, postalCode: c.address.zip, addressLocality: c.address.city, addressCountry: c.address.country },
    priceRange: 'Preis auf Anfrage',
    makesOffer: site.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, areaServed: c.serviceArea } })),
  };
  if (site.site.published) data.url = site.site.url;
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

export function head(site, { title, description, path = '/', noindex = false, scripts = ['/assets/js/main.js'], ld = false, preload = '' }) {
  const index = site.site.published && !noindex;
  return `<!DOCTYPE html>
<html lang="${esc(site.site.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${index ? 'index, follow' : 'noindex, nofollow'}">
${site.site.published ? `<link rel="canonical" href="${esc(site.site.url.replace(/\/$/, '') + path)}">` : ''}
<meta name="theme-color" content="#F7F4EE">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_AT">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/geist-400.ttf" as="font" type="font/ttf" crossorigin>
${preload ? `<link rel="preload" href="${esc(preload)}" as="image" fetchpriority="high">` : ''}
<link rel="stylesheet" href="${asset('/assets/css/main.css')}">
${scripts.map((s) => `<script src="${asset(s)}" defer></script>`).join('\n')}
${ld ? jsonLd(site) : ''}
</head>`;
}

export function header(site, { prefix = '' } = {}) {
  const c = site.contact;
  const navLinks = site.nav.map((n) => `<li><a href="${prefix}${esc(n.href)}">${esc(n.label)}</a></li>`).join('');
  return `<a class="skip-link" href="#main">Zum Inhalt springen</a>
<header class="site-header" data-header>
  <div class="container header__inner">
    <a class="brand" href="${prefix || '/'}#top">${logo(site, { tag: false })}<span class="visually-hidden"> – zur Startseite</span></a>
    <nav class="nav-desktop" aria-label="Hauptnavigation"><ul>${navLinks}</ul></nav>
    <div class="header__actions">
      <a class="header__phone" href="${telHref(c.phone)}">${icon('phone')}<span>${esc(c.phone)}</span></a>
      <a class="icon-btn header__wa" href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener" aria-label="Über WhatsApp kontaktieren (öffnet WhatsApp)">${icon('whatsapp')}</a>
      <a class="btn btn--primary btn--sm header__cta" href="${prefix}#anfrage">Termin anfragen</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
        <span class="menu-toggle__open">${icon('menu')}</span><span class="menu-toggle__close">${icon('close')}</span>
        <span class="visually-hidden" data-menu-label>Menü öffnen</span>
      </button>
    </div>
  </div>
  <div class="mobile-menu" id="mobile-menu" hidden data-menu>
    <nav class="container" aria-label="Mobile Navigation">
      <ul class="mobile-menu__list">${navLinks}</ul>
      <div class="mobile-menu__actions">
        <a class="btn btn--primary btn--block" href="${prefix}#anfrage">${icon('calendar')} Termin anfragen</a>
        <div class="mobile-menu__row">
          <a class="btn btn--ghost" href="${telHref(c.phone)}">${icon('phone')} Anrufen</a>
          <a class="btn btn--ghost" href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
        </div>
      </div>
    </nav>
  </div>
</header>`;
}

export function footer(site, { prefix = '' } = {}) {
  const c = site.contact;
  const a = c.address;
  const hours = `${esc(c.hours)}${c.days ? `, ${esc(c.days)}` : ''}`;
  const group = (id, title, body) => `<details class="footer__group" data-footer-group>
      <summary><h2 class="footer__title">${title}</h2>${icon('chevronDown', 'footer__chev')}</summary>
      <div class="footer__body">${body}</div>
    </details>`;

  const social = site.social?.length
    ? group('social', 'Folgen Sie uns', `<ul class="footer__list">${site.social.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>`)
    : '';

  return `<footer class="site-footer">
  <div class="container footer__grid">
    <div class="footer__brand">
      <a class="brand brand--light" href="${prefix || '/'}#top">${logo(site, { tag: false })}<span class="visually-hidden"> – zur Startseite</span></a>
      <p class="footer__claim">${esc(site.site.claimAlt)}</p>
      <p>Professionelle Reinigung in ${esc(c.serviceArea)} – für Wohnungen, Häuser, Büros, Baustellen, Fenster und Fassaden.</p>
    </div>
    ${group('kontakt', 'Kontakt', `<ul class="footer__list footer__list--icons">
      <li><a href="${telHref(c.phone)}">${icon('phone')}${esc(c.phone)}</a></li>
      <li><a href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')}Über WhatsApp kontaktieren</a></li>
      <li><a href="${mailHref(c.email)}">${icon('mail')}${esc(c.email)}</a></li>
      <li><span>${icon('pin')}${esc(a.street)}, ${esc(a.zip)} ${esc(a.city)}</span></li>
    </ul>`)}
    ${group('zeiten', 'Erreichbarkeit', `<ul class="footer__list footer__list--icons"><li><span>${icon('clock')}${hours}</span></li><li><span>${icon('pin')}Einsatzgebiet: ${esc(c.serviceArea)}</span></li></ul>`)}
    ${group('nav', 'Navigation', `<ul class="footer__list">${site.nav.map((n) => `<li><a href="${prefix}${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}<li><a href="${prefix}#anfrage">Termin anfragen</a></li></ul>`)}
    ${group('recht', 'Rechtliches', `<ul class="footer__list">${site.legal.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}</ul>`)}
    ${social}
  </div>
  <div class="container footer__bottom">
    <p>© ${new Date().getFullYear()} ${esc(site.site.name)} · ${esc(site.site.tagline)}</p>
    <p>Bilder ohne Kennzeichnung sind Illustrationen – keine Kundenprojekte.</p>
  </div>
</footer>
<button class="to-top" type="button" aria-label="Nach oben scrollen" data-to-top hidden>${icon('arrowUp')}</button>`;
}
