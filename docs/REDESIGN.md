# Redesign „Clean Premium“ – Änderungsprotokoll

Branch: `claude/clean-premium-redesign` · Grundlage: die freigegebenen Mockups (Startseite, Leistungen,
Leistungsdetail, Anfrage, Mobil-Ansichten) und das Briefing „DRECKWEG – Official Website Redesign“.

## Designsystem

| Token | Wert | Verwendung |
|---|---|---|
| Deep Navy | `#062747` | Überschriften, Hero, Footer, dunkle Flächen |
| Clean Cyan | `#00B8D4` | Primär-Buttons (mit Navy-Schrift), Akzente auf Dunkel |
| Ocean Blue | `#007DA8` | Akzentwörter, Links und Icons auf Hell |
| White | `#FFFFFF` | Grundfläche |
| Ice Blue | `#EAF8FC` | Icon-Kacheln, Platzhalter, Hinweisboxen |
| Soft Gray | `#F4F6F8` | Wechselnde Abschnittshintergründe |
| Slate Gray | `#64748B` | Sekundäre Icons, Linien |

- Keine weiteren Markenfarben. Fließtext-Grau ist eine Mischung aus Navy und Weiß (Kontrast > 7:1).
  Rot `#B42318` wird ausschließlich funktional für Formularfehler verwendet.
- Kontrast: Cyan-Buttons tragen Navy-Schrift (Cyan + Weiß wäre < 4,5:1). Akzentwörter: Ocean Blue auf Hell, Cyan auf Dunkel.
- Schriften: **Montserrat** 600/700 (Überschriften), **Inter** 400–600 (Text) – selbst gehostet als WOFF2
  (`src/assets/fonts/`, SIL OFL), keine Verbindung zu Google.
- Alle Tokens zentral in `src/styles/tokens.css` (Farben, Schriftgrößen mit `clamp()`, Abstände, Radien, Schatten, Bewegung).

## Seiten

| URL | Inhalt |
|---|---|
| `/` | Hero mit Parallax-Bild, Kennzahlen-Leiste, Leistungs-Karussell, Vorher-Nachher-Regler, Vorteile, Bewertungen, Ablauf, Schnellanfrage, FAQ |
| `/leistungen/` | Übersicht aller 5 Leistungen, Vorteile, Ablauf, CTA |
| `/leistungen/<slug>/` | 5 Detailseiten: Leistungsumfang, Rhythmus, Vorteile, Seitenkarte mit Kontakt, weitere Leistungen, FAQ |
| `/ueber-uns/` | Werte, Team (Platzhalter), Bewertungen |
| `/anfrage/` | Vollständiges Anfrageformular; Vorauswahl per `?leistung=<id>&rhythmus=<wert>` |
| `/kontakt/` | Kontaktwege + Kurzanfrage |
| `/faq/` | Häufige Fragen (mit FAQPage-Daten) |
| `/referenzen/` | Platzhalter, `noindex`, nicht in Navigation/Sitemap |
| `/impressum.html`, `/datenschutz.html` | Rechtliches im neuen Layout (URLs unverändert); Datenschutz ergänzt um Vercel/Neon und lokale Schriften |
| `/admin/` | Betreiberbereich – Funktion unverändert, neues Layout |

## UI-Anforderungen – Umsetzung

- **Mobile first**, Breakpoints 600 / 768 / 1024 / 1200 px; geprüft bei 320, 390, 768, 1024 und 1440 px auf allen 16 Seiten (kein horizontaler Überlauf).
- **Parallax** dezent nur im Hero, nur Desktop und nur ohne `prefers-reduced-motion`.
- **Scroll-Animationen** (Einblenden) per IntersectionObserver; ohne JavaScript ist alles sofort sichtbar.
- **Hover/Fokus**: sichtbare Fokusringe (`:focus-visible`), keine Glow-Effekte.
- **Vorher-Nachher-Regler**: Tastatur- und Touch-bedienbar (`input type=range`), derzeit mit gekennzeichneter Illustration.
- **Leistungskarten** mobil horizontal scrollbar (Scroll Snap) mit Pfeilen und Punkten.
- **Kompakte Mobilnavigation**: volle Höhe, Leistungen als Unterpunkte, Escape schließt, Fokus kehrt zum Menü-Button zurück.
- **„Nach oben“-Button** fix 48 × 48 px.
- **SEO**: individuelle Titel/Beschreibungen, Canonical, Open Graph, JSON-LD (LocalBusiness, BreadcrumbList, Service, FAQPage), Sitemap.
- **Bilder**: `<picture>` – liegt neben einer WebP/JPG/PNG-Datei eine gleichnamige `.avif`, wird sie automatisch als
  bevorzugte Quelle eingebunden (Hero: 28 KB AVIF statt 48 KB WebP; erzeugt mit macOS `sips -s format avif`); fehlende Fotos sind sichtbar als „Platzhalter – Foto folgt“ markiert.
  Der Hinweis „Allgemeines Symbolbild …“ auf dem Hero-Bild wurde auf Wunsch entfernt (Alt-Text bleibt).

