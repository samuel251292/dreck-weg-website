// Impressum, Datenschutz und 404 – als deutlich gekennzeichnete Platzhalter.
// Rechtstexte werden NICHT erfunden; sie müssen vor Veröffentlichung durch geprüfte Inhalte ersetzt werden.
import { esc } from '../util.mjs';
import { icon } from '../icons.mjs';
import { page as shell } from '../components/shell.mjs';

function page(site, { title, path, body, warn = true }) {
  return shell(site, {
    title: `${title} – ${site.site.name}`,
    description: `${title} von ${site.site.name}, ${site.site.tagline}.`,
    path,
    noindex: !site.site.published,
    bodyClass: 'page-legal',
    ld: false,
    content: `<section class="legal-hero on-dark"><div class="container"><h1>${esc(title)}</h1></div></section>
<div class="container legal">
  ${warn ? `<p class="notice notice--warn">${icon('alert')}<span><strong>Platzhalter:</strong> Dieser Text ist noch nicht rechtlich geprüft und muss vor der Veröffentlichung der Website durch vollständige, geprüfte Angaben ersetzt werden.</span></p>` : ''}
  ${body}
  <p><a class="btn btn--outline" href="/">${icon('arrowLeft')} Zurück zur Startseite</a></p>
</div>`,
  });
}

export function renderImpressum(site) {
  const c = site.contact;
  return page(site, {
    title: 'Impressum',
    path: '/impressum.html',
    body: `<h2>Angaben zum Unternehmen</h2>
    <p>${esc(site.site.name)} – ${esc(site.site.tagline)}<br>
    ${site.site.owner ? `Inhaber: ${esc(site.site.owner)}<br>` : ''}
    ${esc(c.address.street)}, ${esc(c.address.zip)} ${esc(c.address.city)} <em>(vorläufige Adresse)</em><br>
    Telefon: ${esc(c.phone)}<br>E-Mail: ${esc(c.email)}</p>
    <h2>Noch zu ergänzen</h2>
    <p>Folgende Angaben sind vor der Veröffentlichung vom Unternehmen bereitzustellen und rechtlich prüfen zu lassen (u. a. nach § 5 E-Commerce-Gesetz, § 14 UGB und § 25 Mediengesetz):</p>
    <ul>
      <li>genauer Firmenwortlaut und Rechtsform (z. B. Einzelunternehmen)</li>
      <li>Unternehmensgegenstand</li>
      <li>Firmenbuchnummer und Firmenbuchgericht (falls eingetragen)</li>
      <li>UID-Nummer (falls vorhanden)</li>
      <li>Mitgliedschaft bei der Wirtschaftskammer, anwendbare gewerberechtliche Vorschriften, Aufsichtsbehörde</li>
      <li>Angaben zur Offenlegung nach dem Mediengesetz</li>
    </ul>`,
  });
}

export function renderDatenschutz(site) {
  return page(site, {
    title: 'Datenschutzerklärung',
    path: '/datenschutz.html',
    body: `<h2>Technischer Stand dieser Website (Information für die Erstellung der Erklärung)</h2>
    <p>Die folgenden Punkte beschreiben, wie die Website derzeit technisch arbeitet. Sie ersetzen keine rechtlich geprüfte Datenschutzerklärung.</p>
    <ul>
      <li><strong>Anfrageformular:</strong> Leistung, Rhythmus, Wunschtermin, Uhrzeit, Fläche, Name, Telefonnummer, E-Mail-Adresse und Nachricht werden an den Server übertragen und in einer Datenbank auf dem Server gespeichert. Zugriff hat nur der passwortgeschützte Betreiberbereich.</li>
      <li><strong>Bewertungsformular:</strong> Name bzw. Initialen, gewählte Leistung, Sternebewertung und Text werden gespeichert und erst nach manueller Freigabe veröffentlicht.</li>
      <li><strong>Hosting und Datenbank:</strong> Die Website wird bei Vercel (Region Frankfurt) betrieben; Anfragen und Bewertungen werden in einer Neon-Postgres-Datenbank gespeichert. Beide Anbieter sind als Auftragsverarbeiter in der Erklärung zu nennen.</li>
      <li><strong>Schriftarten:</strong> Die Schriften Inter und Montserrat werden direkt von dieser Website geladen – es besteht keine Verbindung zu Google.</li>
      <li><strong>Keine Analyse- oder Werbedienste:</strong> Es werden keine Tracking-, Analyse- oder Marketing-Cookies eingesetzt und keine externen Schriftarten, Karten oder Skripte geladen.</li>
      <li><strong>Cookies:</strong> Nur im Betreiberbereich wird nach der Anmeldung ein technisch notwendiges Sitzungs-Cookie gesetzt.</li>
      <li><strong>WhatsApp:</strong> Der WhatsApp-Link öffnet WhatsApp erst nach einem Klick; dabei gelten die Datenschutzbestimmungen von WhatsApp/Meta.</li>
    </ul>
    <h2>Noch zu ergänzen</h2>
    <ul>
      <li>Verantwortlicher mit vollständigen Kontaktdaten</li>
      <li>Zwecke und Rechtsgrundlagen der Verarbeitung (DSGVO)</li>
      <li>Speicherdauer bzw. Löschfristen für Anfragen und Bewertungen</li>
      <li>Hosting-Anbieter und ggf. Auftragsverarbeiter (z. B. E-Mail-Versand)</li>
      <li>Rechte der betroffenen Personen und Beschwerderecht bei der Datenschutzbehörde</li>
    </ul>`,
  });
}

export function render404(site) {
  return page(site, {
    title: 'Seite nicht gefunden',
    path: '/404.html',
    warn: false,
    body: `<p>Die gesuchte Seite existiert leider nicht. Über die Startseite gelangen Sie zu allen Leistungen und zum Anfrageformular.</p>`,
  });
}
