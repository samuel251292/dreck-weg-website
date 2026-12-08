// Onepage: alle Abschnitte der Startseite.
import { esc, telHref, waHref, mailHref, pad2 } from './util.mjs';
import { icon } from './icons.mjs';
import { head, header, footer } from './layout.mjs';
import { beforeIllustration, afterIllustration } from './illustrations.mjs';

const SYMBOL_NOTE = 'Allgemeines Symbolbild – kein abgebildetes Kundenprojekt.';

function picture(img, { eager = false, cls = '' } = {}) {
  return `<figure class="media ${cls}">
    <img src="${esc(img.src)}" width="${img.width}" height="${img.height}" alt="${esc(img.alt || '')}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    ${img.symbolic ? `<figcaption class="media__note">${SYMBOL_NOTE}</figcaption>` : ''}
  </figure>`;
}

const eyebrow = (text, cls = '') => `<p class="eyebrow ${cls}">${esc(text)}</p>`;

function carouselDots(count, label) {
  return `<div class="dots" data-dots role="group" aria-label="${esc(label)}">${
    Array.from({ length: count }, (_, i) => `<button type="button" class="dots__btn" data-dot="${i}" aria-label="Karte ${i + 1} von ${count} anzeigen"${i === 0 ? ' aria-current="true"' : ''}><span></span></button>`).join('')
  }</div>`;
}

// „Sauberkeit, die man spürt.“ → zweiter Teil kursiv hervorgehoben
function claim(text) {
  const i = text.indexOf(', ');
  return i < 0 ? esc(text) : `${esc(text.slice(0, i + 1))}<br> <em>${esc(text.slice(i + 2))}</em>`;
}

function hero(site) {
  const c = site.contact;
  const img = site.site.heroImage;
  return `<section class="hero" id="top" aria-labelledby="hero-title">
  <div class="container hero__grid">
    <div class="hero__content">
      ${eyebrow(`Reinigungsservice · ${c.serviceArea}`, 'eyebrow--line')}
      <h1 id="hero-title" class="hero__title">${claim(site.site.claim)}</h1>
      <p class="hero__lead">${esc(site.site.heroText)}</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="#anfrage">Wunschtermin anfragen ${icon('arrowRight')}</a>
        <a class="btn btn--ghost btn--lg" href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
      </div>
      <ul class="hero__facts">
        <li><strong>Wien</strong><span>Ihr Service vor Ort</span></li>
        <li><strong>Individuell</strong><span>Angebot nach Aufwand</span></li>
        <li><strong>Kostenlos</strong><span>Anfrage unverbindlich</span></li>
      </ul>
    </div>
    <div class="hero__visual">
      <div class="hero__photo" data-parallax="0.05">${img ? picture(img, { eager: true }) : ''}</div>
      <a class="hero__card" href="#anfrage">
        <span class="hero__card-icon">${icon('calendar')}</span>
        <span><span class="hero__card-label">Ihr Termin</span>Leistung, Rhythmus und Wunschtermin in einer Minute anfragen</span>
        ${icon('arrowRight')}
      </a>
      <span class="hero__star" aria-hidden="true">${icon('star4')}</span>
    </div>
  </div>
</section>`;
}

function trust(site) {
  const items = site.trust.map((t) => `<li class="trust__item">
      <span class="trust__icon">${icon(t.icon)}</span>
      <div><p class="trust__title">${esc(t.title)}</p><p>${esc(t.text)}</p></div>
    </li>`).join('');
  return `<section class="trust" aria-label="Was Sie erwarten können">
  <div class="container">
    <div class="carousel carousel--trust" data-carousel>
      <ul class="carousel__track" data-track aria-label="Vorteile im Überblick, horizontal wischbar">${items}</ul>
      ${carouselDots(site.trust.length, 'Vorteile durchblättern')}
    </div>
  </div>
</section>`;
}

