# Dreck Weg MB – Website (Reinigungsservice Wien)

Mobile-first Website (Startseite, Leistungen mit Detailseiten, Über uns, Anfrage, Kontakt, FAQ, Rechtliches) mit
Anfrageformular, Bewertungsfunktion mit Freigabe und passwortgeschütztem Betreiberbereich.
Design „Clean Premium“ – Details und Änderungsprotokoll in [`docs/REDESIGN.md`](docs/REDESIGN.md).
Ohne externe Abhängigkeiten: nur Node.js (≥ 22.13, getestet mit 26) – kein `npm install` nötig.

> **Status: Entwurf – nicht veröffentlichen.** Solange `site.published` in `content/site.json` auf `false` steht,
> sperren `noindex` und `robots.txt` Suchmaschinen aus. Offene Punkte siehe unten.

## Schnellstart

```bash
cp .env.example .env      # danach ADMIN_PASSWORD (mind. 12 Zeichen) eintragen
npm run dev               # http://localhost:3000 (Port über PORT in .env)
```

| Befehl          | Zweck |
|-----------------|-------|
| `npm run dev`   | Baut die Seite, startet den Server, baut bei Änderungen in `src/` und `content/` automatisch neu |
| `npm run build` | Produktions-Build nach `dist/` |
| `npm start`     | Build + Server im Produktionsmodus (sichere Cookies, Caching) |
| `npm test`      | API-Tests (Anfrage, Validierung, Spam-Schutz, Bewertungsfreigabe, Zugriffsschutz) |

Betreiberbereich: `/admin/` – Anfragen ansehen, Status setzen, löschen; Bewertungen freigeben, ablehnen, löschen.

## Inhalte ändern – alles zentral in `content/site.json`

- **Kontakt:** Telefon, WhatsApp, E-Mail, Adresse, Erreichbarkeit, Wochentage (`days`), Einsatzgebiet
- **Leistungen** inkl. Detailseiten (`slug`, `short`, `intro`, `scope`, `frequency`), **Ablauf, Vorteile, Preis-Hinweis**
- **Kennzahlen-Leiste** (`facts`), **Hero-Merkmale** (`heroBadges`), **Über uns** (`about`), **FAQ** (`faq`)
- **Navigation, rechtliche Links, Social-Media-Links** (leer = im Footer ausgeblendet)
- **Formularoptionen** (Uhrzeitfenster, Hinweistexte)
- **Bilder:** pro Leistung `image` (siehe `_services_image_hinweis`); `symbolic: true` markiert ein
  Symbolbild nur intern (kein sichtbarer Hinweis). Fotos liegen in `src/assets/img/leistungen/`
  (JPG + AVIF, 1200 × 750); zum Tauschen einfach die Datei gleichen Namens ersetzen.
- **Vorher-Nachher:** `beforeAfter.items` – solange leer, wird eine gekennzeichnete Illustration gezeigt
  (Anleitung siehe unten).

### Vorher-Nachher-Fotos hinzufügen

Am einfachsten: die zwei Fotos (vorher und nachher, möglichst gleicher Blickwinkel) im Chat an Claude
schicken, mit kurzer Beschriftung – Claude bereitet sie auf und öffnet einen Pull Request.

Selbst am Mac:

```bash
npm run vorher-nachher -- ~/Desktop/vorher.jpg ~/Desktop/nachher.jpg "Küche nach Renovierung, Wien 1170"
```

Das Hilfsprogramm (`scripts/vorher-nachher.mjs`) schneidet beide Fotos mittig auf 16:10 zu, verkleinert sie
auf max. 1200 px Breite, **entfernt alle Metadaten (auch den GPS-Standort)**, legt JPG + AVIF in
`src/assets/img/referenzen/` ab und trägt das Projekt vorne in `beforeAfter.items` ein. Das erste Projekt
erscheint zuerst im Slider auf der Startseite (bei mehreren Projekten mit Pfeilen und Punkten zum Weiterblättern), alle Projekte untereinander auf `/referenzen/` (die Seite wird dann auch für Suchmaschinen
freigegeben). Falsch gedrehte Fotos: `--drehen-vorher 90` bzw. `--drehen-nachher 90` anhängen. Beispielbilder, die nicht aus einem eigenen Auftrag stammen: `--beispiel` anhängen – sie werden dann sichtbar als „Beispielhafte Darstellung“ gekennzeichnet und `/referenzen/` bleibt `noindex`. Reihenfolge
oder Beschriftung lassen sich danach direkt in `content/site.json` ändern.

