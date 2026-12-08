// Serverseitige Validierung und Bereinigung aller Formulareingaben.
// Rückgabe: { ok: true, value } oder { ok: false, errors: { feld: 'Meldung' } }

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function clean(v, { multiline = false } = {}) {
  if (typeof v !== 'string') return '';
  let s = v.replace(CONTROL, '').normalize('NFC');
  if (!multiline) s = s.replace(/[\r\n\t]+/g, ' ');
  return s.trim();
}

const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[a-z]{2,}$/i;
const PHONE = /^[+0-9 ()/.-]+$/;

export function validateInquiry(body, site) {
  const errors = {};
  const serviceIds = site.services.map((s) => s.id);
  const timeValues = site.form.timeWindows.map((t) => t.value);
  const freqValues = (site.form.frequencies || []).map((f) => f.value);

  const v = {
    service: clean(body.service),
    date: clean(body.date),
    timeWindow: clean(body.timeWindow),
    frequency: clean(body.frequency),
    area: clean(body.area),
    name: clean(body.name),
    phone: clean(body.phone),
    email: clean(body.email).toLowerCase(),
    message: clean(body.message, { multiline: true }),
  };

  if (!serviceIds.includes(v.service)) errors.service = 'Bitte wählen Sie eine Leistung aus.';

  if (v.date) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.date);
    const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    const max = new Date(today); max.setUTCFullYear(max.getUTCFullYear() + 2);
    if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v.date) errors.date = 'Bitte geben Sie ein gültiges Datum ein.';
    else if (d < new Date(today.getTime() - 86400000)) errors.date = 'Das Datum liegt in der Vergangenheit.';
    else if (d > max) errors.date = 'Bitte wählen Sie ein Datum innerhalb der nächsten zwei Jahre.';
  } else v.date = null;

  if (v.timeWindow && !timeValues.includes(v.timeWindow)) errors.timeWindow = 'Bitte wählen Sie eine gültige Uhrzeit.';
  if (!v.timeWindow) v.timeWindow = null;

  if (v.frequency && !freqValues.includes(v.frequency)) errors.frequency = 'Bitte wählen Sie einen gültigen Rhythmus.';
  if (!v.frequency) v.frequency = null;

  if (v.area.length > 60) errors.area = 'Bitte kürzer angeben (max. 60 Zeichen).';
  if (!v.area) v.area = null;

  if (v.name.length < 2) errors.name = 'Bitte geben Sie Ihren Namen ein.';
  else if (v.name.length > 100) errors.name = 'Der Name ist zu lang (max. 100 Zeichen).';

  const digits = v.phone.replace(/\D/g, '');
  if (!v.phone) errors.phone = 'Bitte geben Sie Ihre Telefonnummer ein.';
  else if (!PHONE.test(v.phone) || digits.length < 6 || digits.length > 18) errors.phone = 'Bitte geben Sie eine gültige Telefonnummer ein, z. B. +43 660 123 45 67.';

  if (!v.email) errors.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
  else if (v.email.length > 200 || !EMAIL.test(v.email)) errors.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@beispiel.at.';

  if (v.message.length > 2000) errors.message = 'Die Nachricht ist zu lang (max. 2000 Zeichen).';
  if (!v.message) v.message = null;

  if (body.privacy !== true) errors.privacy = 'Bitte bestätigen Sie die Datenschutzhinweise.';

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: v };
}

export function validateReview(body, site) {
  const errors = {};
  const serviceIds = site.services.map((s) => s.id);
  const v = {
    name: clean(body.name),
    service: clean(body.service) || null,
    rating: Number(body.rating),
    text: clean(body.text, { multiline: true }),
  };
  if (v.name.length < 2) errors.name = 'Bitte geben Sie einen Namen oder Ihre Initialen ein.';
  else if (v.name.length > 60) errors.name = 'Der Name ist zu lang (max. 60 Zeichen).';
  if (v.service && !serviceIds.includes(v.service)) errors.service = 'Bitte wählen Sie eine gültige Leistung.';
  if (!Number.isInteger(v.rating) || v.rating < 1 || v.rating > 5) errors.rating = 'Bitte wählen Sie eine Bewertung von 1 bis 5 Sternen.';
  if (v.text.length < 20) errors.text = 'Bitte schreiben Sie mindestens 20 Zeichen.';
  else if (v.text.length > 1000) errors.text = 'Der Text ist zu lang (max. 1000 Zeichen).';
  if (body.consent !== true) errors.consent = 'Bitte stimmen Sie der Veröffentlichung nach Prüfung zu.';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: v };
}

// Spam-Schutz: verstecktes Feld muss leer sein, Formular darf nicht schneller als 3 s ausgefüllt sein.
export function looksLikeBot(body) {
  if (typeof body.website === 'string' && body.website.trim() !== '') return true;
  const started = Number(body.startedAt);
  if (!Number.isFinite(started)) return true;
  const elapsed = Date.now() - started;
  return elapsed < 3000 || elapsed > 1000 * 60 * 60 * 24;
}
