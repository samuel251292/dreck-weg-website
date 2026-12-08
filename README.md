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
  Symbolbild nur intern (kein sichtbarer Hinweis). Bilddateien nach `src/assets/images/`.
- **Vorher-Nachher:** `beforeAfter.items` – solange leer, wird eine gekennzeichnete Illustration gezeigt.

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
server/db.mjs            Speicherung lokal in SQLite (node:sqlite)
server/neon.mjs          Speicherung online in Neon/Postgres (HTTP, ohne Pakete)
api/handler.mjs          Vercel-Funktion für /api/*
vercel.json              Vercel: Build, Weiterleitung /api/*, Sicherheitsheader
scripts/build.mjs        Produktions-Build → dist/
test/                    API-, Seiten- und Vercel-Tests (node:test)
data/                    Datenbank (nicht im Repository, nicht öffentlich ausgeliefert)
```

## Online-Betrieb (Vercel + Neon)

- Vercel-Projekt `dreck-weg` ist mit diesem Repository verbunden: Jeder Push auf `main` geht automatisch online, jeder Pull Request bekommt eine Vorschau-Adresse.
- Statische Seiten liefert Vercel aus `dist/` aus, `/api/*` läuft über `api/handler.mjs`.
- Datenbank: Neon (Vercel → Projekt → Storage). Vercel setzt `DATABASE_URL` automatisch; die Tabellen legt die Website beim ersten Aufruf selbst an.
- In Vercel unter Settings → Environment Variables `ADMIN_PASSWORD` (mind. 12 Zeichen) setzen, sonst ist der Betreiberbereich deaktiviert.
- Ohne verbundene Datenbank antworten Formulare mit einem Hinweis, Telefon und WhatsApp funktionieren weiter.
- Tests gegen eine leere Neon-Testdatenbank: `TEST_DATABASE_URL=… npm test`.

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
- [ ] E-Mail-Benachrichtigung bei neuen Anfragen (noch nicht umgesetzt – Anfragen nur im Betreiberbereich sichtbar)
- [ ] Backup der Datenbank (`data/`) und Löschfristen festlegen
- [x] Logo „Dreck Weg MB“ eingebaut (`src/assets/img/logo-dreckweg-mb.*`, Original `logo-dreckweg-mb-original.webp`)
- [ ] Favicon aus dem neuen Logo-Zeichen (nach Freigabe)
- [ ] Eigene Fotos statt Symbolbild einfügen (Platzhalter sind als „Platzhalter – Foto folgt“ markiert)
- [ ] Texte und Team-Fotos für „Über uns“, echte Referenzen (Seite `/referenzen/` ist bis dahin `noindex`)
- [ ] Optional: Foto-Upload im Anfrageformular
- [ ] Danach `site.published` auf `true` setzen
