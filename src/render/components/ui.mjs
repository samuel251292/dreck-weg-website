// Wiederverwendbare Bausteine für alle Seiten.
import { esc, telHref, waHref, mailHref } from '../util.mjs';
import { icon } from '../icons.mjs';
import { asset, hasAsset } from '../assets.mjs';
import { servicePath, inquiryPath } from './shell.mjs';

export const PLACEHOLDER_NOTE = 'Platzhalter – Foto folgt';

/* ---------- Bilder ---------- */
// AVIF-Variante neben der Bilddatei (z. B. reinigung.avif zu reinigung.webp) wird automatisch eingebunden.
function avifSource(src) {
  const avif = src.replace(/\.(webp|jpe?g|png)$/i, '.avif');
  return avif !== src && hasAsset(avif) ? `<source type="image/avif" srcset="${esc(asset(avif))}">` : '';
}

export function picture(img, { eager = false, cls = '', sizes = '' } = {}) {
  return `<figure class="media ${cls}">
    <picture>${avifSource(img.src)}<img src="${esc(asset(img.src))}" width="${img.width}" height="${img.height}" alt="${esc(img.alt || '')}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${sizes ? ` sizes="${sizes}"` : ''}></picture>
  </figure>`;
}

// Gekennzeichneter Platzhalter, solange kein echtes Foto vorhanden ist
export function placeholder({ iconName = 'image', label = PLACEHOLDER_NOTE, cls = '', tone = 'ice' } = {}) {
  return `<figure class="ph ph--${tone} ${cls}" role="img" aria-label="${esc(label)}">
    <span class="ph__icon">${icon(iconName)}</span>
    <figcaption class="ph__label">${icon('image')}${esc(label)}</figcaption>
  </figure>`;
}

export const media = (img, opts = {}) => (img ? picture(img, opts) : placeholder(opts));

/* ---------- Text-Bausteine ---------- */
export function kicker(text, { light = false } = {}) {
  return `<p class="kicker${light ? ' kicker--light' : ''}">${esc(text)}</p>`;
}

// title darf HTML enthalten (z. B. <span class="accent">), wird nur aus eigenem Code befüllt
export function sectionHead({ id, kicker: k, title, text = '', align = 'center', level = 2, light = false }) {
  return `<div class="section-head section-head--${align}" data-reveal>
    ${k ? kicker(k, { light }) : ''}
    <h${level}${id ? ` id="${id}"` : ''}>${title}</h${level}>
    ${text ? `<p class="section-head__text">${esc(text)}</p>` : ''}
  </div>`;
}

export function breadcrumb(crumbs) {
  return `<nav class="crumbs" aria-label="Brotkrümelnavigation"><ol>${crumbs.map((c, i) => i === crumbs.length - 1
    ? `<li><span aria-current="page">${esc(c.label)}</span></li>`
    : `<li><a href="${c.href}">${i === 0 ? icon('home') : ''}${esc(c.label)}</a>${icon('chevronRight')}</li>`).join('')}</ol></nav>`;
}

/* ---------- Hero-Unterseiten ---------- */
export function pageHero(site, { crumbs, kicker: k, title, lead, actions = '', badges = [], image = site.site.heroImage, titleId = 'page-title' }) {
  return `<section class="phero on-dark" aria-labelledby="${titleId}">
  <div class="phero__media" aria-hidden="${image ? 'false' : 'true'}">${image ? picture(image, { eager: true, cls: 'phero__img' }) : ''}</div>
  <div class="container phero__inner">
    ${crumbs ? breadcrumb(crumbs) : ''}
    ${k ? kicker(k, { light: true }) : ''}
    <h1 id="${titleId}" class="phero__title">${title}</h1>
    ${lead ? `<p class="phero__lead">${esc(lead)}</p>` : ''}
    ${actions ? `<div class="btn-row">${actions}</div>` : ''}
    ${badges.length ? badgeRow(badges) : ''}
  </div>
  ${wave()}
</section>`;
}

export function badgeRow(badges) {
  return `<ul class="badges">${badges.map((b) => `<li>${icon(b.icon)}<span>${esc(b.label)}</span></li>`).join('')}</ul>`;
}

