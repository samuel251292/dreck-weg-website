// E-Mail-Benachrichtigung an den Betreiber bei neuen Anfragen und Bewertungen.
// Versand über die HTTP-Schnittstelle von Resend (https://resend.com) – ohne zusätzliche Pakete.
// Ohne RESEND_API_KEY ist die Benachrichtigung einfach aus; die Website funktioniert unverändert.
// Fehler beim Versand werden nur protokolliert (ohne Formulardaten) und brechen nie eine Anfrage ab.

const RESEND_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 4000;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oneLine = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();

function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}

// Baut Betreff, Text- und HTML-Fassung einer E-Mail aus einer Liste von [Bezeichnung, Wert].
function compose({ subject, intro, rows, footer }) {
  const filled = rows.filter(([, v]) => v);
  const text = [intro, '', ...filled.map(([k, v]) => `${k}: ${v}`), '', footer].join('\n');
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#062747;line-height:1.5">
<p>${esc(intro)}</p>
<table cellpadding="6" style="border-collapse:collapse">${filled.map(([k, v]) => `<tr><td style="color:#64748B;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
<p style="color:#64748B">${esc(footer)}</p></div>`;
  return { subject: oneLine(subject), text, html };
}

export function inquiryEmail(site, inq, adminUrl) {
  const label = (list, value) => (list || []).find((x) => x.value === value)?.label || value || '';
  const service = site.services.find((s) => s.id === inq.service)?.title || inq.service;
  return compose({
    subject: `Neue Anfrage: ${service} – ${inq.name}`,
    intro: `Über die Website ist eine neue Anfrage für ${site.site.name} eingegangen.`,
    rows: [
      ['Leistung', service],
      ['Name', inq.name],
      ['Telefon', inq.phone],
      ['E-Mail', inq.email],
      ['Wunschtermin', formatDate(inq.date)],
      ['Uhrzeit', inq.timeWindow ? label(site.form.timeWindows, inq.timeWindow) : ''],
      ['Rhythmus', inq.frequency ? label(site.form.frequencies, inq.frequency) : ''],
      ['Fläche/Umfang', inq.area],
      ['Nachricht', inq.message],
    ],
    footer: `Auf diese E-Mail antworten schreibt direkt an die Kundin bzw. den Kunden. Alle Anfragen: ${adminUrl}`,
  });
}

export function reviewEmail(site, rev, adminUrl) {
  const service = site.services.find((s) => s.id === rev.service)?.title || '';
  return compose({
    subject: `Neue Bewertung wartet auf Prüfung (${rev.rating} von 5 Sternen)`,
    intro: 'Eine neue Bewertung wurde abgegeben. Sie erscheint erst auf der Website, wenn Sie sie im Betreiberbereich freigeben.',
    rows: [
      ['Name', rev.name],
      ['Sterne', `${rev.rating} von 5`],
      ['Leistung', service],
      ['Text', rev.text],
    ],
    footer: `Freigeben oder ablehnen: ${adminUrl}`,
  });
}

// Liefert eine Funktion notify(type, data, { adminUrl }) oder null, wenn nicht eingerichtet.
export function createNotifier({ site, apiKey = '', to = '', from = '', fetchImpl = globalThis.fetch } = {}) {
  const recipient = (to || site.contact?.email || '').trim();
  if (!apiKey || !recipient) return null;
  const sender = from || `${site.site.name} Website <onboarding@resend.dev>`;

  return async function notify(type, data, { adminUrl }) {
    const mail = type === 'inquiry' ? inquiryEmail(site, data, adminUrl) : reviewEmail(site, data, adminUrl);
    const body = { from: sender, to: recipient.split(',').map((s) => s.trim()).filter(Boolean), ...mail };
    if (type === 'inquiry' && data.email) body.reply_to = data.email;
    try {
      const res = await fetchImpl(RESEND_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) console.error(`E-Mail-Benachrichtigung fehlgeschlagen (Status ${res.status}).`);
      return res.ok;
    } catch (err) {
      console.error('E-Mail-Benachrichtigung fehlgeschlagen:', err.name);
      return false;
    }
  };
}
