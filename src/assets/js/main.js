/* Dreck Weg – Interaktionen (ohne externe Bibliotheken). Jede Funktion prüft selbst, ob ihre Elemente vorhanden sind. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 767px)');
  const wideNav = window.matchMedia('(min-width: 1200px)');
  const behavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

  /* ---------- Header: mobiles Menü ---------- */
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
    document.body.classList.toggle('menu-open', open);
    if (open) $('a', menu)?.focus();
    else if (focusToggle) toggle.focus();
  }
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  wideNav.addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Header: Dropdown „Leistungen“ ---------- */
  const drops = $$('[data-dropdown]');
  function setDrop(drop, open) {
    drop.classList.toggle('is-open', open);
    $('[data-dropdown-toggle]', drop)?.setAttribute('aria-expanded', String(open));
  }
  drops.forEach((drop) => {
    const btn = $('[data-dropdown-toggle]', drop);
    let closeTimer;
    btn?.addEventListener('click', () => setDrop(drop, !drop.classList.contains('is-open')));
    // Maus: öffnen beim Überfahren, verzögert schließen
    drop.addEventListener('mouseenter', () => { clearTimeout(closeTimer); setDrop(drop, true); });
    drop.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => setDrop(drop, false), 160); });
    drop.addEventListener('focusout', (e) => { if (!drop.contains(e.relatedTarget)) setDrop(drop, false); });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (toggle?.getAttribute('aria-expanded') === 'true') setMenu(false, { focusToggle: true });
    drops.forEach((d) => { if (d.classList.contains('is-open')) { setDrop(d, false); $('[data-dropdown-toggle]', d)?.focus(); } });
  });
  document.addEventListener('click', (e) => {
    if (toggle?.getAttribute('aria-expanded') === 'true' && header && !header.contains(e.target)) setMenu(false);
    drops.forEach((d) => { if (!d.contains(e.target)) setDrop(d, false); });
  });

  /* ---------- Footer: Spalten auf dem Handy aufklappbar ---------- */
  const folds = $$('[data-fold]');
  function setupFolds() {
    folds.forEach((col) => {
      const btn = $('[data-fold-toggle]', col);
      if (!btn) return;
      if (mobile.matches) {
        btn.disabled = false;
        btn.setAttribute('aria-expanded', String(col.classList.contains('is-open')));
      } else {
        // Ab Tablet sind alle Spalten offen; der Titel ist dann nur eine Überschrift.
        btn.disabled = true;
        btn.removeAttribute('aria-expanded');
      }
    });
  }
  folds.forEach((col) => {
    $('[data-fold-toggle]', col)?.addEventListener('click', (e) => {
      const open = !col.classList.contains('is-open');
      col.classList.toggle('is-open', open);
      e.currentTarget.setAttribute('aria-expanded', String(open));
    });
  });
  setupFolds();
  mobile.addEventListener('change', setupFolds);

  /* ---------- Scroll: Header-Schatten, Nach-oben-Button, Parallax ---------- */
  const toTop = $('[data-to-top]');
  if (toTop) toTop.hidden = false;
  const parallaxEls = $$('[data-parallax]');
  const parallaxActive = () => !reducedMotion.matches && !mobile.matches;
  function updateParallax() {
    const active = parallaxActive();
    const vh = window.innerHeight;
    for (const el of parallaxEls) {
      if (!active) { el.style.transform = ''; continue; }
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) continue;
      const speed = parseFloat(el.dataset.parallax) || 0.08;
      const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  }
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    toTop?.classList.toggle('is-visible', y > window.innerHeight * 0.7);
    if (parallaxEls.length) updateParallax();
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  [reducedMotion, mobile].forEach((mq) => mq.addEventListener('change', updateParallax));
  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: behavior() });
    $('#main')?.focus?.({ preventScroll: true });
  });

  /* ---------- Einblenden beim Scrollen ---------- */
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-visible'));

  /* ---------- Leistungskarten: horizontal wischbar mit Pfeilen und Punkten ---------- */
  $$('[data-carousel]').forEach((carousel) => {
    const track = $('[data-track]', carousel);
    const items = Array.from(track.children);
    const dots = $$('.dots__dot', carousel);
    const prev = $('[data-prev]', carousel);
    const next = $('[data-next]', carousel);
    const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
    function update() {
      const max = track.scrollWidth - track.clientWidth;
      const idx = max <= 4 ? 0 : Math.round(track.scrollLeft / step());
      const last = track.scrollLeft >= max - 4;
      dots.forEach((d, i) => d.toggleAttribute('data-active', last ? i === dots.length - 1 : i === idx));
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = last;
    }
    prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: behavior() }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: behavior() }));
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Vorher-Nachher-Regler ---------- */
  $$('[data-ba]').forEach((ba) => {
    const stage = $('.ba__stage', ba);
    const range = $('[data-ba-range]', ba);
    const set = () => stage.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', set);
    set();
  });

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

  /* ---------- Anfrageformular (Kurz- und Vollform) ---------- */
  $$('[data-inquiry-form]').forEach((form) => {
    const startedAt = Date.now();
    const status = $('[data-form-status]', form);
    const success = $('[data-form-success]', form);
    const idleText = $('[data-submit-label]', form).textContent;
    const dateInput = $('[data-min-today]', form);
    if (dateInput) dateInput.min = todayIso();

    // Vorauswahl über die Adresse, z. B. /anfrage/?leistung=fenster&rhythmus=monatlich
    const params = new URLSearchParams(window.location.search);
    const preset = (name, value) => {
      const el = form.elements[name];
      if (!el || !value) return;
      if ([...el.options].some((o) => o.value === value)) el.value = value;
    };
    preset('service', params.get('leistung'));
    preset('frequency', params.get('rhythmus'));

    // Zeichenzähler
    const counted = $('[data-count]', form);
    const countValue = $('[data-count-value]', form);
    const updateCount = () => { if (counted && countValue) countValue.textContent = String(counted.value.length); };
    counted?.addEventListener('input', updateCount);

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
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (sending) return; // Mehrfaches Absenden verhindern
      status.textContent = ''; status.classList.remove('is-error');
      const data = formData(form);
      const errors = validate(data);
      showErrors(form, errors);
      if (Object.keys(errors).length) return;

      sending = true;
      setLoading(form, true, idleText);
      try {
        const { status: code, body } = await post('/api/inquiries', { ...data, startedAt });
        if (code === 201 || code === 200) {
          form.classList.add('is-sent');
          success.hidden = false;
          success.focus();
        } else if (code === 422 && body.fields) {
          showErrors(form, body.fields);
        } else {
          status.textContent = body.error || 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns telefonisch.';
          status.classList.add('is-error');
        }
      } catch {
        status.textContent = 'Keine Verbindung zum Server. Bitte prüfen Sie Ihre Internetverbindung oder kontaktieren Sie uns telefonisch bzw. per WhatsApp.';
        status.classList.add('is-error');
      } finally {
        sending = false;
        setLoading(form, false, idleText);
      }
    });

    $('[data-form-reset]', form)?.addEventListener('click', () => {
      form.reset();
      form.classList.remove('is-sent');
      success.hidden = true;
      showErrors(form, {});
      updateCount();
      form.elements.name?.focus();
    });

    // Fehlermarkierung entfernen, sobald korrigiert wird
    const clear = (e) => {
      const el = e.target;
      if (el.getAttribute('aria-invalid') === 'true') {
        $$(`[name="${el.name}"]`, form).forEach((f) => f.removeAttribute('aria-invalid'));
        const p = $(`[data-error-for="${el.name}"]`, form);
        if (p) p.hidden = true;
      }
    };
    form.addEventListener('input', clear);
    form.addEventListener('change', clear);
  });

  /* ---------- Bewertungen: nur echte, freigegebene ---------- */
  const reviewsWrap = $('[data-reviews]');
  const SERVICE_NAMES = Object.fromEntries($$('[data-service-names] option').filter((o) => o.value).map((o) => [o.value, o.textContent]));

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

  // Bewertungen seitlich durchblättern: Pfeile und Punkte, eine „Seite“ = so viele Spalten, wie sichtbar sind
  // (Handy 1 Bewertung, Tablet bis 4, Desktop bis 6 – siehe CSS).
  function setupReviewSlider(list) {
    const controls = $('[data-reviews-controls]', reviewsWrap);
    if (!controls) return;
    const dotsWrap = $('[data-reviews-dots]', controls);
    const prev = $('[data-reviews-prev]', controls);
    const next = $('[data-reviews-next]', controls);
    const items = Array.from(list.children);
    list.classList.toggle('is-multi', items.length > 3);

    const metrics = () => {
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const colW = items[0].getBoundingClientRect().width;
      const visible = Math.max(1, Math.round((list.clientWidth + gap) / (colW + gap)));
      const rows = items.filter((it) => it.offsetLeft === items[0].offsetLeft).length;
      const pages = Math.max(1, Math.ceil(Math.ceil(items.length / rows) / visible));
      return { step: visible * (colW + gap), pages };
    };
    const goTo = (page) => list.scrollTo({ left: page * metrics().step, behavior: behavior() });

    let pageCount = 0;
    const update = () => {
      const { step, pages } = metrics();
      const useCounter = pages > 8; // bei vielen Seiten „3 / 12“ statt zu vieler Punkte
      if (pages !== pageCount) {
        pageCount = pages;
        dotsWrap.classList.toggle('reviews__dots--count', useCounter);
        if (useCounter) dotsWrap.replaceChildren();
        else dotsWrap.replaceChildren(...Array.from({ length: pages }, (_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'dots__dot';
          dot.setAttribute('aria-label', `Bewertungen, Seite ${i + 1} von ${pages}`);
          dot.addEventListener('click', () => goTo(i));
          return dot;
        }));
      }
      controls.hidden = pages < 2;
      const max = list.scrollWidth - list.clientWidth;
      const idx = list.scrollLeft >= max - 4 ? pages - 1 : Math.round(list.scrollLeft / step);
      if (useCounter) dotsWrap.textContent = `${idx + 1} / ${pages}`;
      Array.from(dotsWrap.children).forEach((d, i) => { d.toggleAttribute('data-active', i === idx); d.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
      prev.disabled = list.scrollLeft <= 4;
      next.disabled = list.scrollLeft >= max - 4;
    };
    prev.addEventListener('click', () => list.scrollBy({ left: -metrics().step, behavior: behavior() }));
    next.addEventListener('click', () => list.scrollBy({ left: metrics().step, behavior: behavior() }));
    let raf = 0;
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    list.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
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
      for (const r of reviews.slice(0, 30)) { // höchstens 30 neueste, je Ansicht max. 6
        const li = document.createElement('li');
        li.className = 'review';
        const quote = document.createElement('blockquote');
        quote.textContent = `„${r.text}“`;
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
      setupReviewSlider(list);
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

    $$('[data-review-open]').forEach((btn) => btn.addEventListener('click', (e) => {
      opener = e.currentTarget;
      startedAt = Date.now();
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
      $('#rv-name').focus();
    }));
    const close = () => { dialog.close?.(); opener?.focus(); };
    $('[data-review-close]', dialog).addEventListener('click', close);
    dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); }); // Klick auf Hintergrund
    dialog.addEventListener('close', () => {
      opener?.focus();
      reviewForm.classList.remove('is-sent');
      $('[data-form-success]', reviewForm).hidden = true;
    });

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
  }

  onScroll();
})();