## Bewusst nicht übernommen (keine erfundenen Inhalte)

Aus den Mockups wurden **nicht** übernommen, weil keine echten Daten vorliegen: Kennzahlen wie Kundenanzahl oder
Bewertungsschnitt, Beispiel-Bewertungen, Teamfotos/Namen, Zertifikate, „Video ansehen“-Button sowie zusätzliche
Leistungen. Stattdessen: sachliche Kennzahlen-Leiste (Wien, Individuell, Unverbindlich, Flexibel), echte
Bewertungen aus der bestehenden Freigabe-Funktion, gekennzeichnete Platzhalter.

## Technik

- Keine neuen Abhängigkeiten. CSS ist in Dateien aufgeteilt und wird beim Build gebündelt; Cache-Busting per Inhalts-Hash.
- Wiederverwendbare Komponenten in `src/render/components/` (Seitenrahmen, UI-Bausteine, Formular).
- **API, Datenbank und Validierung unverändert.** Das Formular sendet dieselben Felder an `/api/inquiries`.
- Content Security Policy unverändert (`'self'`), keine externen Ressourcen.

## Tests

`npm test` – 24 Tests: bestehende API-/Vercel-Tests plus neue Seiten-Tests (`test/site.test.mjs`):
alle Seiten vorhanden; Titel, Beschreibung, eine H1; keine toten internen Links/Assets; keine Beispiel-Kontaktdaten;
Referenzen `noindex`; strukturierte Daten und Anfrage-Vorauswahl auf Leistungsseiten.

Manuell geprüft: Anfrage mit Vorauswahl erfolgreich abgeschickt (Testeintrag danach gelöscht), Validierung,
Mobilmenü, Dropdown, Karussell, Regler, „Nach oben“, keine Konsolenfehler.

## Offen (benötigt Zulieferung)

1. ~~Neues Logo~~ – eingebaut (siehe unten). Optional später als SVG für noch schärfere Darstellung.
2. Bestätigung der Kontaktdaten (Telefon, E-Mail, Adresse).
3. Ob weitere Leistungen ergänzt werden sollen.
4. Echte Fotos (Hero, Leistungen, Vorher-Nachher, Team) und Texte für „Über uns“.
5. Rechtliche Prüfung von Impressum und Datenschutzerklärung.

## Logo und Name (Nachtrag)

- Firmenname jetzt **„Dreck Weg MB“** (MB = Inhaber Marat Babahanov), zentral in `content/site.json`
  (`site.name`, `site.owner`) – wirkt auf Seitentitel, Footer, strukturierte Daten, WhatsApp-Text und Impressum.
- Verbindliches Logo „Dreck Weg MB“ unverändert eingebunden. Original: `src/assets/img/logo-dreckweg-mb-original.webp` (2000×667).
- Für die Website nur der leere, transparente Rand zugeschnitten und verkleinert:
  `logo-dreckweg-mb.avif` (32 KB) mit `logo-dreckweg-mb.png` als Fallback, 800×196 px. Das vorige Logo wurde entfernt.
- Höhe: 42 px (Handy), 50 px (ab 1024 px). Im dunklen Footer steht das Logo auf einer weißen Fläche, statt es umzufärben.
- Das Favicon ist noch das bisherige Symbol; ein Favicon aus dem Logo-Zeichen bräuchte eine eigene Freigabe.

## E-Mail-Benachrichtigung und Vorher-Nachher-Fotos (Nachtrag)

- Neue Anfragen und Bewertungen lösen optional eine E-Mail an den Betreiber aus (`server/notify.mjs`, Resend-HTTP-Schnittstelle,
  ohne Pakete). Aus, solange `RESEND_API_KEY` fehlt; Versandfehler blockieren nie das Speichern der Anfrage.
  Einrichtung im README unter „E-Mail-Benachrichtigung“.
- `beforeAfter.items` unterstützt jetzt mehrere Projekte: Das erste erscheint auf der Startseite, alle auf `/referenzen/`
  (Raster, ab 1024 px zweispaltig, einzelnes Projekt mittig). Sobald mindestens ein echtes Projekt eingetragen ist,
  ist `/referenzen/` nicht mehr `noindex` und steht in der Sitemap. Ohne Fotos bleibt die gekennzeichnete Illustration.
- Neues Hilfsprogramm `npm run vorher-nachher` (macOS/sips): Zuschnitt 16:10, max. 1200 px, Metadaten (GPS) entfernt,
  JPG + AVIF, Eintrag in `content/site.json`.
- Tests: `test/notify.test.mjs` (Inhalt, Maskierung, Antwortadresse, Fehlertoleranz, Spam wird nicht gemeldet) und
  Prüfung, dass alle Vorher-Nachher-Einträge vollständig sind und die Bilder existieren.

## Bewertungen auf dem Handy wischbar (Nachtrag)

