// Seitenrahmen: <head>, Header mit Navigation, Footer, „Nach oben“-Button und Seitenhülle.
import { esc, telHref, waHref, mailHref } from '../util.mjs';
import { icon } from '../icons.mjs';
import { asset, hasAsset } from '../assets.mjs';

export const servicePath = (s) => `/leistungen/${s.slug}/`;
export const inquiryPath = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return `/anfrage/${q ? `?${q}` : ''}`;
};

// Verbindliches Logo – unverändert eingebunden (AVIF, sonst PNG).
export function logo(site, { cls = '' } = {}) {
  const l = site.site.logo;
  const avif = l.src.replace(/\.png$/i, '.avif');
  const source = avif !== l.src && hasAsset(avif) ? `<source type="image/avif" srcset="${esc(asset(avif))}">` : '';
  return `<picture>${source}<img class="brand__logo ${cls}" src="${esc(asset(l.src))}" width="${l.width}" height="${l.height}" alt="${esc(site.site.name)}"></picture>`;
}

function jsonLd(site, extra = []) {
  const c = site.contact;
  const business = {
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
  if (site.site.published) business.url = site.site.url;
  return [business, ...extra]
    .map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
}

export function breadcrumbLd(site, crumbs) {
  const base = site.site.url.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: base + c.href })),
  };
}

