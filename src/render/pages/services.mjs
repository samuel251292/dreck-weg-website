// Leistungsübersicht und Leistungsdetailseiten
import { esc, telHref } from '../util.mjs';
import { icon } from '../icons.mjs';
import { page, servicePath, inquiryPath, breadcrumbLd } from '../components/shell.mjs';
import { pageHero, sectionHead, serviceCard, factsBar, steps, ctaBanner, faqList, faqLd, media, kicker } from '../components/ui.mjs';

export function renderServices(site) {
  const crumbs = [{ label: 'Startseite', href: '/' }, { label: 'Leistungen', href: '/leistungen/' }];
  return page(site, {
    title: `Leistungen – ${site.site.name} | Reinigungsservice ${site.contact.serviceArea}`,
    description: `Unsere Reinigungsleistungen in ${site.contact.serviceArea}: ${site.services.map((s) => s.title).join(', ')}. Individuelles Angebot, unverbindlich anfragen.`,
    path: '/leistungen/',
    bodyClass: 'page-services',
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs)],
    content: `${pageHero(site, {
      crumbs,
      title: 'Unsere <span class="accent">Leistungen</span>',
      lead: 'Professionelle Reinigungslösungen für Privat und Gewerbe – zuverlässig, gründlich und flexibel.',
      actions: `<a class="btn btn--primary btn--lg" href="${inquiryPath()}">Jetzt Anfrage stellen ${icon('arrowRight')}</a>`,
    })}
<section class="section" aria-labelledby="overview-title">
  <div class="container">
    ${sectionHead({ id: 'overview-title', title: 'Unsere Reinigungsleistungen <span class="accent">im Überblick</span>', text: 'Maßgeschneiderte Reinigung – professionell, effizient und nach Ihren Bedürfnissen.' })}
    <ul class="sgrid" data-reveal>${site.services.map((s) => serviceCard(s, { level: 3 })).join('')}</ul>
    <div class="facts-wrap facts-wrap--inline" data-reveal>${factsBar(site)}</div>
  </div>
</section>
<section class="section section--ice" aria-labelledby="process-title">
  <div class="container">
    ${sectionHead({ id: 'process-title', title: 'So einfach <span class="accent">funktioniert’s</span>', text: 'In wenigen Schritten zu Ihrer professionellen Reinigung.' })}
    ${steps(site)}
  </div>
</section>
${ctaBanner(site, { title: 'Jetzt unverbindliches <span class="accent">Angebot anfordern!</span>', text: 'Ob regelmäßig oder einmalig – wir erstellen Ihnen ein maßgeschneidertes Angebot.' })}`,
  });
}

export function renderServiceDetail(site, s) {
  const path = servicePath(s);
  const crumbs = [{ label: 'Startseite', href: '/' }, { label: 'Leistungen', href: '/leistungen/' }, { label: s.title, href: path }];
  const freq = site.form.frequencies.find((f) => f.value === s.frequency);
  const others = site.services.filter((x) => x.id !== s.id);
  const p = site.pricing;
  const faqs = site.faq.filter((f) => /verbindlich|kostet|Wunschtermin|regelmäßig/i.test(f.q));
  const c = site.contact;
  return page(site, {
    title: `${s.title} in ${c.serviceArea} – ${site.site.name}`,
    description: `${s.title} in ${c.serviceArea}: ${s.text} Unverbindlich anfragen und individuelles Angebot erhalten.`,
    path,
    bodyClass: 'page-service',
    preload: site.site.heroImage?.src,
    ld: [breadcrumbLd(site, crumbs), {
      '@context': 'https://schema.org', '@type': 'Service', name: s.title, description: s.text,
      areaServed: { '@type': 'City', name: c.serviceArea }, provider: { '@type': 'LocalBusiness', name: site.site.name },
    }],
    content: `${pageHero(site, {
      crumbs,
      kicker: 'Leistung',
      title: esc(s.title),
      lead: s.intro,
      actions: `<a class="btn btn--primary btn--lg" href="${inquiryPath({ leistung: s.id })}">Angebot anfragen ${icon('arrowRight')}</a>
        <a class="btn btn--ghost btn--lg" href="${telHref(c.phone)}">${icon('phone')} Anrufen</a>`,
    })}
<section class="section" aria-labelledby="scope-title">
  <div class="container detail__grid">
    <div class="detail__main" data-reveal>
      <div class="detail__media">${media(s.image, { iconName: s.icon, cls: 'detail__img' })}</div>
      <h2 id="scope-title">Das gehört <span class="accent">dazu</span></h2>
      <p>${esc(s.text)}</p>
      <ul class="checklist checklist--plain">${s.scope.map((x) => `<li>${icon('checkCircle')}<span>${esc(x)}</span></li>`).join('')}</ul>
      <div class="price-note">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.text)}</p>
        <ul class="tags" aria-label="Der Preis hängt ab von">${p.factors.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      </div>
    </div>
    <aside class="detail__side" data-reveal data-reveal-delay="1">
      <div class="card side-card">
        ${kicker('Ihr Rhythmus')}
        <h2 class="side-card__title">Einmalig oder regelmäßig?</h2>
        <p>${esc(site.rhythm.text)}</p>
        ${freq ? `<a class="btn btn--primary btn--block" href="${inquiryPath({ leistung: s.id, rhythmus: freq.value })}">${esc(freq.label)} anfragen ${icon('arrowRight')}</a>` : ''}
        <a class="btn btn--outline btn--block" href="${inquiryPath({ leistung: s.id })}">Anderen Rhythmus wählen</a>
      </div>
      <div class="card side-card side-card--contact on-dark">
        <h2 class="side-card__title">Fragen zur Leistung?</h2>
        <p>Wir beraten Sie gerne persönlich.</p>
        <a class="btn btn--light btn--block" href="${telHref(c.phone)}">${icon('phone')} ${esc(c.phone)}</a>
      </div>
    </aside>
  </div>
</section>
<section class="section section--ice" aria-labelledby="process-title">
  <div class="container">
    ${sectionHead({ id: 'process-title', title: 'So einfach <span class="accent">funktioniert’s</span>' })}
    ${steps(site)}
  </div>
</section>
<section class="section" aria-labelledby="dfaq-title">
  <div class="container faq-sec__grid">
    <div class="faq-sec__head" data-reveal>
      <h2 id="dfaq-title">Häufige <span class="accent">Fragen</span></h2>
      <a class="link-arrow" href="/faq/">Alle Fragen anzeigen ${icon('arrowRight')}</a>
    </div>
    <div data-reveal>${faqList(faqs)}</div>
  </div>
</section>
<section class="section section--soft" aria-labelledby="more-title">
  <div class="container">
    ${sectionHead({ id: 'more-title', title: 'Weitere <span class="accent">Leistungen</span>' })}
    <ul class="sgrid sgrid--four" data-reveal>${others.map((x) => serviceCard(x, { level: 3 })).join('')}</ul>
  </div>
</section>
${ctaBanner(site, { service: s.id })}`,
  });
}

export { faqLd };