- Unter 768 px stehen die freigegebenen Bewertungen nebeneinander und lassen sich seitlich wischen
  (Scroll-Snap, die nächste Karte ist angeschnitten sichtbar). Darunter Punkte zur Orientierung, antippbar und per Tastatur bedienbar.
- Ab 768 px unverändert als Raster (2 bzw. 3 Spalten).

## Vorher-Nachher-Slider (Nachtrag)

- Bei mehr als einem Projekt in `beforeAfter.items` zeigt die Startseite einen Slider (`beforeAfterSlider` in `ui.mjs`):
  ein Projekt pro Ansicht, Wechsel mit Pfeilen, Punkten oder Wischen unterhalb des Bildes. Auf dem Bild selbst
  verschiebt man weiterhin die Trennlinie. Nutzt das vorhandene Karussell-Skript (`data-carousel`).
- Bei genau einem Projekt bzw. ohne Fotos bleibt der einzelne Regler. `/referenzen/` zeigt weiter alle Projekte im Raster.
- Fix: Die Regel, die ab 1280 px die Pfeile des Leistungs-Karussells ausblendet, gilt nur noch dort.

## Beispielbilder für Vorher-Nachher (Nachtrag)

- Zwei vom Betreiber gelieferte Beispielbilder (Fenster außen, Glasfront im Büro) eingebaut. Laut Betreiber keine eigenen
  Aufträge → `"example": true`, sichtbar gekennzeichnet als „Beispielhafte Darstellung“ (Startseite und `/referenzen/`).
- `/referenzen/` sagt bei reinen Beispielen ausdrücklich, dass keine eigenen Aufträge gezeigt werden, und bleibt `noindex`
  bzw. außerhalb der Sitemap, bis echte Auftragsfotos (ohne `example`) eingetragen sind.
- Die gelieferten Nebeneinander-Collagen wurden in Vorher/Nachher geteilt; Zuschnitt 16:10, Metadaten entfernt, JPG + AVIF.

## Beispielbilder ersetzt, Bildfehler behoben (Nachtrag)

- Die bisherigen Beispielbilder (aus Collagen geteilt) wurden auf Wunsch des Betreibers entfernt und durch zwei neue,
  getrennt gelieferte Bildpaare ersetzt: „Fensterreinigung außen“ und „Fensterfront außen“ (weiterhin als
  „Beispielhafte Darstellung“ gekennzeichnet).
- Fehler behoben: Bei ungerader Bildhöhe erzeugt `sips` AVIF-Dateien, die Chrome nicht anzeigt – das Vorher-Bild war
  dann unsichtbar und man sah zweimal „Nachher“. Das Hilfsprogramm schneidet jetzt immer auf gerade Maße zu; ein Test prüft das.
- Maximalbreite der Vorher-Nachher-Bilder von 1600 auf 1200 px gesenkt (angezeigt werden höchstens ca. 860 px) – etwa halbe Ladegröße.

## Bewertungen auf allen Geräten wischbar (Nachtrag)

- Bewertungen sind jetzt überall seitlich durchblätterbar (Wischen, Pfeile, Punkte): Handy 1 pro Ansicht,
  Tablet bis 4 (2 × 2), Desktop bis 6 (3 × 2). Bei bis zu 3 Bewertungen nur eine Reihe.
- Geladen werden die 30 neuesten freigegebenen Bewertungen (vorher 6). Ab mehr als 8 Seiten zeigt die Steuerung „3 / 12“ statt Punkten.
- Pfeile und Punkte erscheinen nur, wenn es mehr als eine Seite gibt.

## Keine Vorschau-Deployments mehr (Nachtrag)

- Vercel baut für Branches `claude/**` keine Vorschau mehr (`git.deploymentEnabled` in `vercel.json`). Grund: Jede Vorschau
  wollte über die Neon-Integration eine eigene Datenbank-Kopie anlegen und scheiterte mit „Resource provisioning failed“.
- Die Live-Seite (`main`) ist davon nicht betroffen. Auf Wunsch des Betreibers – Prüfung erfolgt vor dem Merge lokal.

## Fotos für die Leistungen (Nachtrag)

- Alle fünf Leistungen haben jetzt ein Foto statt der gestalteten Bildfläche (Startseite, Leistungsübersicht, Detailseiten).
- Zuordnung: Wohnzimmer → Wohnungs- & Hausreinigung, Schreibtisch mit Handschuhen → Büro- & Geschäftsreinigung, Raum in Renovierung → Reinigung nach Bau & Renovierung, Container-Lkw → Bauschutt-Abtransport, Glasfassade → Fenster- & Fassadenreinigung.
- Dateien: `src/assets/img/leistungen/<id>.jpg` und `.avif`, mittig auf 16:10 zugeschnitten, 1200 × 750 px, ohne Metadaten.
- Als Symbolbilder markiert (`symbolic: true`), da keine eigenen Auftragsfotos.
- Geprüft auf Desktop (1440 px) und Handy (375 px).