export function head(site, { title, description, path = '/', noindex = false, scripts = ['/assets/js/main.js'], ld = [], preload = '' }) {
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
<meta name="theme-color" content="#062747">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_AT">
<meta property="og:site_name" content="${esc(site.site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
${preload ? `<link rel="preload" href="${esc(asset(preload))}" as="image" fetchpriority="high">` : ''}
<link rel="stylesheet" href="${asset('/assets/css/main.css')}">
${scripts.map((s) => `<script src="${asset(s)}" defer></script>`).join('\n')}
${ld === false ? '' : jsonLd(site, ld)}
</head>`;
}

function isActive(href, current) {
  if (href === '/') return current === '/';
  return current.startsWith(href);
}

export function header(site, { current = '/' } = {}) {
  const c = site.contact;
  const serviceLinks = site.services.map((s) => `<li><a href="${servicePath(s)}"${current === servicePath(s) ? ' aria-current="page"' : ''}>${icon(s.icon)}<span>${esc(s.title)}</span></a></li>`).join('');

  const desktopItems = site.nav.map((n) => {
    const active = isActive(n.href, current);
    if (n.children === 'services') {
      return `<li class="nav__item nav__item--drop" data-dropdown>
        <a class="nav__link" href="${n.href}"${active ? ' aria-current="page"' : ''}>${esc(n.label)}</a>
        <button class="nav__drop-btn" type="button" aria-expanded="false" aria-controls="nav-services" data-dropdown-toggle>${icon('chevronDown')}<span class="visually-hidden">Leistungen anzeigen</span></button>
        <div class="nav__drop" id="nav-services" data-dropdown-panel>
          <ul class="nav__drop-list">${serviceLinks}</ul>
          <a class="nav__drop-all" href="${n.href}">Alle Leistungen ${icon('arrowRight')}</a>
        </div>
      </li>`;
    }
    return `<li class="nav__item"><a class="nav__link" href="${n.href}"${active ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`;
  }).join('');

  const mobileItems = site.nav.map((n) => {
    const active = isActive(n.href, current) ? ' aria-current="page"' : '';
    if (n.children === 'services') {
      return `<li><a class="mnav__link" href="${n.href}"${active}>${esc(n.label)}</a><ul class="mnav__sub">${serviceLinks}</ul></li>`;
    }
    return `<li><a class="mnav__link" href="${n.href}"${active}>${esc(n.label)}</a></li>`;
  }).join('');

  return `<a class="skip-link" href="#main">Zum Inhalt springen</a>
<header class="site-header" data-header>
  <div class="container header__inner">
    <a class="brand" href="/">${logo(site)}<span class="visually-hidden"> – zur Startseite</span></a>
    <nav class="nav" aria-label="Hauptnavigation"><ul class="nav__list">${desktopItems}</ul></nav>
    <div class="header__actions">
      <a class="btn btn--outline btn--sm header__phone" href="${telHref(c.phone)}">${icon('phone')}<span>${esc(c.phone)}</span></a>
      <a class="btn btn--primary btn--sm header__cta" href="${inquiryPath()}">Angebot anfragen ${icon('arrowRight')}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
        <span class="menu-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="visually-hidden" data-menu-label>Menü öffnen</span>
      </button>
    </div>
  </div>
  <div class="mnav" id="mobile-menu" hidden data-menu>
    <nav class="container" aria-label="Mobile Navigation">
      <ul class="mnav__list">${mobileItems}</ul>
      <div class="mnav__actions">
        <a class="btn btn--primary btn--block" href="${inquiryPath()}">Kostenloses Angebot anfragen ${icon('arrowRight')}</a>
        <div class="mnav__row">
          <a class="btn btn--outline" href="${telHref(c.phone)}">${icon('phone')} Anrufen</a>
          <a class="btn btn--outline" href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
        </div>
      </div>
    </nav>
  </div>
</header>`;
}

// Footer-Spaltentitel: auf dem Handy ein Aufklapp-Button, ab Tablet eine normale Überschrift
// (main.js deaktiviert den Button dort). Ohne JavaScript bleiben alle Listen sichtbar.
const foldTitle = (label, id) => `<h2 class="footer__title"><button class="footer__toggle" type="button" aria-expanded="false" aria-controls="${id}" data-fold-toggle>${label}${icon('chevronDown')}</button></h2>`;

export function footer(site) {
  const c = site.contact;
  const a = c.address;
  const hours = `${esc(c.hours)}${c.days ? `, ${esc(c.days)}` : ''}`;
  const social = site.social?.length
    ? `<ul class="footer__social">${site.social.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>`
    : '';
  return `<footer class="site-footer on-dark">
  <div class="container footer__grid">
    <div class="footer__brand">
      <a class="brand brand--plate" href="/">${logo(site)}<span class="visually-hidden"> – zur Startseite</span></a>
      <p>Ihr Partner für professionelle Reinigung in ${esc(c.serviceArea)} – für Privat und Gewerbe.</p>
      ${social}
    </div>
    <div class="footer__col" data-fold>
      ${foldTitle('Navigation', 'f-nav')}
      <ul class="footer__list" id="f-nav">${site.nav.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join('')}<li><a href="${inquiryPath()}">Angebot anfragen</a></li></ul>
    </div>
    <div class="footer__col" data-fold>
      ${foldTitle('Leistungen', 'f-services')}
      <ul class="footer__list" id="f-services">${site.services.map((s) => `<li><a href="${servicePath(s)}">${esc(s.title)}</a></li>`).join('')}</ul>
    </div>
    <div class="footer__col" data-fold>
      ${foldTitle('Kontakt', 'f-contact')}
      <ul class="footer__list footer__list--icons" id="f-contact">
        <li><a href="${telHref(c.phone)}">${icon('phone')}<span>${esc(c.phone)}</span></a></li>
        <li><a href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a></li>
        <li><a href="${mailHref(c.email)}">${icon('mail')}<span>${esc(c.email)}</span></a></li>
        <li><span>${icon('pin')}<span>${esc(a.street)}, ${esc(a.zip)} ${esc(a.city)}</span></span></li>
        <li><span>${icon('clock')}<span>${hours}</span></span></li>
      </ul>
    </div>
  </div>
  <div class="container footer__bottom">
    <p>© ${new Date().getFullYear()} ${esc(site.site.name)} · ${esc(site.site.tagline)}</p>
    <ul class="footer__legal">${site.legal.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}</ul>
  </div>
</footer>
<button class="to-top" type="button" aria-label="Nach oben scrollen" data-to-top hidden>${icon('arrowUp')}</button>`;
}

// Vollständige Seite mit Rahmen
export function page(site, { title, description, path, bodyClass = '', noindex = false, ld = [], preload = '', scripts, content }) {
  return `${head(site, { title, description, path, noindex, ld, preload, scripts })}
<body class="${bodyClass}">
${header(site, { current: path })}
<main id="main" tabindex="-1">
${content}
</main>
${footer(site)}
</body>
</html>
`;
}