function services(site) {
  const cards = site.services.map((s, i) => `<li class="service">
      ${s.image ? picture(s.image, { cls: 'service__media' }) : ''}
      <div class="service__body">
        <div class="service__top">
          <span class="service__icon">${icon(s.icon)}</span>
          <span class="service__num" aria-hidden="true">${pad2(i + 1)}</span>
        </div>
        <h3 class="service__title">${esc(s.title)}</h3>
        <p class="service__text">${esc(s.text)}</p>
        <a class="service__link" href="#anfrage" data-service-link="${esc(s.id)}">Termin anfragen ${icon('arrowRight')}<span class="visually-hidden">: ${esc(s.title)}</span></a>
      </div>
    </li>`).join('');

  return `<section class="section services" id="leistungen" aria-labelledby="leistungen-title">
  <div class="container">
    <div class="section-head section-head--split" data-reveal>
      <div>${eyebrow('Leistungen', 'eyebrow--line')}<h2 id="leistungen-title">Was wir für Sie <em>reinigen</em></h2></div>
      <p class="section-head__intro">Private, gewerbliche und bauliche Reinigung in ${esc(site.contact.serviceArea)} – alles aus einer Hand und individuell auf Ihr Objekt abgestimmt.</p>
    </div>
    <div class="carousel carousel--services" data-carousel data-reveal>
      <ul class="carousel__track" data-track aria-label="Leistungen, horizontal wischbar">${cards}</ul>
      ${carouselDots(site.services.length, 'Leistungen durchblättern')}
      <p class="swipe-hint">${icon('swipe')}Wischen, um weitere Leistungen zu entdecken</p>
    </div>
  </div>
</section>`;
}

function brand(site) {
  return `<section class="brandband" aria-labelledby="brand-title">
  <div class="brandband__deco" aria-hidden="true" data-parallax="0.1">${icon('star4')}</div>
  <div class="container brandband__inner" data-reveal>
    ${eyebrow(site.site.name, 'eyebrow--light')}
    <h2 id="brand-title">Mehr als nur <em>sauber.</em></h2>
    <p>Wir schaffen gepflegte Räume, in denen man gerne ankommt – zuhause, im Büro und nach der Baustelle. Mit Sorgfalt, Diskretion und Respekt vor Ihren Räumen.</p>
    <p class="brandband__claim">${esc(site.site.claimAlt)}</p>
  </div>
</section>`;
}

function rhythm(site) {
  const r = site.rhythm;
  const labels = Object.fromEntries(site.form.frequencies.map((f) => [f.value, f.label]));
  const items = r.items.map((it, i) => `<li>
      <a class="rhythm__item" href="#anfrage" data-frequency-link="${esc(it.value)}">
        <span class="rhythm__icon">${icon(i === 0 ? 'sparkle' : 'repeat')}</span>
        <span class="rhythm__title">${esc(labels[it.value] || it.value)}</span>
        <span class="rhythm__text">${esc(it.text)}</span>
        <span class="rhythm__cta">Auswählen ${icon('arrowRight')}<span class="visually-hidden"> und zur Anfrage</span></span>
      </a>
    </li>`).join('');
  const [first, second] = r.title.split(' – ');
  const title = second ? `${esc(first)}&nbsp;–<br> <em>${esc(second)}</em>` : esc(r.title);
  return `<section class="section rhythm" id="rhythmus" aria-labelledby="rhythmus-title">
  <div class="container rhythm__grid">
    <div class="section-head rhythm__head" data-reveal>
      ${eyebrow('Ihr Rhythmus', 'eyebrow--line')}
      <h2 id="rhythmus-title">${title}</h2>
      <p>${esc(r.text)}</p>
    </div>
    <ul class="rhythm__list" data-reveal>${items}</ul>
  </div>
</section>`;
}

function steps(site) {
  const cards = site.steps.map((s, i) => `<li class="step">
      <span class="step__num" aria-hidden="true">${pad2(i + 1)}</span>
      <h3 class="step__title"><span class="visually-hidden">Schritt ${i + 1}: </span>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
    </li>`).join('');
  const p = site.pricing;
  return `<section class="section steps" id="ablauf" aria-labelledby="ablauf-title">
  <div class="container">
    <div class="section-head" data-reveal>${eyebrow('In drei Schritten', 'eyebrow--line')}<h2 id="ablauf-title">So <em>einfach</em> geht’s</h2></div>
    <div class="carousel carousel--steps" data-carousel data-reveal>
      <ol class="carousel__track" data-track aria-label="Ablauf in drei Schritten, horizontal wischbar">${cards}</ol>
      ${carouselDots(site.steps.length, 'Schritte durchblättern')}
    </div>
    <div class="price" data-reveal>
      <div class="price__text">
        ${eyebrow('Transparent', 'eyebrow--light')}
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.text)}</p>
        <ul class="price__factors" aria-label="Der Preis hängt ab von">${p.factors.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      </div>
      <a class="btn btn--gold btn--lg" href="#anfrage">Angebot anfragen ${icon('arrowRight')}</a>
    </div>
  </div>
</section>`;
}

