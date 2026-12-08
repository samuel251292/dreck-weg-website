// Angebotsanfrage, Kontakt, FAQ, Über uns, Referenzen
import { esc } from '../util.mjs';
import { icon } from '../icons.mjs';
import { page, inquiryPath, breadcrumbLd } from '../components/shell.mjs';
import { pageHero, sectionHead, contactCard, contactList, benefitChecklist, benefitGrid, faqList, faqLd, ctaBanner, reviewsBlock, placeholder, beforeAfter, kicker } from '../components/ui.mjs';
import { inquiryForm } from '../components/forms.mjs';

const crumbsFor = (label, href) => [{ label: 'Startseite', href: '/' }, { label, href }];

export function renderInquiry(site) {
  const crumbs = crumbsFor('Anfrage', '/anfrage/');
  return page(site, {
    title: `Angebot anfragen – ${site.site.name} | Reinigungsservice ${site.contact.serviceArea}`,
    description: 'Unverbindliches Angebot für Ihre Reinigung anfragen: Leistung, Rhythmus und Wunschtermin angeben – wir melden uns mit einem individuellen Angebot.',
    path: '/anfrage/',
    bodyClass: 'page-inquiry',
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs), faqLd(site.faq)],
    content: `${pageHero(site, {
      crumbs,
      title: 'Unverbindliches Angebot <span class="accent">anfragen</span>',
      lead: 'Teilen Sie uns Ihre Wünsche mit – wir erstellen für Sie ein maßgeschneidertes und faires Angebot.',
      badges: [{ icon: 'shield', label: 'Unverbindlich' }, { icon: 'bolt', label: 'Kostenlos' }, { icon: 'list', label: 'Individuelles Angebot' }],
    })}
<section class="section" aria-labelledby="form-title">
  <div class="container inq__grid">
    <div class="card inq__card" data-reveal>
      <h2 id="form-title">Ihre <span class="accent">Anfrage</span></h2>
      <p class="inq__lead">Füllen Sie das Formular aus – wir melden uns mit einem passenden Angebot bei Ihnen.</p>
      <p class="notice">${icon('info')}<span>${esc(site.form.nonBindingNote)}</span></p>
      ${inquiryForm(site, { variant: 'full', titleId: 'form-title' })}
    </div>
    <div class="inq__side">
      <div data-reveal data-reveal-delay="1">${contactCard(site)}</div>
      <div class="card side-card" data-reveal data-reveal-delay="2">
        <h2 class="side-card__title">Ihre Vorteile bei <span class="accent">${esc(site.site.name)}</span></h2>
        ${benefitChecklist(site)}
      </div>
    </div>
  </div>
</section>
<section class="section section--ice" aria-labelledby="ifaq-title">
  <div class="container faq-sec__grid">
    <div class="faq-sec__head" data-reveal>
      ${kicker('FAQ')}
      <h2 id="ifaq-title">Häufige Fragen <span class="accent">zur Anfrage</span></h2>
      <p>Hier finden Sie Antworten auf die wichtigsten Fragen rund um Ihre Anfrage und unser Angebot.</p>
    </div>
    <div data-reveal>${faqList(site.faq)}</div>
  </div>
</section>`,
  });
}

export function renderContact(site) {
  const crumbs = crumbsFor('Kontakt', '/kontakt/');
  return page(site, {
    title: `Kontakt – ${site.site.name} | Reinigungsservice ${site.contact.serviceArea}`,
    description: `Kontakt zu ${site.site.name}: Telefon, WhatsApp, E-Mail oder unverbindliche Anfrage über das Formular.`,
    path: '/kontakt/',
    bodyClass: 'page-contact',
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs)],
    content: `${pageHero(site, {
      crumbs,
      title: 'Wir sind für Sie <span class="accent">da.</span>',
      lead: 'Rufen Sie uns an, schreiben Sie uns oder senden Sie uns eine unverbindliche Anfrage.',
    })}
<section class="section" aria-labelledby="ways-title">
  <div class="container">
    ${sectionHead({ id: 'ways-title', title: 'So erreichen Sie <span class="accent">uns</span>' })}
    <div data-reveal>${contactList(site, { cls: 'clist--cards' })}</div>
  </div>
</section>
<section class="section section--soft" aria-labelledby="cform-title">
  <div class="container qinq__grid">
    <div class="qinq__panel on-dark" data-reveal>
      <div class="qinq__deco" aria-hidden="true">${icon('message')}</div>
      <h2 id="cform-title">Schreiben Sie <span class="accent">uns.</span></h2>
      <p>Schildern Sie kurz Ihr Anliegen – wir melden uns schnellstmöglich bei Ihnen.</p>
      <p class="qinq__more"><a href="${inquiryPath()}">Ausführliche Anfrage mit Wunschtermin ${icon('arrowRight')}</a></p>
    </div>
    <div class="qinq__form card" data-reveal data-reveal-delay="1">${inquiryForm(site, { variant: 'compact', titleId: 'cform-title' })}</div>
  </div>
</section>`,
  });
}

export function renderFaq(site) {
  const crumbs = crumbsFor('FAQ', '/faq/');
  return page(site, {
    title: `Häufige Fragen (FAQ) – ${site.site.name}`,
    description: `Antworten auf häufige Fragen zu Anfrage, Kosten, Terminen und Leistungen von ${site.site.name} in ${site.contact.serviceArea}.`,
    path: '/faq/',
    bodyClass: 'page-faq',
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs), faqLd(site.faq)],
    content: `${pageHero(site, {
      crumbs,
      title: 'Häufige <span class="accent">Fragen</span>',
      lead: 'Alles Wichtige rund um Anfrage, Angebot und Ablauf auf einen Blick.',
    })}
<section class="section" aria-label="Fragen und Antworten">
  <div class="container container--narrow" data-reveal>${faqList(site.faq, { cls: 'faq--large' })}</div>
</section>
${ctaBanner(site, { kicker: 'Ihre Frage war nicht dabei?', title: 'Fragen Sie uns <span class="accent">direkt.</span>', text: 'Wir beantworten Ihre Fragen gerne persönlich – telefonisch, per WhatsApp oder über das Anfrageformular.' })}`,
  });
}