// Geschwungene Kante unten im Hero (weiß mit Cyan-Linie)
export function wave() {
  return `<svg class="wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="wave__fill" d="M0 120V88C260 112 560 118 860 92 1100 71 1290 36 1440 0v120Z"/>
    <path class="wave__line" d="M0 84C260 108 560 114 860 88 1100 67 1290 32 1440-4"/>
  </svg>`;
}

/* ---------- Leistungen ---------- */
export function serviceCard(s, { level = 3, eager = false } = {}) {
  return `<li class="scard">
    <a class="scard__link" href="${servicePath(s)}">
      <div class="scard__media">${media(s.image, { iconName: s.icon, cls: 'scard__img', eager })}</div>
      <div class="scard__body">
        <span class="scard__badge">${icon(s.icon)}</span>
        <h${level} class="scard__title">${esc(s.title)}</h${level}>
        <p class="scard__text">${esc(s.short || s.text)}</p>
        <span class="scard__more">Mehr erfahren ${icon('arrowRight')}</span>
      </div>
    </a>
  </li>`;
}

export function serviceRow(services, { label = 'Leistungen', level = 3 } = {}) {
  return `<div class="srow" data-carousel>
    <ul class="srow__track" data-track aria-label="${esc(label)}, auf Mobilgeräten horizontal wischbar">${services.map((s) => serviceCard(s, { level })).join('')}</ul>
    <div class="srow__controls">
      <button class="icon-btn" type="button" data-prev aria-label="Vorherige Leistung">${icon('arrowLeft')}</button>
      <div class="dots" data-dots>${services.map((_, i) => `<span class="dots__dot"${i === 0 ? ' data-active' : ''}></span>`).join('')}</div>
      <button class="icon-btn" type="button" data-next aria-label="Nächste Leistung">${icon('arrowRight')}</button>
    </div>
  </div>`;
}

/* ---------- Fakten & Vorteile ---------- */
export function factsBar(site, { cls = '' } = {}) {
  return `<ul class="facts ${cls}" aria-label="Auf einen Blick">${site.facts.map((f) => `<li class="facts__item">
      <span class="facts__icon">${icon(f.icon)}</span>
      <span><strong>${esc(f.title)}</strong><span>${esc(f.text)}</span></span>
    </li>`).join('')}</ul>`;
}

export function benefitGrid(site, { level = 3, cls = '' } = {}) {
  return `<ul class="benefits ${cls}">${site.benefits.map((b, i) => `<li class="benefit" data-reveal data-reveal-delay="${i % 4}">
      <span class="benefit__icon">${icon(b.icon)}</span>
      <h${level} class="benefit__title">${esc(b.title)}</h${level}>
      <p>${esc(b.text)}</p>
    </li>`).join('')}</ul>`;
}

export function benefitChecklist(site) {
  return `<ul class="checklist">${site.benefits.map((b) => `<li>${icon('checkCircle')}<span><strong>${esc(b.title)}</strong>${esc(b.text)}</span></li>`).join('')}</ul>`;
}

/* ---------- Ablauf ---------- */
export function steps(site, { level = 3 } = {}) {
  return `<ol class="steps">${site.steps.map((s, i) => `<li class="step" data-reveal data-reveal-delay="${i}">
      <span class="step__num" aria-hidden="true">${i + 1}</span>
      <span class="step__icon">${icon(['send', 'calendar', 'sparkle'][i] || 'check')}</span>
      <div>
        <h${level} class="step__title"><span class="visually-hidden">Schritt ${i + 1}: </span>${esc(s.title)}</h${level}>
        <p>${esc(s.text)}</p>
      </div>
    </li>`).join('')}</ol>`;
}