Wichtig: nur echte Fotos aus eigenen Aufträgen, mit Zustimmung der Kundschaft; keine Personen,
Hausnummern, Namensschilder oder Dokumente im Bild.

Nach Änderungen: `npm run build` (im Dev-Modus automatisch).

## Aufbau

```
content/site.json        zentrale Inhalte & Konfiguration
src/render/components/   wiederverwendbare Bausteine: shell (Kopf, Header, Footer, Seitenrahmen), ui, forms
src/render/pages/        Seiten: home, services, info (Anfrage, Kontakt, FAQ, Über uns, Referenzen), legal, admin
src/render/assets.mjs    CSS-Bündelung und Cache-Busting (?v=<Hash>)
src/render/icons.mjs     Icon-Set (Inline-SVG)
src/styles/*.css         Stylesheet, mobile first: tokens (Farben, Schriften, Abstände) → base → components → pages → admin
                         (wird beim Build zu dist/assets/css/main.css gebündelt)
src/assets/fonts/        Inter & Montserrat (selbst gehostet, SIL OFL)
src/assets/js/main.js    Navigation, Dropdown, Karussell, Vorher-Nachher-Regler, Formulare, Bewertungen, Parallax, „Nach oben“
src/assets/js/admin.js   Betreiberbereich
server/handler.mjs       API und Auslieferung (gemeinsam für lokal und Vercel)
server/notify.mjs        E-Mail-Benachrichtigung über Resend (optional)
server/db.mjs            Speicherung lokal in SQLite (node:sqlite)
server/neon.mjs          Speicherung online in Neon/Postgres (HTTP, ohne Pakete)
api/handler.mjs          Vercel-Funktion für /api/*
vercel.json              Vercel: Build, Weiterleitung /api/*, Sicherheitsheader
scripts/build.mjs        Produktions-Build → dist/
scripts/vorher-nachher.mjs  Vorher-Nachher-Fotos aufbereiten und eintragen (macOS)
test/                    API-, Seiten- und Vercel-Tests (node:test)
data/                    Datenbank (nicht im Repository, nicht öffentlich ausgeliefert)
```

## Online-Betrieb (Vercel + Neon)

- Vercel-Projekt `dreck-weg` ist mit diesem Repository verbunden: Jeder Push auf `main` geht automatisch online. Vorschau-Deployments für Pull-Request-Branches (`claude/…`) sind in `vercel.json` abgeschaltet (`git.deploymentEnabled`), weil die Neon-Integration dafür jeweils eine eigene Datenbank-Kopie anlegen würde und das Limit des Gratis-Tarifs erreicht war. Geprüft wird vor dem Merge lokal (`npm run dev`, `npm test`).
- Statische Seiten liefert Vercel aus `dist/` aus, `/api/*` läuft über `api/handler.mjs`.
- Datenbank: Neon (Vercel → Projekt → Storage). Vercel setzt `DATABASE_URL` automatisch; die Tabellen legt die Website beim ersten Aufruf selbst an.
- In Vercel unter Settings → Environment Variables `ADMIN_PASSWORD` (mind. 12 Zeichen) setzen, sonst ist der Betreiberbereich deaktiviert.
- Ohne verbundene Datenbank antworten Formulare mit einem Hinweis, Telefon und WhatsApp funktionieren weiter.
- Tests gegen eine leere Neon-Testdatenbank: `TEST_DATABASE_URL=… npm test`.

### E-Mail-Benachrichtigung bei neuen Anfragen

