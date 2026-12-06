# Dreck Weg – Website (Reinigungsservice Wien)

Mobile-first Onepage mit Anfrageformular, Bewertungsfunktion mit Freigabe und passwortgeschütztem Betreiberbereich.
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
- **Leistungen, Ablauf, Vorteile, Vertrauensargumente, Preis-Hinweis**
- **Navigation, rechtliche Links, Social-Media-Links** (leer = im Footer ausgeblendet)
- **Formularoptionen** (Uhrzeitfenster, Hinweistexte)
- **Bilder:** pro Leistung `image` (siehe `_services_image_hinweis`); `symbolic: true` blendet automatisch
  „Allgemeines Symbolbild – kein abgebildetes Kundenprojekt.“ ein. Bilddateien nach `src/assets/images/`.
- **Vorher-Nachher:** `beforeAfter.items` – solange leer, wird eine gekennzeichnete Illustration gezeigt.

Nach Änderungen: `npm run build` (im Dev-Modus automatisch).

## Aufbau

```
content/site.json        zentrale Inhalte & Konfiguration
src/render/*.mjs         HTML-Vorlagen (Startseite, Rechtliches, Betreiberbereich, Illustrationen, Icons)
src/assets/css/main.css  Stylesheet (mobile first; Tokens, Komponenten, Abschnitte, Breakpoints, Bewegung)
src/assets/js/main.js    Navigation, Slider (Scroll Snap), Formulare, Bewertungen, Parallax, „Nach oben“
src/assets/js/admin.js   Betreiberbereich
server/                  HTTP-Server, API, Validierung, SQLite-Speicherung (node:sqlite)
scripts/build.mjs        Produktions-Build → dist/
test/                    API-Tests (node:test)
data/                    Datenbank (nicht im Repository, nicht öffentlich ausgeliefert)
```

## Sicherheit & Datenschutz (technisch umgesetzt)

- Anfragen und Bewertungen werden serverseitig validiert, bereinigt und in SQLite **außerhalb** von `dist/` gespeichert.
- Spam-Schutz: verstecktes Feld, Mindest-Ausfüllzeit, Rate-Limit pro IP; Login-Rate-Limit.
- Bewertungen sind erst nach Freigabe öffentlich (`GET /api/reviews` liefert nur freigegebene).
- Betreiberbereich: Passwort aus `.env`, HttpOnly-/SameSite=Strict-Sitzungscookie, Herkunftsprüfung bei schreibenden Anfragen.
- Strenge Content-Security-Policy, keine externen Skripte, Schriften, Karten oder Tracker → derzeit kein Cookie-Banner nötig.
- Hinter einem Reverse-Proxy `TRUST_PROXY=1` setzen und HTTPS verwenden.

## Offen vor der Veröffentlichung

- [ ] Domain (z. B. dreckweg.at) prüfen/registrieren, Hosting mit Node.js ≥ 22.13 und HTTPS
- [ ] Endgültige Telefonnummer, WhatsApp, E-Mail (z. B. office@dreckweg.at), Adresse
- [ ] Wochentage der Erreichbarkeit bestätigen (`contact.days`)
- [ ] **Impressum und Datenschutzerklärung** durch geprüfte Texte ersetzen (`src/render/legal.mjs`)
- [ ] E-Mail-Benachrichtigung bei neuen Anfragen (noch nicht umgesetzt – Anfragen nur im Betreiberbereich sichtbar)
- [ ] Backup der Datenbank (`data/`) und Löschfristen festlegen
- [ ] Eigene Fotos bzw. gekennzeichnete Symbolbilder einfügen
- [ ] Optional: Foto-Upload im Anfrageformular
- [ ] Danach `site.published` auf `true` setzen