/* ---------- Vorher-Nachher ---------- */
function windowArt(dirty) {
  // Gezeichnete Platzhalter-Illustration (kein Foto, kein Kundenprojekt)
  const specks = dirty
    ? Array.from({ length: 70 }, (_, i) => {
      const x = (i * 97) % 800; const y = (i * 53 + (i % 7) * 31) % 500; const r = 1.5 + (i % 5) * .8;
      return `<circle cx="${x}" cy="${y}" r="${r}"/>`;
    }).join('')
    : '';
  return `<svg class="ba__art" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="ba-sky-${dirty ? 'd' : 'c'}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#007DA8"/><stop offset=".6" stop-color="#00B8D4"/><stop offset="1" stop-color="#EAF8FC"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#ba-sky-${dirty ? 'd' : 'c'})"/>
    <g fill="#062747" opacity=".85"><rect x="40" y="300" width="120" height="200"/><rect x="180" y="250" width="90" height="250"/><rect x="560" y="280" width="110" height="220"/><rect x="690" y="230" width="90" height="270"/></g>
    <g fill="#EAF8FC" opacity=".5"><circle cx="330" cy="360" r="70"/><circle cx="420" cy="340" r="90"/><circle cx="500" cy="370" r="60"/></g>
    ${dirty ? `<rect width="800" height="500" fill="#64748B" opacity=".55"/>
    <g fill="#F4F6F8" opacity=".35">${specks}</g>
    <g stroke="#F4F6F8" stroke-width="10" opacity=".18" fill="none"><path d="M60 40c120 90 40 200 160 290"/><path d="M400 20c-60 140 90 210 20 380"/><path d="M640 60c80 100-20 180 60 300"/></g>` : `<g stroke="#FFFFFF" stroke-width="18" opacity=".35"><path d="M90 0 0 90M260 0 0 260"/></g>`}
    <g fill="none" stroke="#062747" stroke-width="22"><rect x="11" y="11" width="778" height="478"/><path d="M400 0v500M0 250h800"/></g>
  </svg>`;
}

// Vorher-Nachher-Schieberegler. Ohne Eintrag in content/site.json (beforeAfter.items)
// wird eine gekennzeichnete Illustration gezeigt.
export function beforeAfter(site, item = site.beforeAfter.items[0]) {
  const img = (x) => `<picture>${avifSource(x.src)}<img src="${esc(asset(x.src))}" width="${x.width}" height="${x.height}" alt="${esc(x.alt || '')}" loading="lazy" decoding="async"></picture>`;
  const before = item ? img(item.before) : windowArt(true);
  const after = item ? img(item.after) : windowArt(false);
  const note = !item ? 'Platzhalter-Illustration – kein Kundenprojekt. Echte Vorher-Nachher-Fotos folgen.'
    : item.example ? `${esc(item.caption || '')}${item.caption ? ' · ' : ''}Beispielhafte Darstellung` : esc(item.caption || '');
  return `<figure class="ba" data-ba>
    <div class="ba__stage">
      <div class="ba__layer ba__layer--after">${after}</div>
      <div class="ba__layer ba__layer--before" data-ba-before>${before}</div>
      <span class="ba__label ba__label--before">Vorher</span>
      <span class="ba__label ba__label--after">Nachher</span>
      <span class="ba__handle" aria-hidden="true"><span>${icon('swipe')}</span></span>
      <input class="ba__range" type="range" min="0" max="100" value="50" step="1" aria-label="Vorher-Nachher-Vergleich${item?.caption ? ` (${esc(item.caption)})` : ''}: Trennlinie verschieben" data-ba-range>
    </div>
    ${note ? `<figcaption class="ba__note">${!item || item.example ? icon('info') : ''}<span>${note}</span></figcaption>` : ''}
  </figure>`;
}

// Mehrere Vorher-Nachher-Projekte als Slider: Wechsel mit Pfeilen, Punkten oder Wischen
// unter dem Bild (auf dem Bild selbst verschiebt man die Trennlinie). Ein Projekt → einzelner Regler.
export function beforeAfterSlider(site) {
  const items = site.beforeAfter.items;
  if (items.length < 2) return beforeAfter(site);
  return `<div class="baslider" data-carousel>
    <ul class="baslider__track" data-track aria-label="Vorher-Nachher-Projekte">${items.map((it, i) => `<li aria-label="Projekt ${i + 1} von ${items.length}">${beforeAfter(site, it)}</li>`).join('')}</ul>
    <div class="srow__controls">
      <button class="icon-btn" type="button" data-prev aria-label="Vorheriges Projekt">${icon('arrowLeft')}</button>
      <div class="dots" data-dots>${items.map((_, i) => `<span class="dots__dot"${i === 0 ? ' data-active' : ''}></span>`).join('')}</div>
      <button class="icon-btn" type="button" data-next aria-label="Nächstes Projekt">${icon('arrowRight')}</button>
    </div>
  </div>`;
}

