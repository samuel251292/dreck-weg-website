// Betreiberbereich: Anmeldung, Anfragen und Bewertungsfreigabe. Daten kommen ausschließlich über die geschützte API.
import { head, logo } from '../components/shell.mjs';
import { esc } from '../util.mjs';

export function renderAdmin(site) {
  const services = Object.fromEntries(site.services.map((s) => [s.id, s.title]));
  const times = Object.fromEntries(site.form.timeWindows.map((t) => [t.value, t.label]));
  const freqs = Object.fromEntries((site.form.frequencies || []).map((f) => [f.value, f.label]));
  return `${head(site, { title: `Betreiberbereich – ${site.site.name}`, description: 'Betreiberbereich', path: '/admin/', noindex: true, scripts: ['/assets/js/admin.js'], ld: false })}
<body class="admin" data-services="${esc(JSON.stringify(services))}" data-times="${esc(JSON.stringify(times))}" data-freqs="${esc(JSON.stringify(freqs))}">
<header class="admin__bar">
  <div class="container admin__bar-inner">
    <a class="brand" href="/">${logo(site)}<span class="visually-hidden"> – zur Startseite</span></a>
    <button class="btn btn--outline btn--sm" type="button" data-logout hidden>Abmelden</button>
  </div>
</header>
<main id="main" class="container admin__main">
  <section data-login-view hidden>
    <h1>Betreiberbereich</h1>
    <form class="form admin__login" data-login-form novalidate>
      <div class="field">
        <label for="a-pass">Passwort</label>
        <input id="a-pass" name="password" type="password" autocomplete="current-password" required>
      </div>
      <p class="form__status" role="status" data-login-status></p>
      <button class="btn btn--primary btn--block" type="submit">Anmelden</button>
    </form>
  </section>

  <section data-app-view hidden>
    <h1>Betreiberbereich</h1>
    <div class="tabs" role="tablist" aria-label="Bereiche">
      <button role="tab" type="button" id="tab-inq" aria-controls="panel-inq" aria-selected="true" data-tab="inq">Anfragen <span class="badge" data-count-inq></span></button>
      <button role="tab" type="button" id="tab-rev" aria-controls="panel-rev" aria-selected="false" tabindex="-1" data-tab="rev">Bewertungen <span class="badge" data-count-rev></span></button>
    </div>
    <div role="tabpanel" id="panel-inq" aria-labelledby="tab-inq" data-panel="inq"><div class="admin__list" data-inquiries></div></div>
    <div role="tabpanel" id="panel-rev" aria-labelledby="tab-rev" data-panel="rev" hidden><div class="admin__list" data-reviews></div></div>
    <p class="form__status" role="status" data-app-status></p>
  </section>
</main>
</body>
</html>
`;
}
