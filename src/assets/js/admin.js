/* Betreiberbereich: Anfragen ansehen, Status setzen, Bewertungen freigeben.
   Alle Ausgaben über textContent (kein HTML aus Benutzerdaten). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const SERVICES = JSON.parse(document.body.dataset.services || '{}');
  const TIMES = JSON.parse(document.body.dataset.times || '{}');
  const FREQS = JSON.parse(document.body.dataset.freqs || '{}');
  const loginView = $('[data-login-view]');
  const appView = $('[data-app-view]');
  const logoutBtn = $('[data-logout]');
  const appStatus = $('[data-app-status]');

  const api = async (url, opts = {}) => {
    const res = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opts });
    let body = {};
    try { body = await res.json(); } catch { /* leer */ }
    if (res.status === 401 && !url.endsWith('/login')) { showLogin(); throw new Error('Bitte erneut anmelden.'); }
    if (!res.ok) throw new Error(body.error || `Fehler ${res.status}`);
    return body;
  };

  const el = (tag, props = {}, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    }
    for (const c of children.flat(Infinity)) if (c != null) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return n;
  };
  const fmt = (iso) => new Date(iso).toLocaleString('de-AT', { dateStyle: 'medium', timeStyle: 'short' });
  const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('de-AT', { dateStyle: 'medium' });

  function showLogin() { loginView.hidden = false; appView.hidden = true; logoutBtn.hidden = true; $('#a-pass').focus(); }
  function showApp() { loginView.hidden = true; appView.hidden = false; logoutBtn.hidden = false; refresh(); }

  $('[data-login-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = $('[data-login-status]');
    status.textContent = '';
    try {
      await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: $('#a-pass').value }) });
      $('#a-pass').value = '';
      showApp();
    } catch (err) { status.textContent = err.message; status.classList.add('is-error'); }
  });
  logoutBtn.addEventListener('click', async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    showLogin();
  });

  // Tabs mit Pfeiltasten-Navigation
  const tabs = $$('[role="tab"]');
  function selectTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`[data-panel="${t.dataset.tab}"]`).hidden = !on;
    });
    tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]);
      }
    });
  });

  const STATUS_INQ = { neu: 'Neu', kontaktiert: 'Kontaktiert', angebot: 'Angebot gesendet', erledigt: 'Erledigt' };
  const STATUS_REV = { pending: 'Wartet auf Prüfung', approved: 'Veröffentlicht', rejected: 'Abgelehnt' };

  async function act(fn, msg) {
    try { await fn(); appStatus.textContent = msg; await refresh(); }
    catch (err) { appStatus.textContent = err.message; }
  }

  function removeButton(label, question, url, done) {
    return el('button', {
      class: 'btn btn--danger btn--sm', type: 'button',
      onclick: () => { if (window.confirm(question)) act(() => api(url, { method: 'DELETE' }), done); },
    }, label);
  }

  function renderInquiries(list) {
    const wrap = $('[data-inquiries]');
    wrap.replaceChildren();
    $('[data-count-inq]').textContent = list.filter((i) => i.status === 'neu').length || '';
    if (!list.length) { wrap.append(el('p', { class: 'admin__empty' }, 'Noch keine Anfragen eingegangen.')); return; }
    for (const i of list) {
      const select = el('select', { 'aria-label': `Status der Anfrage von ${i.name}` },
        Object.entries(STATUS_INQ).map(([v, l]) => { const o = el('option', { value: v }, l); if (v === i.status) o.selected = true; return o; }));
      select.addEventListener('change', () => act(() => api(`/api/admin/inquiries/${i.id}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) }), 'Status gespeichert.'));
      const rows = [
        ['Leistung', SERVICES[i.service] || i.service],
        ['Wunschtermin', i.wish_date ? fmtDate(i.wish_date) : '–'],
        ['Uhrzeit', TIMES[i.time_window] || '–'],
        ['Rhythmus', FREQS[i.frequency] || '–'],
        ['Fläche/Umfang', i.area || '–'],
        ['Telefon', el('a', { href: `tel:${i.phone.replace(/[^\d+]/g, '')}` }, i.phone)],
        ['E-Mail', el('a', { href: `mailto:${i.email}` }, i.email)],
      ];
      wrap.append(el('article', { class: 'admin-card' },
        el('div', { class: 'admin-card__head' }, el('h2', {}, i.name), el('span', { class: 'status' }, STATUS_INQ[i.status] || i.status)),
        el('p', { class: 'field__help' }, `Eingegangen am ${fmt(i.created_at)} · Nr. ${i.id}`),
        el('dl', {}, rows.map(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])),
        i.message ? el('p', { class: 'admin-card__msg' }, i.message) : null,
        el('div', { class: 'admin-card__actions' }, select,
          removeButton('Löschen', `Anfrage von ${i.name} endgültig löschen? Das kann nicht rückgängig gemacht werden.`, `/api/admin/inquiries/${i.id}`, 'Anfrage gelöscht.'))));
    }
  }

  function renderReviews(list) {
    const wrap = $('[data-reviews]');
    wrap.replaceChildren();
    $('[data-count-rev]').textContent = list.filter((r) => r.status === 'pending').length || '';
    if (!list.length) { wrap.append(el('p', { class: 'admin__empty' }, 'Noch keine Bewertungen eingegangen.')); return; }
    for (const r of list) {
      const btn = (label, status, cls = 'btn--outline') => el('button', {
        class: `btn ${cls} btn--sm`, type: 'button',
        onclick: () => act(() => api(`/api/admin/reviews/${r.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }), 'Gespeichert.'),
      }, label);
      wrap.append(el('article', { class: 'admin-card' },
        el('div', { class: 'admin-card__head' }, el('h2', {}, `${r.name} · ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}`), el('span', { class: `status status--${r.status}` }, STATUS_REV[r.status] || r.status)),
        el('p', { class: 'field__help' }, `Eingegangen am ${fmt(r.created_at)}${r.service ? ' · ' + (SERVICES[r.service] || r.service) : ''}`),
        el('p', { class: 'admin-card__msg' }, r.text),
        el('div', { class: 'admin-card__actions' },
          r.status !== 'approved' ? btn('Freigeben', 'approved', 'btn--dark') : btn('Zurückziehen', 'pending'),
          r.status !== 'rejected' ? btn('Ablehnen', 'rejected') : null,
          removeButton('Löschen', 'Bewertung endgültig löschen? Das kann nicht rückgängig gemacht werden.', `/api/admin/reviews/${r.id}`, 'Bewertung gelöscht.'))));
    }
  }

  async function refresh() {
    try {
      const [{ inquiries }, { reviews }] = await Promise.all([api('/api/admin/inquiries'), api('/api/admin/reviews')]);
      renderInquiries(inquiries);
      renderReviews(reviews);
    } catch (err) { appStatus.textContent = err.message; }
  }

  fetch('/api/admin/session', { credentials: 'same-origin' })
    .then((r) => r.json())
    .then((d) => {
      if (!d.enabled) $('[data-login-status]').textContent = 'Der Betreiberbereich ist noch nicht eingerichtet (ADMIN_PASSWORD in .env setzen).';
      return d.authenticated ? showApp() : showLogin();
    })
    .catch(showLogin);
})();