/* ---------- Bewertungen (nur echte, freigegebene) ---------- */
export function reviewsBlock(site, { titleId = 'reviews-title', title = 'Das sagen unsere <span class="accent">Kunden.</span>' } = {}) {
  return `<section class="section reviews-band" aria-labelledby="${titleId}">
  <div class="container">
    <div class="reviews on-dark" data-reveal>
      <div class="reviews__head">
        <h2 id="${titleId}">${title}</h2>
        <button class="btn btn--light btn--sm" type="button" data-review-open>Bewertung abgeben ${icon('arrowRight')}</button>
      </div>
      <div class="reviews__content" data-reviews aria-live="polite">
        <div class="reviews__empty" data-reviews-empty>
          <span class="reviews__icon">${icon('quote')}</span>
          <div>
            <p class="reviews__empty-title">Noch keine veröffentlichten Bewertungen.</p>
            <p>Wir sind neu in Wien. Sie hatten bereits eine Reinigung mit uns? Wir freuen uns über Ihre ehrliche Meinung – sie erscheint nach einer kurzen Prüfung hier.</p>
          </div>
        </div>
        <ul class="reviews__list" data-reviews-list hidden></ul>
        <div class="reviews__controls" data-reviews-controls hidden>
          <button class="icon-btn" type="button" data-reviews-prev aria-label="Vorherige Bewertungen">${icon('arrowLeft')}</button>
          <div class="dots reviews__dots" data-reviews-dots></div>
          <button class="icon-btn" type="button" data-reviews-next aria-label="Weitere Bewertungen">${icon('arrowRight')}</button>
        </div>
      </div>
    </div>
  </div>
  ${reviewDialog(site)}
</section>`;
}