export function renderAbout(site) {
  const crumbs = crumbsFor('Über uns', '/ueber-uns/');
  const a = site.about;
  return page(site, {
    title: `Über uns – ${site.site.name} | Reinigungsservice ${site.contact.serviceArea}`,
    description: a.intro,
    path: '/ueber-uns/',
    bodyClass: 'page-about',
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs)],
    content: `${pageHero(site, {
      crumbs,
      kicker: `Über ${site.site.name}`,
      title: esc(a.title).replace(/(Anspruch\.)$/, '<em class="accent">$1</em>'),
      lead: a.intro,
      badges: [{ icon: 'shield', label: 'Zuverlässig' }, { icon: 'sparkle', label: 'Gründlich' }, { icon: 'users', label: 'Persönlich' }],
    })}
<section class="section" aria-labelledby="story-title">
  <div class="container story__grid">
    <div data-reveal>${placeholder({ iconName: 'building', label: 'Platzhalter – Foto von Team oder Einsatz folgt', cls: 'story__img' })}</div>
    <div class="story__text" data-reveal data-reveal-delay="1">
      ${kicker('Wer wir sind')}
      <h2 id="story-title">Reinigung mit <span class="accent">Anspruch</span></h2>
      <p>${esc(a.text)}</p>
      <blockquote class="pull">${icon('quote')}<p>${esc(site.site.claimAlt)}</p></blockquote>
    </div>
  </div>
</section>
<section class="section section--soft" aria-labelledby="values-title">
  <div class="container">
    ${sectionHead({ id: 'values-title', kicker: 'Unsere Werte', title: 'Das macht <span class="accent">uns aus</span>' })}
    ${benefitGrid(site, { cls: 'benefits--cards' })}
  </div>
</section>
<section class="section" aria-labelledby="team-title">
  <div class="container team__grid">
    <div data-reveal>
      ${kicker('Unser Team')}
      <h2 id="team-title">Die Menschen hinter <span class="accent">${esc(site.site.name)}</span></h2>
      <p>Hier stellen wir Ihnen bald unser Team vor.</p>
    </div>
    <ul class="team" data-reveal data-reveal-delay="1">${[1, 2, 3].map(() => `<li>${placeholder({ iconName: 'users', label: 'Platzhalter – Teamfoto folgt', cls: 'team__img' })}</li>`).join('')}</ul>
  </div>
</section>
${reviewsBlock(site)}
${ctaBanner(site)}`,
  });
}

export function renderReferences(site) {
  const crumbs = crumbsFor('Referenzen', '/referenzen/');
  const items = site.beforeAfter.items;
  const has = items.length > 0;
  const real = items.some((it) => !it.example); // echte Auftragsfotos (nicht nur Beispiele)
  return page(site, {
    title: `Referenzen – ${site.site.name}`,
    description: `Referenzprojekte von ${site.site.name} – Reinigungsservice in ${site.contact.serviceArea}.`,
    path: '/referenzen/',
    bodyClass: 'page-references',
    noindex: !real, // Solange keine echten Auftragsfotos da sind, nicht in Suchmaschinen
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs)],
    content: `${pageHero(site, {
      crumbs,
      title: 'Unsere <span class="accent">Referenzen</span>',
      lead: real ? 'Ausgewählte Projekte mit echten Vorher-Nachher-Fotos. Ziehen Sie die Trennlinie, um den Unterschied zu sehen.'
        : has ? 'So kann der Unterschied aussehen. Ziehen Sie die Trennlinie, um vorher und nachher zu vergleichen.' : 'Hier zeigen wir bald ausgewählte Projekte mit echten Vorher-Nachher-Fotos.',
    })}
<section class="section" aria-labelledby="ref-title">
  <div class="container">
    ${has
      ? `${sectionHead({ id: 'ref-title', title: 'Vorher <span class="accent">&amp; Nachher</span>', text: real
        ? 'Die Fotos stammen aus echten Aufträgen und werden mit Zustimmung unserer Kundinnen und Kunden gezeigt.'
          + (items.some((it) => it.example) ? ' Als „Beispielhafte Darstellung“ markierte Bilder zeigen keinen eigenen Auftrag.' : '')
        : 'Die folgenden Bilder sind beispielhafte Darstellungen und zeigen keine eigenen Aufträge. Echte Referenzprojekte folgen.' })}
    <ul class="refs-grid" data-reveal>${items.map((it) => `<li>${beforeAfter(site, it)}</li>`).join('')}</ul>`
      : `${sectionHead({ id: 'ref-title', title: 'Referenzprojekte <span class="accent">folgen</span>', text: 'Wir sind neu in Wien. Sobald die ersten Projekte mit Zustimmung unserer Kundinnen und Kunden dokumentiert sind, finden Sie sie hier.' })}
    <div class="refs" data-reveal>
      <div>${beforeAfter(site)}</div>
      <ul class="refs__list">${[1, 2].map(() => `<li>${placeholder({ iconName: 'image', label: 'Platzhalter – Referenzprojekt folgt' })}</li>`).join('')}</ul>
    </div>`}
  </div>
</section>
${ctaBanner(site)}`,
  });
}