Bei jeder neuen Anfrage (und jeder neuen Bewertung) kann eine E-Mail an den Betreiber gehen. Versand über
[Resend](https://resend.com) (kostenloser Tarif: 100 E-Mails pro Tag), ohne zusätzliche Pakete (`server/notify.mjs`).

1. Bei Resend ein Konto anlegen – am besten mit der Adresse, an die die Benachrichtigungen gehen sollen.
2. In Resend unter „API Keys“ einen Schlüssel erstellen (Berechtigung „Sending access“ genügt).
3. In Vercel → Projekt → Settings → Environment Variables eintragen und danach neu deployen:
   - `RESEND_API_KEY` = der Schlüssel (als „Sensitive“)
   - optional `NOTIFY_EMAIL` = Empfänger (mehrere mit Komma). Leer = `contact.email` aus `content/site.json`.
   - optional `NOTIFY_FROM` = Absender, z. B. `Dreck Weg MB <anfragen@dreckweg.at>`. Leer = Testabsender
     `onboarding@resend.dev`, der **nur an die eigene Resend-Konto-Adresse** zustellen darf. Für andere
     Empfänger die eigene Domain in Resend bestätigen.

Die E-Mail enthält alle Angaben der Anfrage und einen Link zum Betreiberbereich; „Antworten“ schreibt direkt
an die Kundin bzw. den Kunden. Ohne `RESEND_API_KEY` ist die Funktion einfach aus. Klappt der Versand nicht,
wird die Anfrage trotzdem gespeichert (Fehler stehen nur in den Vercel-Logs, ohne Formulardaten).

## Sicherheit & Datenschutz (technisch umgesetzt)

- Anfragen und Bewertungen werden serverseitig validiert, bereinigt und in der Datenbank (lokal SQLite, online Neon) **außerhalb** von `dist/` gespeichert.
- Spam-Schutz: verstecktes Feld, Mindest-Ausfüllzeit, Rate-Limit pro IP (online in der Datenbank, IP nur als Hash); Login-Rate-Limit.
- Bewertungen sind erst nach Freigabe öffentlich (`GET /api/reviews` liefert nur freigegebene).
- Betreiberbereich: Passwort aus `.env` bzw. Vercel-Umgebungsvariable, Sitzungen in der Datenbank, HttpOnly-/SameSite=Strict-Sitzungscookie, Herkunftsprüfung bei schreibenden Anfragen.
- Strenge Content-Security-Policy, keine externen Skripte, Schriften, Karten oder Tracker → derzeit kein Cookie-Banner nötig.
- Hinter einem Reverse-Proxy `TRUST_PROXY=1` setzen und HTTPS verwenden.

## Offen vor der Veröffentlichung

- [ ] Domain (z. B. dreckweg.at) prüfen/registrieren, Hosting mit Node.js ≥ 22.13 und HTTPS
- [ ] Endgültige Telefonnummer, WhatsApp, E-Mail (z. B. office@dreckweg.at), Adresse
- [ ] Wochentage der Erreichbarkeit bestätigen (`contact.days`)
- [ ] **Impressum und Datenschutzerklärung** durch geprüfte Texte ersetzen (`src/render/pages/legal.mjs`)
- [x] E-Mail-Benachrichtigung eingebaut – aktiv, sobald `RESEND_API_KEY` in Vercel gesetzt ist (siehe oben)
- [ ] Datenschutzerklärung: Resend als Auftragsverarbeiter für Benachrichtigungs-E-Mails ergänzen
- [ ] Backup der Datenbank (`data/`) und Löschfristen festlegen
- [x] Logo „Dreck Weg MB“ eingebaut (`src/assets/img/logo-dreckweg-mb.*`, Original `logo-dreckweg-mb-original.webp`)
- [ ] Favicon aus dem neuen Logo-Zeichen (nach Freigabe)
- [ ] Eigene Fotos statt Symbolbild einfügen (Platzhalter sind als „Platzhalter – Foto folgt“ markiert)
- [ ] Texte und Team-Fotos für „Über uns“, echte Referenzen (Seite `/referenzen/` ist bis dahin `noindex`)
- [ ] Optional: Foto-Upload im Anfrageformular
- [ ] Danach `site.published` auf `true` setzen