function reviewDialog(site) {
  const options = site.services.map((s) => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join('');
  const stars = [5, 4, 3, 2, 1].map((n) => `<input type="radio" id="rv-r${n}" name="rating" value="${n}"><label for="rv-r${n}" title="${n} von 5 Sternen">${icon('star')}<span class="visually-hidden">${n} von 5 Sternen</span></label>`).join('');
  return `<dialog class="dialog" id="review-dialog" aria-labelledby="review-dialog-title" data-review-dialog>
    <form class="form" method="dialog" novalidate data-review-form>
      <div class="dialog__head">
        <h2 id="review-dialog-title">Bewertung abgeben</h2>
        <button class="icon-btn" type="button" data-review-close aria-label="Dialog schließen">${icon('close')}</button>
      </div>
      <p class="form__hint">Ihre Bewertung wird erst nach einer Prüfung veröffentlicht. Pflichtfelder sind mit * gekennzeichnet.</p>
      <div class="form__error-summary" data-error-summary tabindex="-1" hidden></div>
      <div class="field">
        <label for="rv-name">Name oder Initialen *</label>
        <input id="rv-name" name="name" type="text" autocomplete="name" maxlength="60" required aria-describedby="rv-name-help rv-name-err">
        <p class="field__help" id="rv-name-help">Wird öffentlich angezeigt, z. B. „Maria K.“</p>
        <p class="field__error" id="rv-name-err" data-error-for="name" hidden></p>
      </div>
      <div class="field">
        <label for="rv-service">Leistung (optional)</label>
        <div class="select"><select id="rv-service" name="service" data-service-names><option value="">Bitte auswählen</option>${options}</select>${icon('chevronDown')}</div>
        <p class="field__error" data-error-for="service" hidden></p>
      </div>
      <fieldset class="field">
        <legend>Ihre Bewertung *</legend>
        <div class="stars-input" aria-describedby="rv-rating-err">${stars}</div>
        <p class="field__error" id="rv-rating-err" data-error-for="rating" hidden></p>
      </fieldset>
      <div class="field">
        <label for="rv-text">Ihre Erfahrung *</label>
        <textarea id="rv-text" name="text" rows="5" minlength="20" maxlength="1000" required aria-describedby="rv-text-help rv-text-err"></textarea>
        <p class="field__help" id="rv-text-help">Mindestens 20 Zeichen.</p>
        <p class="field__error" id="rv-text-err" data-error-for="text" hidden></p>
      </div>
      <div class="field field--check">
        <input id="rv-consent" name="consent" type="checkbox" required aria-describedby="rv-consent-err">
        <label for="rv-consent">Ich bin einverstanden, dass meine Bewertung mit dem angegebenen Namen nach Prüfung auf dieser Website veröffentlicht wird. Details in der <a href="/datenschutz.html">Datenschutzerklärung</a>. *</label>
        <p class="field__error" id="rv-consent-err" data-error-for="consent" hidden></p>
      </div>
      <div class="hp" aria-hidden="true"><label for="rv-website">Website</label><input id="rv-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <p class="form__status" data-form-status role="status"></p>
      <button class="btn btn--primary btn--block" type="submit" data-submit><span data-submit-label>Bewertung senden</span></button>
      <div class="form__success" data-form-success tabindex="-1" hidden>
        <span class="form__success-icon">${icon('check')}</span>
        <h3>Vielen Dank für Ihre Bewertung!</h3>
        <p>Sie wurde übermittelt und wird nach einer Prüfung veröffentlicht.</p>
        <button class="btn btn--outline" type="button" data-review-close-done>Schließen</button>
      </div>
    </form>
  </dialog>`;
}

/* ---------- FAQ ---------- */
export function faqList(items, { cls = '' } = {}) {
  return `<div class="faq ${cls}">${items.map((f, i) => `<details class="faq__item"${i === 0 ? ' open' : ''}>
      <summary class="faq__q"><span>${esc(f.q)}</span><span class="faq__icon" aria-hidden="true">${icon('chevronDown')}</span></summary>
      <div class="faq__a"><p>${esc(f.a)}</p></div>
    </details>`).join('')}</div>`;
}

export function faqLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

/* ---------- CTA-Banner ---------- */
export function ctaBanner(site, { kicker: k = 'Jetzt unverbindlich anfragen', title = 'Lassen Sie sich ein <span class="accent">individuelles Angebot</span> erstellen.', text = 'Ob einmalig oder regelmäßig – wir prüfen den Aufwand und melden uns persönlich.', service = '' } = {}) {
  const c = site.contact;
  return `<section class="section section--tight" aria-label="Angebot anfragen">
  <div class="container">
    <div class="cta on-dark" data-reveal>
      <div class="cta__deco" aria-hidden="true" data-parallax="0.06">${icon('sparkle')}</div>
      <div class="cta__text">
        ${kicker(k, { light: true })}
        <h2 class="cta__title">${title}</h2>
        <p>${esc(text)}</p>
      </div>
      <div class="btn-row cta__actions">
        <a class="btn btn--primary btn--lg" href="${inquiryPath({ leistung: service })}">Angebot anfragen ${icon('arrowRight')}</a>
        <a class="btn btn--ghost btn--lg" href="${telHref(c.phone)}">${icon('phone')} ${esc(c.phone)}</a>
      </div>
    </div>
  </div>
</section>`;
}

/* ---------- Kontakt ---------- */
export function contactList(site, { cls = '' } = {}) {
  const c = site.contact;
  const a = c.address;
  return `<ul class="clist ${cls}">
    <li><a href="${telHref(c.phone)}"><span class="clist__icon">${icon('phone')}</span><span><strong>${esc(c.phone)}</strong><span>${esc(c.hours)}${c.days ? `, ${esc(c.days)}` : ''}</span></span></a></li>
    <li><a href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener"><span class="clist__icon">${icon('whatsapp')}</span><span><strong>WhatsApp</strong><span>Nachricht schreiben</span></span></a></li>
    <li><a href="${mailHref(c.email)}"><span class="clist__icon">${icon('mail')}</span><span><strong>${esc(c.email)}</strong><span>Schreiben Sie uns eine E-Mail</span></span></a></li>
    <li><span class="clist__static"><span class="clist__icon">${icon('pin')}</span><span><strong>${esc(c.serviceArea)}</strong><span>${esc(a.street)}, ${esc(a.zip)} ${esc(a.city)}</span></span></span></li>
  </ul>`;
}

export function contactCard(site, { title = 'Direkter Kontakt', text = 'Sie haben Fragen oder möchten Ihr Anliegen lieber persönlich besprechen?' } = {}) {
  return `<aside class="ccard on-dark" aria-labelledby="ccard-title">
    <h2 class="ccard__title" id="ccard-title">${esc(title)}</h2>
    <p class="ccard__text">${esc(text)}</p>
    ${contactList(site, { cls: 'clist--dark' })}
  </aside>`;
}
