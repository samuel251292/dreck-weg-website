// Anfrageformular – Kurzform (Startseite, Kontakt) und Vollform (Angebotsanfrage).
// Beide senden an die bestehende Schnittstelle POST /api/inquiries.
import { esc, telHref } from '../util.mjs';
import { icon } from '../icons.mjs';

function field({ id, name, label, type = 'text', required = false, iconName = '', attrs = '', help = '', cls = '' }) {
  return `<div class="field ${cls}">
    <label for="${id}">${esc(label)}${required ? ' *' : ''}</label>
    <div class="control${iconName ? ' control--icon' : ''}">
      ${iconName ? icon(iconName, 'control__icon') : ''}
      <input id="${id}" name="${name}" type="${type}"${required ? ' required' : ''} ${attrs} aria-describedby="${help ? `${id}-help ` : ''}${id}-err">
    </div>
    ${help ? `<p class="field__help" id="${id}-help">${esc(help)}</p>` : ''}
    <p class="field__error" id="${id}-err" data-error-for="${name}" hidden></p>
  </div>`;
}

function select({ id, name, label, options, required = false, iconName = '', placeholder = 'Bitte auswählen', cls = '' }) {
  const opts = options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
  return `<div class="field ${cls}">
    <label for="${id}">${esc(label)}${required ? ' *' : ''}</label>
    <div class="control control--select${iconName ? ' control--icon' : ''}">
      ${iconName ? icon(iconName, 'control__icon') : ''}
      <select id="${id}" name="${name}"${required ? ' required' : ''} aria-describedby="${id}-err">${placeholder !== null ? `<option value="">${esc(placeholder)}</option>` : ''}${opts}</select>
      ${icon('chevronDown', 'control__chev')}
    </div>
    <p class="field__error" id="${id}-err" data-error-for="${name}" hidden></p>
  </div>`;
}

export function inquiryForm(site, { variant = 'full', titleId = '' } = {}) {
  const full = variant === 'full';
  const services = site.services.map((s) => ({ value: s.id, label: s.title }));
  const c = site.contact;

  const fields = [
    field({ id: 'f-name', name: 'name', label: 'Name und Nachname', required: true, iconName: 'users', attrs: 'autocomplete="name" maxlength="100" placeholder="z. B. Max Mustermann"' }),
    field({ id: 'f-email', name: 'email', label: 'E-Mail-Adresse', type: 'email', required: true, iconName: 'mail', attrs: 'autocomplete="email" maxlength="200" placeholder="z. B. max@beispiel.at"' }),
    field({ id: 'f-phone', name: 'phone', label: 'Telefonnummer', type: 'tel', required: true, iconName: 'phone', attrs: 'autocomplete="tel" inputmode="tel" maxlength="25" placeholder="z. B. +43 660 123 45 67"', cls: full ? '' : 'field--wide' }),
    select({ id: 'f-service', name: 'service', label: 'Gewünschte Leistung', options: services, required: true, iconName: 'sparkle', cls: full ? '' : 'field--wide' }),
  ];
  if (full) {
    fields.push(
      select({ id: 'f-frequency', name: 'frequency', label: 'Rhythmus', options: site.form.frequencies, iconName: 'repeat', placeholder: null }),
      field({ id: 'f-area', name: 'area', label: 'Fläche bzw. Umfang (ca.)', iconName: 'layers', attrs: 'maxlength="60" placeholder="z. B. 120 m²"' }),
      field({ id: 'f-date', name: 'date', label: 'Wunschtermin', type: 'date', iconName: 'calendar', attrs: 'data-min-today' }),
      select({ id: 'f-time', name: 'timeWindow', label: 'Uhrzeit', options: site.form.timeWindows, iconName: 'clock', placeholder: null }),
    );
  }
  const maxMsg = 2000;
  fields.push(`<div class="field field--wide">
    <label for="f-message">Ihre Nachricht (optional)</label>
    <div class="control control--icon control--area">
      ${icon('message', 'control__icon')}
      <textarea id="f-message" name="message" rows="${full ? 4 : 3}" maxlength="${maxMsg}" placeholder="Beschreiben Sie kurz Ihr Anliegen, z. B. Zustand, Stockwerk, Lift oder besondere Wünsche" aria-describedby="f-message-count f-message-err" data-count></textarea>
    </div>
    <p class="field__count" id="f-message-count" aria-live="polite"><span data-count-value>0</span> / ${maxMsg}</p>
    <p class="field__error" id="f-message-err" data-error-for="message" hidden></p>
  </div>`);

  return `<form class="form iform iform--${variant}" novalidate data-inquiry-form${titleId ? ` aria-labelledby="${titleId}"` : ''}>
    <div class="form__error-summary" data-error-summary tabindex="-1" hidden></div>
    <div class="form__grid">${fields.join('')}</div>
    <div class="field field--check">
      <input id="f-privacy" name="privacy" type="checkbox" required aria-describedby="f-privacy-err">
      <label for="f-privacy">Ich habe die <a href="/datenschutz.html">Datenschutzhinweise</a> gelesen und bin einverstanden, dass meine Angaben zur Bearbeitung der Anfrage gespeichert werden. *</label>
      <p class="field__error" id="f-privacy-err" data-error-for="privacy" hidden></p>
    </div>
    <div class="hp" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
    <p class="form__status" data-form-status role="status"></p>
    <button class="btn btn--primary btn--lg btn--block" type="submit" data-submit>${icon('send')}<span data-submit-label>Anfrage unverbindlich senden</span></button>
    <p class="form__privacy">${icon('lock')}<span>Ihre Daten werden vertraulich behandelt und ausschließlich zur Bearbeitung Ihrer Anfrage verwendet. Pflichtfelder sind mit * markiert.</span></p>
    <div class="form__success" data-form-success tabindex="-1" hidden>
      <span class="form__success-icon">${icon('check')}</span>
      <h3>Vielen Dank – Ihre Anfrage ist da.</h3>
      <p>${esc(site.form.successText)}</p>
      <p class="form__success-alt">Eilig? Rufen Sie uns an: <a href="${telHref(c.phone)}">${esc(c.phone)}</a></p>
      <button class="btn btn--outline" type="button" data-form-reset>Weitere Anfrage stellen</button>
    </div>
  </form>`;
}
