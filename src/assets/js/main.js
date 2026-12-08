/* Dreck Weg – Interaktionen der Onepage (ohne externe Bibliotheken). */
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 767px)');
  const desktop = window.matchMedia('(min-width: 1024px)');
  const wideNav = window.matchMedia('(min-width: 1180px)');
  const behavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

  /* ---------- Header & mobile Navigation ---------- */
  const header = $('[data-header]');
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const menuLabel = $('[data-menu-label]');

  function setMenu(open, { focusToggle = false } = {}) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    menu.hidden = !open;
    menu.classList.toggle('is-open', open);
    if (open) $('a', menu)?.focus();
    else if (focusToggle) toggle.focus();
  }
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') setMenu(false, { focusToggle: true });
  });
  document.addEventListener('click', (e) => {
    if (toggle?.getAttribute('aria-expanded') === 'true' && !header.contains(e.target)) setMenu(false);
  });
  wideNav.addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Scroll-abhängige Elemente (Header-Schatten, Nach-oben-Button) ---------- */
  const toTop = $('[data-to-top]');
  if (toTop) toTop.hidden = false;
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    toTop?.classList.toggle('is-visible', y > window.innerHeight * 0.8);
    updateCtaBar(y);
    updateParallax();
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: behavior() });
    $('#main')?.focus?.({ preventScroll: true });
  });

  /* ---------- Mobile Aktionsleiste: nach dem Hero sichtbar, im Anfragebereich ausgeblendet ---------- */
  const ctaBar = $('[data-cta-bar]');
  const inquirySection = $('#anfrage');
  let inquiryInView = false;
  if (ctaBar && inquirySection && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { inquiryInView = entries[0].isIntersecting; updateCtaBar(window.scrollY); }, { rootMargin: '0px 0px -30% 0px' }).observe(inquirySection);
  }
  function updateCtaBar(y) {
    if (!ctaBar) return;
    const show = mobile.matches && y > window.innerHeight * 0.6 && !inquiryInView;
    ctaBar.classList.toggle('is-visible', show);
    document.body.classList.toggle('has-cta-bar', show);
  }
  mobile.addEventListener('change', () => updateCtaBar(window.scrollY));

  /* ---------- Parallax (nur Desktop/Tablet, nicht bei reduzierter Bewegung) ---------- */
  const parallaxEls = $$('[data-parallax]');
  function parallaxActive() { return !reducedMotion.matches && !mobile.matches; }
  function updateParallax() {
    if (!parallaxEls.length) return;
    const active = parallaxActive();
    const vh = window.innerHeight;
    for (const el of parallaxEls) {
      if (!active) { el.style.transform = ''; continue; }
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) continue;
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  }
  [reducedMotion, mobile].forEach((mq) => mq.addEventListener('change', updateParallax));

  /* ---------- Einblenden beim Scrollen ---------- */
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-visible'));

  /* ---------- Aktiver Navigationspunkt ---------- */
  const navLinks = $$('.nav-desktop a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const link = map.get(entry.target.id);
        if (link && entry.isIntersecting) { navLinks.forEach((l) => l.removeAttribute('aria-current')); link.setAttribute('aria-current', 'true'); }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Karussells (Scroll Snap) ---------- */
  $$('[data-carousel]').forEach((carousel) => {
    const track = $('[data-track]', carousel);
    const items = Array.from(track.children);
    const dots = $$('[data-dot]', carousel);

    function current() {
      const left = track.scrollLeft;
      let best = 0, dist = Infinity;
      items.forEach((it, i) => { const d = Math.abs(it.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft) - left); if (d < dist) { dist = d; best = i; } });
      // Am Ende: letzte Karte aktiv markieren
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
      return best;
    }
    function updateDots() {
      const idx = current();
      dots.forEach((d, i) => (i === idx ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    }
    function goTo(i) {
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      track.scrollTo({ left: items[i].offsetLeft - track.offsetLeft - pad, behavior: behavior() });
    }
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateDots); }, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

    // Tastatur: Pfeiltasten blättern eine Karte weiter (nur, wenn als Karussell aktiv)
    track.addEventListener('keydown', (e) => {
      if (!mobile.matches || e.target !== track) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = Math.min(items.length - 1, Math.max(0, current() + (e.key === 'ArrowRight' ? 1 : -1)));
        goTo(next);
      }
    });
    function setMode() {
      if (mobile.matches) track.setAttribute('tabindex', '0');
      else track.removeAttribute('tabindex');
    }
    mobile.addEventListener('change', setMode);
    setMode();
  });

  /* ---------- Vorher-Nachher-Regler ---------- */
  $$('[data-ba]').forEach((ba) => {
    const stage = $('.ba__stage', ba);
    const range = $('[data-ba-range]', ba);
    const set = () => stage.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', set);
    set();
  });

  /* ---------- Footer-Akkordeons: auf Desktop immer geöffnet ---------- */
  const footerGroups = $$('[data-footer-group]');
  function syncFooter() {
    footerGroups.forEach((d) => {
      const summary = $('summary', d);
      if (desktop.matches) { d.open = true; summary.setAttribute('tabindex', '-1'); }
      else { summary.removeAttribute('tabindex'); }
    });
  }
  desktop.addEventListener('change', (e) => { if (!e.matches) footerGroups.forEach((d) => (d.open = false)); syncFooter(); });
  syncFooter();

  /* ---------- Formular-Hilfen ---------- */
  function formData(form) {
    const data = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') data[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; }
      else data[el.name] = el.value;
    }
    return data;
  }

  function showErrors(form, errors) {
    const summary = $('[data-error-summary]', form);
    $$('[data-error-for]', form).forEach((p) => { p.hidden = true; p.textContent = ''; });
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    const names = Object.keys(errors);
    if (!names.length) { summary.hidden = true; summary.innerHTML = ''; return; }

    const list = document.createElement('ul');
    let firstField = null;
    for (const name of names) {
      const fields = $$(`[name="${name}"]`, form);
      const field = fields[0];
      fields.forEach((f) => f.setAttribute('aria-invalid', 'true'));
      const p = $(`[data-error-for="${name}"]`, form);
      if (p) { p.textContent = errors[name]; p.hidden = false; }
      if (field && !firstField) firstField = field;
      if (field) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${field.id}`;
        a.textContent = errors[name];
        a.addEventListener('click', (e) => { e.preventDefault(); field.focus(); });
        li.append(a);
        list.append(li);
      }
    }
    summary.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = names.length === 1 ? 'Bitte korrigieren Sie 1 Angabe:' : `Bitte korrigieren Sie ${names.length} Angaben:`;
    summary.append(strong, list);
    summary.hidden = false;
    firstField?.focus();
  }

  function setLoading(form, loading, idleText) {
    const btn = $('[data-submit]', form);
    const label = $('[data-submit-label]', form);
    btn.disabled = loading;
    btn.setAttribute('aria-busy', String(loading));
    label.textContent = loading ? 'Wird gesendet …' : idleText;
    let spin = $('.spinner', btn);
    if (loading && !spin) { spin = document.createElement('span'); spin.className = 'spinner'; spin.setAttribute('aria-hidden', 'true'); btn.prepend(spin); }
    if (!loading && spin) spin.remove();
  }

  async function post(url, data) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), credentials: 'same-origin' });
    let body = {};
    try { body = await res.json(); } catch { /* leer */ }
    return { status: res.status, body };
  }

  const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[a-z]{2,}$/i;
  const todayIso = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  /* ---------- Anfrageformular ---------- */
  const inquiryForm = $('[data-inquiry-form]');
  if (inquiryForm) {
    const startedAt = Date.now();
    const status = $('[data-form-status]', inquiryForm);
    const success = $('[data-form-success]', inquiryForm);
    const idleText = $('[data-submit-label]', inquiryForm).textContent;
    const dateInput = $('[data-min-today]', inquiryForm);
    if (dateInput) dateInput.min = todayIso();

    // „Termin anfragen“ bei einer Leistung bzw. ein Rhythmus wählt die Option im Formular vor
    function preselect(name, value) {
      const radio = $(`input[name="${name}"][value="${CSS.escape(value)}"]`, inquiryForm);
      if (!radio) return;
      radio.checked = true;
      $$(`input[name="${name}"]`, inquiryForm).forEach((r) => r.removeAttribute('aria-invalid'));
      const err = $(`[data-error-for="${name}"]`, inquiryForm);
      if (err) err.hidden = true;
      updateSummary();
      setTimeout(() => radio.focus({ preventScroll: true }), reducedMotion.matches ? 0 : 600);
    }
    $$('[data-service-link]').forEach((a) => a.addEventListener('click', () => preselect('service', a.dataset.serviceLink)));
    $$('[data-frequency-link]').forEach((a) => a.addEventListener('click', () => preselect('frequency', a.dataset.frequencyLink)));

    // Schnellauswahl der nächsten Tage (setzt das normale Datumsfeld)
    const chipsWrap = $('[data-datechips]', inquiryForm);
    const chipsTrack = $('[data-datechips-track]', inquiryForm);
    const dateLabel = $('[data-date-label]', inquiryForm);
    const fmt = (opts) => new Intl.DateTimeFormat('de-AT', opts);
    const iso = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
    function syncChips() {
      if (!chipsTrack || !dateInput) return;
      $$('.datechip', chipsTrack).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.date === dateInput.value)));
    }
    if (chipsWrap && chipsTrack && dateInput) {
      const start = new Date(); start.setHours(12, 0, 0, 0);
      for (let i = 1; i <= 14; i++) {
        const d = new Date(start); d.setDate(start.getDate() + i);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'datechip'; b.dataset.date = iso(d);
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d));
        const parts = [
          ['datechip__wd', fmt({ weekday: 'short' }).format(d).replace('.', '')],
          ['datechip__d', String(d.getDate())],
          ['datechip__m', fmt({ month: 'short' }).format(d).replace('.', '')],
        ];
        for (const [cls, text] of parts) {
          const span = document.createElement('span');
          span.className = cls; span.textContent = text; span.setAttribute('aria-hidden', 'true');
          b.append(span);
        }
        b.addEventListener('click', () => {
          dateInput.value = dateInput.value === b.dataset.date ? '' : b.dataset.date;
          dateInput.removeAttribute('aria-invalid');
          syncChips(); updateSummary();
        });
        chipsTrack.append(b);
      }
      chipsWrap.hidden = false;
      if (dateLabel) dateLabel.textContent = 'Oder anderes Datum wählen';
      dateInput.addEventListener('change', () => { syncChips(); updateSummary(); });
    }

    // Zusammenfassung über dem Absende-Button
    const summary = $('[data-summary]', inquiryForm);
    const summaryText = $('[data-summary-text]', inquiryForm);
    const labelOf = (name) => { const r = $(`input[name="${name}"]:checked`, inquiryForm); return r ? $(`label[for="${r.id}"]`, inquiryForm)?.textContent.trim() : ''; };
    function updateSummary() {
      if (!summary) return;
      const parts = [labelOf('service')];
      if (!parts[0]) { summary.hidden = true; return; }
      parts.push(labelOf('frequency'));
      if (dateInput?.value) {
        const [y, m, d] = dateInput.value.split('-').map(Number);
        parts.push(fmt({ weekday: 'short', day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d, 12)));
      }
      const time = $('input[name="timeWindow"]:checked', inquiryForm);
      if (time && time.value !== 'egal') parts.push(labelOf('timeWindow'));
      summaryText.textContent = parts.filter(Boolean).join(' · ');
      summary.hidden = false;
    }
    inquiryForm.addEventListener('change', updateSummary);

    function validate(d) {
      const e = {};
      if (!d.service) e.service = 'Bitte wählen Sie eine Leistung aus.';
      if (d.date && d.date < todayIso()) e.date = 'Das Datum liegt in der Vergangenheit.';
      if (d.name.trim().length < 2) e.name = 'Bitte geben Sie Ihren Namen ein.';
      const digits = d.phone.replace(/\D/g, '');
      if (!d.phone.trim()) e.phone = 'Bitte geben Sie Ihre Telefonnummer ein.';
      else if (!/^[+0-9 ()/.-]+$/.test(d.phone.trim()) || digits.length < 6 || digits.length > 18) e.phone = 'Bitte geben Sie eine gültige Telefonnummer ein, z. B. +43 660 123 45 67.';
      if (!d.email.trim()) e.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
      else if (!EMAIL.test(d.email.trim())) e.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@beispiel.at.';
      if (!d.privacy) e.privacy = 'Bitte bestätigen Sie die Datenschutzhinweise.';
      return e;
    }

    let sending = false;
    inquiryForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (sending) return; // Mehrfaches Absenden verhindern
      status.textContent = ''; status.classList.remove('is-error');
      const data = formData(inquiryForm);
      const errors = validate(data);
      showErrors(inquiryForm, errors);
      if (Object.keys(errors).length) return;

      sending = true;
      setLoading(inquiryForm, true, idleText);
      try {
        const { status: code, body } = await post('/api/inquiries', { ...data, startedAt });
        if (code === 201 || code === 200) {
          inquiryForm.classList.add('is-sent');
          success.hidden = false;
          success.focus();
        } else if (code === 422 && body.fields) {
          showErrors(inquiryForm, body.fields);
        } else {
          status.textContent = body.error || 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns telefonisch.';
          status.classList.add('is-error');
        }
      } catch {
        status.textContent = 'Keine Verbindung zum Server. Bitte prüfen Sie Ihre Internetverbindung oder kontaktieren Sie uns telefonisch bzw. per WhatsApp.';
        status.classList.add('is-error');
      } finally {
        sending = false;
        setLoading(inquiryForm, false, idleText);
      }
    });

    $('[data-form-reset]', inquiryForm)?.addEventListener('click', () => {
      inquiryForm.reset();
      inquiryForm.classList.remove('is-sent');
      success.hidden = true;
      showErrors(inquiryForm, {});
      syncChips(); updateSummary();
      $('input[name="service"]', inquiryForm)?.focus();
    });

    // Fehlermarkierung entfernen, sobald korrigiert wird
    inquiryForm.addEventListener('input', (e) => {
      const el = e.target;
      if (el.getAttribute('aria-invalid') === 'true') {
        $$(`[name="${el.name}"]`, inquiryForm).forEach((f) => f.removeAttribute('aria-invalid'));
        const p = $(`[data-error-for="${el.name}"]`, inquiryForm);
        if (p) p.hidden = true;
      }
    });
  }

  /* ---------- Bewertungen ---------- */
  const reviewsWrap = $('[data-reviews]');
  const SERVICE_NAMES = Object.fromEntries($$('#f-service option[value]').filter((o) => o.value).map((o) => [o.value, o.textContent]));

  function starIcons(n) {
    const ns = 'http://www.w3.org/2000/svg';
    const wrap = document.createElement('div');
    wrap.className = 'review__stars';
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', `${n} von 5 Sternen`);
    for (let i = 1; i <= 5; i++) {
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', `icon${i <= n ? ' is-on' : ''}`);
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', 'm12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z');
      svg.append(path);
      wrap.append(svg);
    }
    return wrap;
  }

  async function loadReviews() {
    if (!reviewsWrap) return;
    try {
      const res = await fetch('/api/reviews', { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const { reviews = [] } = await res.json();
      if (!reviews.length) return; // ehrlicher Leerzustand bleibt sichtbar
      const list = $('[data-reviews-list]', reviewsWrap);
      list.innerHTML = '';
      for (const r of reviews) {
        const li = document.createElement('li');
        li.className = 'review';
        const quote = document.createElement('blockquote');
        quote.textContent = r.text;
        const meta = document.createElement('p');
        meta.className = 'review__meta';
        const name = document.createElement('strong');
        name.textContent = r.name;
        meta.append(name);
        const date = new Date(r.created_at).toLocaleDateString('de-AT', { month: 'long', year: 'numeric' });
        meta.append(` · ${r.service && SERVICE_NAMES[r.service] ? SERVICE_NAMES[r.service] + ' · ' : ''}${date}`);
        li.append(starIcons(r.rating), quote, meta);
        list.append(li);
      }
      $('[data-reviews-empty]', reviewsWrap).hidden = true;
      list.hidden = false;
    } catch { /* Leerzustand bleibt bestehen */ }
  }
  loadReviews();

  const dialog = $('[data-review-dialog]');
  const reviewForm = $('[data-review-form]');
  if (dialog && reviewForm) {
    let startedAt = 0;
    let opener = null;
    const idleText = $('[data-submit-label]', reviewForm).textContent;
    const status = $('[data-form-status]', reviewForm);

    $('[data-review-open]').addEventListener('click', (e) => {
      opener = e.currentTarget;
      startedAt = Date.now();
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
      $('#rv-name').focus();
    });
    const close = () => { dialog.close?.(); opener?.focus(); };
    $('[data-review-close]').addEventListener('click', close);
    dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); }); // Klick auf Hintergrund
    dialog.addEventListener('close', () => opener?.focus());

    let sending = false;
    reviewForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (sending) return;
      status.textContent = ''; status.classList.remove('is-error');
      const d = formData(reviewForm);
      const e = {};
      if (d.name.trim().length < 2) e.name = 'Bitte geben Sie einen Namen oder Ihre Initialen ein.';
      if (!d.rating) e.rating = 'Bitte wählen Sie eine Bewertung von 1 bis 5 Sternen.';
      if (d.text.trim().length < 20) e.text = 'Bitte schreiben Sie mindestens 20 Zeichen.';
      if (!d.consent) e.consent = 'Bitte stimmen Sie der Veröffentlichung nach Prüfung zu.';
      showErrors(reviewForm, e);
      if (Object.keys(e).length) return;

      sending = true;
      setLoading(reviewForm, true, idleText);
      try {
        const { status: code, body } = await post('/api/reviews', { ...d, rating: Number(d.rating), startedAt });
        if (code === 201 || code === 200) {
          reviewForm.reset();
          reviewForm.classList.add('is-sent');
          const done = $('[data-form-success]', reviewForm);
          done.hidden = false;
          done.focus();
        } else if (code === 422 && body.fields) showErrors(reviewForm, body.fields);
        else { status.textContent = body.error || 'Die Bewertung konnte nicht gesendet werden.'; status.classList.add('is-error'); }
      } catch {
        status.textContent = 'Keine Verbindung zum Server. Bitte versuchen Sie es später erneut.';
        status.classList.add('is-error');
      } finally {
        sending = false;
        setLoading(reviewForm, false, idleText);
      }
    });
    $('[data-review-close-done]', reviewForm).addEventListener('click', close);
    dialog.addEventListener('close', () => {
      reviewForm.classList.remove('is-sent');
      $('[data-form-success]', reviewForm).hidden = true;
    });
  }

  onScroll();
})();
