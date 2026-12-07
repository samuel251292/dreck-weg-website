# Dreck Weg Website – Hinweise für Claude

## Arbeitsablauf mit GitHub

Repository: https://github.com/samuel251292/dreck-weg-website (öffentlich)

Jede Änderung wird automatisch als Pull Request hochgeladen, ohne extra nachzufragen:

1. Neuen Branch von `main` anlegen (z. B. `claude/kurze-beschreibung`).
2. Änderung umsetzen, `npm test` ausführen.
3. Commit, Branch pushen, Pull Request gegen `main` öffnen (`gh pr create`).
4. Den Link zum Pull Request nennen.

Nicht selbst mergen – das macht der Betreiber auf GitHub.
Niemals `.env` oder `data/` committen (stehen in `.gitignore`).

## Projekt

- Inhalte und Kontaktdaten zentral in `content/site.json`.
- `npm run dev` startet die Seite lokal, `npm test` führt die API-Tests aus.
- Ausführliche Doku in `README.md`.