function beforeAfter(site) {
  const item = site.beforeAfter.items[0];
  const before = item ? `<img src="${esc(item.before.src)}" width="${item.before.width}" height="${item.before.height}" alt="${esc(item.before.alt)}" loading="lazy" decoding="async">` : beforeIllustration();
  const after = item ? `<img src="${esc(item.after.src)}" width="${item.after.width}" height="${item.after.height}" alt="${esc(item.after.alt)}" loading="lazy" decoding="async">` : afterIllustration();
  const note = item
    ? esc(item.caption || '')
    : 'Illustration zur Veranschaulichung – kein Kundenprojekt. Echte Vorher-Nachher-Aufnahmen unserer Arbeit folgen nach den ersten Aufträgen.';
  return `<section class="section ba-section" aria-labelledby="ba-title">
  <div class="container ba-grid">
    <div class="section-head ba-head" data-reveal>
      ${eyebrow('Der Unterschied', 'eyebrow--line')}
      <h2 id="ba-title">Vorher. Nachher. <em>Dreck weg.</em></h2>
      <p>Der direkte Vergleich zeigt, was eine gründliche Reinigung bewirken kann. Ziehen Sie den Regler, um den Unterschied zu sehen.</p>
    </div>
    <figure class="ba" data-ba data-reveal>
      <div class="ba__stage">
        <div class="ba__layer ba__layer--after">${after}</div>
        <div class="ba__layer ba__layer--before" data-ba-before>${before}</div>
        <span class="ba__label ba__label--before">Vorher</span>
        <span class="ba__label ba__label--after">Nachher</span>
        <span class="ba__handle" aria-hidden="true" data-ba-handle><span>${icon('swipe')}</span></span>
        <input class="ba__range" type="range" min="0" max="100" value="50" step="1" aria-label="Vorher-Nachher-Vergleich: Trennlinie verschieben" data-ba-range>
      </div>
      <figcaption class="ba__note">${icon('info')}<span>${note}</span></figcaption>
    </figure>
  </div>
</section>`;
}

function benefits(site) {
  const items = site.benefits.map((b, i) => `<li class="benefit" data-reveal>
      <div class="benefit__top"><span class="benefit__icon">${icon(b.icon)}</span><span class="benefit__num" aria-hidden="true">${pad2(i + 1)}</span></div>
      <h3>${esc(b.title)}</h3>
      <p>${esc(b.text)}</p>
    </li>`).join('');
  return `<section class="section benefits" id="warum" aria-labelledby="warum-title">
  <div class="container benefits__grid">
    <div class="section-head" data-reveal>
      ${eyebrow('Ihr Partner in Wien', 'eyebrow--line')}
      <h2 id="warum-title">Warum <em>Dreck Weg?</em></h2>
      <p>Wir sind ein neuer Reinigungsservice in Wien – mit klarer Kommunikation, ehrlichen Angeboten und dem Anspruch, Räume spürbar sauber zu übergeben.</p>
      <a class="btn btn--outline" href="#anfrage">Jetzt kennenlernen ${icon('arrowRight')}</a>
    </div>
    <ul class="benefits__list">${items}</ul>
  </div>
</section>`;
}

