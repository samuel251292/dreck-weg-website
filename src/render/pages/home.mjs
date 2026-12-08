// Startseite
import { esc, waHref } from '../util.mjs';
import { icon } from '../icons.mjs';
import { page, inquiryPath } from '../components/shell.mjs';
import { picture, kicker, badgeRow, wave, sectionHead, serviceRow, factsBar, beforeAfterSlider, benefitGrid, reviewsBlock, faqList, faqLd, steps } from '../components/ui.mjs';
import { inquiryForm } from '../components/forms.mjs';

// „Sauberkeit bis ins Detail.“ → letztes Wort als Akzent
function claim(text) {
  const i = text.lastIndexOf(' ');
  return i < 0 ? esc(text) : `${esc(text.slice(0, i))} <em class="accent">${esc(text.slice(i + 1))}</em>`;
}

function hero(site) {
  const c = site.contact;
  const img = site.site.heroImage;
  return `<section class="hero on-dark" aria-labelledby="hero-title">
  <div class="hero__media"><div class="hero__para" data-parallax="0.08">${img ? picture(img, { eager: true, cls: 'hero__img' }) : ''}</div></div>
  <div class="container hero__inner">
    <div class="hero__content">
      ${kicker(site.site.kicker, { light: true })}
      <h1 id="hero-title" class="hero__title">${claim(site.site.claim)}</h1>
      <p class="hero__lead">${esc(site.site.heroText)}</p>
      <div class="btn-row">
        <a class="btn btn--primary btn--lg" href="${inquiryPath()}">Kostenloses Angebot anfragen ${icon('arrowRight')}</a>
        <a class="btn btn--ghost btn--lg" href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
      </div>
      ${badgeRow(site.heroBadges)}
    </div>
  </div>
  ${wave()}
</section>`;
}

function services(site) {
  return `<section class="section services" aria-labelledby="services-title">
  <div class="container">
    ${sectionHead({ id: 'services-title', title: 'Unsere <span class="accent">Leistungen</span>', text: `Professionelle Reinigung für Privat und Gewerbe in ${site.contact.serviceArea} – alles aus einer Hand.` })}
    <div data-reveal>${serviceRow(site.services)}</div>
    <p class="center-link"><a class="link-arrow" href="/leistungen/">Alle Leistungen im Überblick ${icon('arrowRight')}</a></p>
  </div>
</section>`;
}

function difference(site) {
  return `<section class="section section--soft diff" aria-labelledby="diff-title">
  <div class="container diff__grid">
    <div class="diff__text" data-reveal>
      <span class="rule" aria-hidden="true"></span>
      <h2 id="diff-title">Der Unterschied ist <em class="accent">sichtbar.</em></h2>
      <p>Ziehen Sie den Regler, um zu sehen, was eine gründliche Reinigung bewirken kann.${site.beforeAfter.items.length > 1 ? ' Mit den Pfeilen wechseln Sie zum nächsten Projekt.' : ''}</p>
    </div>
    <div data-reveal data-reveal-delay="1">${beforeAfterSlider(site)}</div>
  </div>
</section>`;
}

function why(site) {
  return `<section class="section why" aria-labelledby="why-title">
  <div class="container why__grid">
    <div class="why__head" data-reveal>
      <span class="rule" aria-hidden="true"></span>
      <h2 id="why-title">Warum <span class="accent">${esc(site.site.name)}</span>?</h2>
      <p>Klare Kommunikation, ehrliche Angebote und der Anspruch, Räume spürbar sauber zu übergeben.</p>
    </div>
    ${benefitGrid(site, { cls: 'benefits--row' })}
  </div>
</section>`;
}

function process(site) {
  return `<section class="section section--ice" aria-labelledby="process-title">
  <div class="container">
    ${sectionHead({ id: 'process-title', title: 'So einfach <span class="accent">funktioniert’s</span>', text: 'In wenigen Schritten zu Ihrer professionellen Reinigung.' })}
    ${steps(site)}
  </div>
</section>`;
}

function quickInquiry(site) {
  return `<section class="section qinq" id="anfrage" aria-labelledby="qinq-title">
  <div class="container qinq__grid">
    <div class="qinq__panel on-dark" data-reveal>
      <div class="qinq__deco" aria-hidden="true">${icon('building')}</div>
      <h2 id="qinq-title">Jetzt unverbindliches <span class="accent">Angebot</span> anfragen.</h2>
      <p>Schildern Sie uns kurz Ihr Anliegen – wir melden uns schnellstmöglich mit einem passenden Angebot.</p>
      <p class="qinq__more"><a href="${inquiryPath()}">Mit Wunschtermin und Rhythmus anfragen ${icon('arrowRight')}</a></p>
    </div>
    <div class="qinq__form card" data-reveal data-reveal-delay="1">${inquiryForm(site, { variant: 'compact', titleId: 'qinq-title' })}</div>
  </div>
</section>`;
}

function faq(site) {
  const items = site.faq.slice(0, 4);
  return `<section class="section faq-sec" aria-labelledby="faq-title">
  <div class="container faq-sec__grid">
    <div class="faq-sec__head" data-reveal>
      <h2 id="faq-title">Häufige Fragen <span class="accent">(FAQ)</span></h2>
      <p>Hier finden Sie Antworten auf die häufigsten Fragen.</p>
      <a class="link-arrow" href="/faq/">Alle Fragen anzeigen ${icon('arrowRight')}</a>
    </div>
    <div data-reveal data-reveal-delay="1">${faqList(items)}</div>
  </div>
</section>`;
}

export function renderHome(site) {
  return page(site, {
    title: site.site.title,
    description: site.site.description,
    path: '/',
    bodyClass: 'page-home',
    preload: site.site.heroImage?.src,
    ld: [faqLd(site.faq.slice(0, 4))],
    content: `${hero(site)}
<div class="container facts-wrap" data-reveal>${factsBar(site, { cls: 'facts--float' })}</div>
${services(site)}
${difference(site)}
${why(site)}
${reviewsBlock(site)}
${process(site)}
${quickInquiry(site)}
${faq(site)}`,
  });
}