function reviews(site) {
  const options = site.services.map((s) => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join('');
  const stars = [5, 4, 3, 2, 1].map((n) => `<input type="radio" id="rv-r${n}" name="rating" value="${n}"><label for="rv-r${n}" title="${n} von 5 Sternen">${icon('star')}<span class="visually-hidden">${n} von 5 Sternen</span></label>`).join('');
  return `<section class="section reviews" id="bewertungen" aria-labelledby="bewertungen-title">
  <div class="container">
    <div class="reviews__panel" data-reveal>
      <div class="reviews__head">
        ${eyebrow('Ihre Meinung', 'eyebrow--line')}
        <h2 id="bewertungen-title">Bewertungen</h2>
      </div>
      <div class="reviews__content" data-reviews aria-live="polite">
        <div class="reviews__empty" data-reviews-empty>
          <span class="reviews__icon">${icon('star4')}</span>
          <div>
            <p class="reviews__empty-title">Seien Sie eine der ersten Personen, die Dreck Weg bewertet.</p>
            <p>Wir sind neu in Wien und haben noch keine veröffentlichten Bewertungen. Sie hatten bereits eine Reinigung mit uns? Teilen Sie Ihre Erfahrung.</p>
          </div>
        </div>
        <ul class="reviews__list" data-reviews-list hidden></ul>
      </div>
      <button class="btn btn--outline" type="button" data-review-open>Bewertung abgeben ${icon('arrowRight')}</button>
    </div>
  </div>

  <dialog class="dialog" id="review-dialog" aria-labelledby="review-dialog-title" data-review-dialog>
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
        <div class="select"><select id="rv-service" name="service"><option value="">Bitte auswählen</option>${options}</select>${icon('chevronDown')}</div>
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
  </dialog>
</section>`;
}

// Auswahlfeld als Kachel bzw. Chip (echtes Radio-Element, nur gestaltet)
function choice({ name, id, value, label, checked = false, iconName = '', cls = 'chip', describedby = '' }) {
  return `<label class="${cls}" for="${id}">
      <input type="radio" id="${id}" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}${describedby ? ` aria-describedby="${describedby}"` : ''}>
      <span class="${cls}__box">${iconName ? icon(iconName) : ''}<span class="${cls}__label">${esc(label)}</span></span>
    </label>`;
}

function inquiry(site) {
  const c = site.contact;
  const a = c.address;
  const serviceTiles = site.services.map((s) => choice({ name: 'service', id: `f-service-${s.id}`, value: s.id, label: s.title, iconName: s.icon, cls: 'tile', describedby: 'f-service-err' })).join('');
  const freqChips = site.form.frequencies.map((f, i) => choice({ name: 'frequency', id: `f-freq-${f.value}`, value: f.value, label: f.label, checked: i === 0 })).join('');
  const timeChips = site.form.timeWindows.map((t, i) => choice({ name: 'timeWindow', id: `f-time-${t.value}`, value: t.value, label: t.label, checked: i === 0 })).join('');
  return `<section class="section inquiry" id="anfrage" aria-labelledby="anfrage-title">
  <div class="container inquiry__grid">
    <div class="inquiry__intro" data-reveal>
      ${eyebrow('Termin anfragen', 'eyebrow--line')}
      <h2 id="anfrage-title">Ihr <em>Wunschtermin</em> in einer Minute.</h2>
      <p class="inquiry__lead">Wählen Sie Leistung, Rhythmus und Wunschtermin. Wir prüfen den Aufwand und melden uns persönlich mit einem individuellen Angebot.</p>
      <p class="notice">${icon('info')}<span>${esc(site.form.nonBindingNote)}</span></p>
    </div>

    <form class="form inquiry__form" novalidate data-inquiry-form data-reveal aria-labelledby="anfrage-title">
      <div class="form__error-summary" data-error-summary tabindex="-1" hidden></div>

      <fieldset class="step-field">
        <legend><span class="step-field__num" aria-hidden="true">1</span>Welche Leistung wünschen Sie? *</legend>
        <div class="tiles">${serviceTiles}</div>
        <p class="field__error" id="f-service-err" data-error-for="service" hidden></p>
      </fieldset>

      <fieldset class="step-field">
        <legend><span class="step-field__num" aria-hidden="true">2</span>Wie oft?</legend>
        <div class="chips">${freqChips}</div>
        <p class="field__error" data-error-for="frequency" hidden></p>
      </fieldset>

      <fieldset class="step-field">
        <legend><span class="step-field__num" aria-hidden="true">3</span>Wann passt es Ihnen?</legend>
        <div class="datechips" data-datechips hidden>
          <p class="step-field__sub" id="f-datechips-label">Nächste Tage</p>
          <div class="datechips__track" role="group" aria-labelledby="f-datechips-label" data-datechips-track></div>
        </div>
        <div class="field field--date">
          <label for="f-date" data-date-label>Wunschdatum</label>
          <input id="f-date" name="date" type="date" aria-describedby="f-date-err" data-min-today>
          <p class="field__error" id="f-date-err" data-error-for="date" hidden></p>
        </div>
        <p class="step-field__sub" id="f-time-label">Uhrzeit</p>
        <div class="chips" role="group" aria-labelledby="f-time-label">${timeChips}</div>
        <p class="field__error" data-error-for="timeWindow" hidden></p>
      </fieldset>

      <fieldset class="step-field">
        <legend><span class="step-field__num" aria-hidden="true">4</span>Ihre Kontaktdaten</legend>
        <div class="form__grid">
          <div class="field field--name">
            <label for="f-name">Name *</label>
            <input id="f-name" name="name" type="text" autocomplete="name" maxlength="100" required aria-describedby="f-name-err">
            <p class="field__error" id="f-name-err" data-error-for="name" hidden></p>
          </div>
          <div class="field field--phone">
            <label for="f-phone">Telefon *</label>
            <input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="25" required placeholder="+43 660 123 45 67" aria-describedby="f-phone-err">
            <p class="field__error" id="f-phone-err" data-error-for="phone" hidden></p>
          </div>
          <div class="field field--email">
            <label for="f-email">E-Mail *</label>
            <input id="f-email" name="email" type="email" autocomplete="email" maxlength="200" required aria-describedby="f-email-err">
            <p class="field__error" id="f-email-err" data-error-for="email" hidden></p>
          </div>
          <div class="field field--area">
            <label for="f-area">Fläche bzw. Umfang (ca.)</label>
            <input id="f-area" name="area" type="text" maxlength="60" placeholder="z. B. 80 m²" aria-describedby="f-area-err">
            <p class="field__error" id="f-area-err" data-error-for="area" hidden></p>
          </div>
          <div class="field field--message">
            <label for="f-message">Nachricht (optional)</label>
            <textarea id="f-message" name="message" rows="3" maxlength="2000" placeholder="z. B. Zustand, Stockwerk, Lift, Haustiere, besondere Wünsche" aria-describedby="f-message-err"></textarea>
            <p class="field__error" id="f-message-err" data-error-for="message" hidden></p>
          </div>
        </div>
      </fieldset>

      <div class="field field--check field--privacy">
        <input id="f-privacy" name="privacy" type="checkbox" required aria-describedby="f-privacy-err">
        <label for="f-privacy">Ich habe die <a href="/datenschutz.html">Datenschutzhinweise</a> gelesen und bin einverstanden, dass meine Angaben zur Bearbeitung der Anfrage gespeichert werden. *</label>
        <p class="field__error" id="f-privacy-err" data-error-for="privacy" hidden></p>
      </div>
      <div class="hp" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>

      <p class="summary" data-summary hidden><span class="summary__label">Ihre Anfrage</span><span data-summary-text></span></p>
      <p class="form__status" data-form-status role="status"></p>
      <button class="btn btn--primary btn--lg btn--block" type="submit" data-submit><span data-submit-label>Termin unverbindlich anfragen</span> ${icon('arrowRight')}</button>
      <p class="form__privacy">${icon('lock')}<span>Vertraulich: Ihre Angaben verwenden wir ausschließlich für Ihre Anfrage. Pflichtfelder sind mit * markiert.</span></p>
      <div class="form__success" data-form-success tabindex="-1" hidden>
        <span class="form__success-icon">${icon('check')}</span>
        <h3>Vielen Dank – Ihre Anfrage ist da.</h3>
        <p>${esc(site.form.successText)}</p>
        <p class="form__success-alt">Eilig? Rufen Sie uns an: <a href="${telHref(c.phone)}">${esc(c.phone)}</a></p>
        <button class="btn btn--outline" type="button" data-form-reset>Weitere Anfrage stellen</button>
      </div>
    </form>

    <div class="contact-card" id="kontakt" data-reveal>
      <h3>Lieber persönlich?</h3>
      <p class="contact-card__lead">Wir sind ${esc(c.hours)}${c.days ? `, ${esc(c.days)}` : ''} für Sie erreichbar.</p>
      <ul class="contact-list">
        <li><a href="${telHref(c.phone)}">${icon('phone')}<span><span class="contact-list__label">Anrufen</span>${esc(c.phone)}</span></a></li>
        <li><a href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener">${icon('whatsapp')}<span><span class="contact-list__label">WhatsApp</span>Nachricht schreiben</span></a></li>
        <li><a href="${mailHref(c.email)}">${icon('mail')}<span><span class="contact-list__label">E-Mail</span>${esc(c.email)}</span></a></li>
        <li><span class="contact-list__static">${icon('pin')}<span><span class="contact-list__label">Adresse</span>${esc(a.street)}, ${esc(a.zip)} ${esc(a.city)}</span></span></li>
      </ul>
    </div>
  </div>
</section>`;
}

// Mobile Aktionsleiste unten: immer ein Klick bis zur Terminanfrage
function ctaBar(site) {
  const c = site.contact;
  return `<div class="cta-bar" data-cta-bar>
  <a class="btn btn--primary cta-bar__main" href="#anfrage">${icon('calendar')} Termin anfragen</a>
  <a class="cta-bar__icon" href="${telHref(c.phone)}" aria-label="Anrufen: ${esc(c.phone)}">${icon('phone')}</a>
  <a class="cta-bar__icon" href="${waHref(c.whatsapp, c.whatsappMessage)}" target="_blank" rel="noopener" aria-label="Über WhatsApp kontaktieren (öffnet WhatsApp)">${icon('whatsapp')}</a>
</div>`;
}

export function renderHome(site) {
  return `${head(site, { title: site.site.title, description: site.site.description, path: '/', ld: true, preload: site.site.heroImage?.src })}
<body class="page-home">
${header(site)}
<main id="main" tabindex="-1">
${hero(site)}
${trust(site)}
${services(site)}
${brand(site)}
${rhythm(site)}
${steps(site)}
${beforeAfter(site)}
${benefits(site)}
${reviews(site)}
${inquiry(site)}
</main>
${footer(site)}
${ctaBar(site)}
</body>
</html>
`;
}
