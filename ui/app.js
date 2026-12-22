/* App shell: routing, navigation, event handling and the stamp flow. */
(function (root) {
  'use strict';
  const doc = root.document;
  const I = root.KB_I18N, { t } = I;
  const { esc, tx, icon } = root.KB_UI;
  const V = root.KB_VIEWS, R = root.KB_RULES, S = root.KB_STORE, D = root.KB_DATA;
  const hooks = root.AI_HEART_HOOKS;
  const react = R.createReactions(() => root.AI_HEART_EVENTS);
  const app = doc.getElementById('app'), nav = doc.getElementById('nav'), header = doc.getElementById('top');

  /* ---------- Routing ---------- */
  function parse() {
    const raw = (root.location.hash || '#/').slice(1);
    const [path, qs] = raw.split('?');
    let parts;
    try { parts = path.split('/').filter(Boolean).map(decodeURIComponent); }
    catch (_) { return { name: 'notFound', arg: '', query: {} }; }
    const query = {};
    new URLSearchParams(qs || '').forEach((v, k) => { query[k] = v; });
    return { name: parts[0] || 'home', arg: parts[1] || '', query };
  }
  const TABS = [['home', '#/', 'home'], ['map', '#/map', 'map'], ['stamps', '#/stamps', 'stamp'], ['learn', '#/learn', 'learn'], ['book', '#/book', 'book']];
  const tabOf = route => route.name === 'book' && route.arg === 'badges' ? 'stamps' :
    ({ pref: 'map', region: 'map', edit: 'book', record: 'book', lesson: 'learn' })[route.name] || route.name;

  function baseView(route) {
    switch (route.name) {
      case 'home': return V.home();
      case 'region': return V.region(route.arg);
      case 'stamps': return V.stamps();
      case 'map': return V.map();
      case 'pref': return V.pref(route.arg);
      case 'record': return V.record(route.query, null);
      case 'edit': return V.record({}, route.arg);
      case 'book': return V.book(route.arg);
      case 'learn': return V.learn();
      case 'lesson': return V.lesson(Number(route.arg));
      case 'settings': return V.settings();
      default: return V.notFound();
    }
  }

  function chrome(route) {
    const active = tabOf(route), canOpen = S.get().ageOk !== false;
    header.querySelector('.brand').setAttribute('aria-label', t('app.title'));
    doc.getElementById('tools').innerHTML = (canOpen ? '<a class="btn primary add" href="#/record">' + icon('plus') + tx('nav.record') + '</a>' : '') +
      '<a class="settings" href="#/settings" aria-label="' + tx('nav.settings') + '">' + icon('settings') + '</a>';
    nav.innerHTML = TABS.filter(([id]) => canOpen || id !== 'book').map(([id, href, ic]) =>
      '<a href="' + href + '"' + (active === id ? ' aria-current="page"' : '') + '>' + icon(ic) + '<span>' + tx('nav.' + id) + '</span></a>').join('');
    app.dataset.view = route.name;
    nav.setAttribute('aria-label', t('app.title'));
    doc.body.classList.toggle('story-mode', route.name === 'lesson');
    doc.title = t('app.title') + '｜' + t('app.tagline');
  }

  let weekTimer;
  function schedulePick() {
    clearTimeout(weekTimer);
    const el = app.querySelector('.weekly[data-next]');
    if (el) weekTimer = setTimeout(() => render({ keepScroll: true }), Math.max(0, Number(el.dataset.next) - Date.now()));
  }
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) schedulePick(); });
  let lastKey = '';
  let playCounted = false;
  function render({ keepScroll = false } = {}) {
    const route = parse();
    if (route.name !== 'lesson') V.lessonState.i = -1;
    if (route.name !== 'book') clearTimeout(dbTimer);
    if (route.name !== 'record' && route.name !== 'edit') clearTimeout(brandDbTimer);
    const key = route.name + '/' + route.arg + '?' + JSON.stringify(route.query);
    const y = root.scrollY;
    chrome(route);
    app.innerHTML = hooks.invoke('view', baseView, route);
    // Count only the first play in this page, without cookies, paths or save data.
    if (!playCounted && ['map', 'learn', 'stamps', 'book'].includes(tabOf(route)) && root.location?.origin === 'https://nihonshu-xi.vercel.app') {
      playCounted = true;
      root.fetch?.('https://kagilegames.vercel.app/api/plays', {
        method: 'POST', credentials: 'omit', referrerPolicy: 'origin', keepalive: true
      }).catch(() => {});
    }
    if (key !== lastKey && !keepScroll) { root.scrollTo(0, 0); if (route.name !== 'home') { const h = app.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } } }
    else root.scrollTo(0, y);
    lastKey = key;
    schedulePick();
    if (doc.getElementById('brandDbResults') && V.getDraft()?.search) searchBrandDb();
    if (route.name === 'settings') showCloudStatus();
    if (S.get().ageOk === true && route.name === 'book' && route.arg === 'db') searchDb();
    if (S.get().ageOk === true && route.name === 'pref') searchPrefDb(route.arg);
  }

  /* ---------- Shared sake database ---------- */
  // Runs the search for the current query and area unless it already ran; more=true loads the next page.
  let dbSeq = 0, dbTimer = null;
  function areaPrefs(area) {
    if (!area) return null;
    return area.startsWith('region:') ? R.prefsOf(area.slice(7)) : [area];
  }
  function drawDb() { const box = doc.getElementById('dbList'); if (box) box.innerHTML = V.dbList(); }
  function searchPrefDb(pref) {
    const C = root.KB_CLOUD, st = V.prefDb;
    if (!C || !C.enabled) return;
    const draw = () => { const box = doc.getElementById('prefDb'); if (box) box.innerHTML = V.prefDbList(); };
    if (st.pref === pref && st.status === 'done') { draw(); return; }
    st.pref = pref; st.rows = []; st.status = 'loading'; draw();
    C.searchBrands({ prefs: [pref], limit: 12 }).then(({ rows, count }) => {
      if (st.pref !== pref) return;
      st.rows = rows; st.count = count; st.status = 'done'; draw();
    }, () => { if (st.pref !== pref) return; st.status = 'error'; draw(); });
  }
  function searchDb({ more = false, force = false } = {}) {
    const C = root.KB_CLOUD, st = V.dbState;
    if (!C || !C.enabled) return;
    if (S.get().ageOk !== true) return;
    const key = st.q.trim() + '|' + st.area;
    if (!more && !force && key === st.key && st.status !== 'error') return;
    const seq = ++dbSeq, offset = more ? st.rows.length : 0;
    if (!more) { st.key = key; st.rows = []; st.count = 0; }
    st.status = 'loading';
    drawDb();
    C.searchBrands({ q: st.q, prefs: areaPrefs(st.area), offset, offline: more && st.offline }).then(({ rows, count, offline }) => {
      if (seq !== dbSeq) return;
      st.offline = offline;
      st.rows = more ? st.rows.concat(rows) : rows;
      st.count = count;
      st.status = 'done';
      drawDb();
    }, () => {
      if (seq !== dbSeq) return;
      st.status = 'error';
      drawDb();
    });
  }

  // Supabase connection status on the settings screen (game/cloud.js).
  function showCloudStatus() {
    const C = root.KB_CLOUD;
    if (!C?.onlineCatalog) return;
    C.check().then(state => { const el = app.querySelector('[data-cloud-status]'); if (el) el.textContent = t('settings.cloud.' + state); });
  }

  /* ---------- Feedback ---------- */
  function toast(msg) {
    const el = doc.createElement('div');
    el.className = 'kb-toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    doc.body.appendChild(el);
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 3200);
  }
  function showModal(html) {
    closeModal();
    const wrap = doc.createElement('div');
    wrap.innerHTML = html;
    const modal = wrap.firstElementChild;
    doc.body.appendChild(modal);
    doc.body.classList.add('kb-modal-open');
    const btn = modal.querySelector('.btn.primary');
    if (btn) btn.focus();
  }
  function closeModal() {
    const m = doc.querySelector('.kb-modal');
    if (m?.classList.contains('kb-share-sheet')) {
      m.querySelector('[data-share="close"]').click();
      return;
    }
    if (m) {
      m.remove();
      app.querySelector('.reading + .btn')?.focus({ preventScroll: true });
    }
    doc.body.classList.remove('kb-modal-open');
  }

  /* ---------- Record form ---------- */
  function syncField(el, live = false) {
    const d = V.getDraft();
    if (!d || !el.name) return;
    if (el.type === 'radio' && !el.checked) return;
    if (el.name.startsWith('taste.')) { d.taste[el.name.slice(6)] = Number(el.value); el.setAttribute('aria-valuetext', el.value); }
    else if (el.name === 'rating') d.rating = Number(el.value);
    else if (el.name in d) d[el.name] = el.value;
    if (live && ['name', 'bottle', 'pref'].includes(el.name)) {
      const preview = doc.getElementById('bottlePreview');
      if (preview) preview.innerHTML = root.KB_UI.bottleFor(d);
    }
    if (el.name === 'search' && live) { drawBrandDb(); clearTimeout(brandDbTimer); brandDbTimer = setTimeout(searchBrandDb, 300); }
  }
  // Brand search on the record form also looks in the shared database.
  let brandDbTimer = null, brandDbSeq = 0;
  function drawBrandDb() { const box = doc.getElementById('brandDbResults'); if (box) box.innerHTML = V.brandDbResults(); }
  function searchBrandDb() {
    const C = root.KB_CLOUD, d = V.getDraft(), st = V.brandDb;
    if (!C || !C.enabled || !d) return;
    if (S.get().ageOk !== true) return;
    const q = d.search.trim();
    if (!q) { brandDbSeq++; st.q = ''; st.rows = []; st.status = 'idle'; drawBrandDb(); return; }
    if (q === st.q && st.status === 'done') { drawBrandDb(); return; }
    const seq = ++brandDbSeq;
    st.q = q; st.status = 'loading'; drawBrandDb();
    C.searchBrands({ q, limit: 20 }).then(({ rows, count }) => {
      if (seq !== brandDbSeq) return;
      st.rows = rows; st.count = count; st.status = 'done'; drawBrandDb();
    }, () => { if (seq !== brandDbSeq) return; st.status = 'error'; drawBrandDb(); });
  }
  function redrawBrandStep() {
    const box = doc.getElementById('brandStep');
    if (box) box.innerHTML = V.brandStep();
    const first = box && box.querySelector('input,select,button');
    if (first) first.focus();
  }
  function submitRecord(form) {
    if (S.get().ageOk !== true) { render(); return; }
    const d = V.getDraft(), err = doc.getElementById('formError');
    if (!d || !err) return;
    if (!d.editId && S.get().records.length >= R.LIMITS.records) { err.textContent = t('record.error.limit', R.LIMITS.records); err.hidden = false; return; }
    for (const el of form.elements) if (el.name) syncField(el);
    const input = { bottle: d.bottle, brand: d.brand, name: d.custom ? d.name : null, pref: d.brand ? null : d.pref, grade: d.grade, date: d.date, place: d.place, taste: d.taste, rating: d.rating, memo: d.memo };
    const rec = (d.brand || (d.custom && d.name.trim() && d.pref)) ? R.makeRecord(input, d.editId || S.newId()) : null;
    if (!rec) { err.textContent = t('record.error.brand'); err.hidden = false; err.scrollIntoView({ block: 'center' }); return; }
    if (d.date > form.querySelector('[name=date]').max) { err.textContent = t('record.error.date'); err.hidden = false; return; }
    if (d.editId) {
      S.update(s => { s.records = s.records.map(r => (r.id === rec.id ? rec : r)); }, 'edit');
      V.resetDraft();
      toast(t(S.storageOk() ? 'record.saved' : 'settings.storage.error'));
      root.location.hash = '#/book';
      return;
    }
    S.update(s => { s.records.push(rec); }, 'record');
    V.resetDraft();
    toast(t(S.storageOk() ? 'record.saved' : 'settings.storage.error'));
    root.location.hash = '#/book';
  }

  /* ---------- Data ---------- */
  async function exportData() {
    const blob = new Blob([S.exportText()], { type: 'application/json' });
    if (root.KB_PLATFORM?.native) {
      try { await root.KB_PLATFORM.shareFile({ filename: 'sakagura-kiko-backup.json', blob, title: t('settings.export') }); }
      catch (_) { toast(t('settings.export.error')); }
      return;
    }
    const a = doc.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sakagura-kiko-' + new Date().toISOString().slice(0, 10) + '.json';
    doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const n = S.importText(String(reader.result));
      toast(n === null ? t('settings.import.error') : S.storageOk() ? t('settings.import.done', n) : t('settings.storage.error'));
      render({ keepScroll: true });
    };
    reader.onerror = () => toast(t('settings.import.error'));
    reader.readAsText(file);
  }

  /* ---------- Events ---------- */
  const actions = {
    explore: el => {
      const id = el.dataset.id, before = S.snapshot();
      if (!R.addExploration(before, id)) return;
      // Calculate the achieved titles and save once; journal entries are not involved.
      const previous = S.snapshot();
      const badges = R.newBadges(previous, before);
      S.update(s => { R.addExploration(s, id); s.badgesSeen = [...new Set([...s.badgesSeen, ...badges])]; }, 'explore');
      if (S.storageOk()) showModal(hooks.invoke('stamp', r => V.stampModal(r), { reaction: react(previous, S.get(), id), badges }));
    },
    purge: async () => {
      if (root.confirm(t('settings.purge.confirm'))) {
        const ok = S.purge();
        V.resetDraft();
        const durable = await root.KB_PLATFORM?.flush();
        toast(t(ok && durable !== false ? 'settings.purge.done' : 'settings.storage.error'));
      }
    },
    age: el => S.update(s => { s.ageOk = el.dataset.value === 'yes'; }, 'age'),
    'age-reset': () => { V.resetDraft(); S.update(s => { s.ageOk = null; }, 'age'); },
    'pick-brand': el => { const d = V.getDraft(); d.brand = el.dataset.id; d.custom = false; redrawBrandStep(); },
    'pick-db': el => { const d = V.getDraft(); d.brand = null; d.custom = true; d.name = el.dataset.name; d.pref = el.dataset.pref; redrawBrandStep(); },
    unpick: () => { const d = V.getDraft(); d.brand = null; redrawBrandStep(); },
    custom: () => { const d = V.getDraft(); if (!d.name) d.name = d.search.trim().slice(0, R.LIMITS.name); d.custom = true; d.brand = null; redrawBrandStep(); },
    uncustom: () => { const d = V.getDraft(); d.custom = false; redrawBrandStep(); searchBrandDb(); },
    'delete-record': el => {
      if (S.get().ageOk !== true) return;
      if (!root.confirm(t('record.delete.confirm'))) return;
      const id = el.dataset.id;
      S.update(s => { s.records = s.records.filter(r => r.id !== id); }, 'delete');
      V.resetDraft();
      root.location.hash = '#/book';
    },
    'lesson-step': el => {
      V.lessonState.step = Number(el.dataset.step);
      V.lessonState.picked = -1;
      render();
      root.scrollTo(0,0);
      app.querySelector('.study-content')?.focus({ preventScroll: true });
    },
    diagram: el => {
      V.lessonState.figure = Number(el.dataset.figure);
      const explorer = app.querySelector('.explorer');
      explorer.innerHTML = root.KB_STUDY.explore();
      explorer.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    },
    choice: el => {
      if (!V.choose(el.dataset.id, el.dataset.turn)) return;
      render({ keepScroll: true });
      const result = app.querySelector('.feedback');
      result?.focus({ preventScroll: true });
      result?.scrollIntoView({block: 'nearest'});
    },
    theme: el => {
      root.KB_THEME.set(el.dataset.id);
      app.querySelectorAll('[data-action=theme]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.id === root.KB_THEME.mode));
    },
    lang: el => { if (I.set(el.dataset.id)) render({ keepScroll: true }); },
    export: exportData,
    undo: () => { toast(S.undo() ? t('settings.undo.done') : t('settings.undo.none')); render({ keepScroll: true }); },
    reset: () => { if (root.confirm(t('settings.reset.confirm'))) { V.resetDraft(); S.reset(); toast(t('settings.reset.done')); render({ keepScroll: true }); } },
    'close-modal': () => closeModal(),
    share: el => {
      const rec = el.dataset.id ? S.get().records.find(r => r.id === el.dataset.id) : null;
      closeModal();
      root.KB_SHARE.share(el.dataset.kind || 'map', rec);
    },
    'db-more': () => searchDb({ more: true }),
    'db-pref': el => { V.dbState.q = ''; V.dbState.area = el.dataset.id; },
    'db-retry': () => searchDb({ force: true })
  };

  doc.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el || el.tagName === 'INPUT') return;
    const fn = actions[el.dataset.action];
    if (!fn) return;
    if (el.tagName !== 'A') e.preventDefault();
    fn(el);
  });
  doc.addEventListener('input', e => {
    const el = e.target;
    if (el.closest('#recordForm')) syncField(el, true);
    if (el.dataset.db) {
      V.dbState[el.dataset.db] = el.value;
      clearTimeout(dbTimer);
      dbTimer = setTimeout(searchDb, el.tagName === 'SELECT' ? 0 : 300);
    }
  });
  doc.addEventListener('change', e => {
    const el = e.target;
    if (el.closest('#recordForm')) syncField(el);
    if (el.dataset.action === 'import' && el.files && el.files[0]) { importData(el.files[0]); el.value = ''; }
  });
  doc.addEventListener('submit', e => {
    if (e.target.id === 'recordForm') { e.preventDefault(); submitRecord(e.target); }
  });
  doc.addEventListener('keydown', e => {
    const modal = doc.querySelector('.kb-modal');
    if (!modal) return;
    if (e.key === 'Escape') closeModal();
    if (e.key !== 'Tab') return;
    const buttons = [...modal.querySelectorAll('button, a')];
    const first = buttons[0], last = buttons.at(-1);
    if (doc.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });
  // Missing character art falls back to the stand image, then to a monogram.
  doc.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.char) return;
    const fb = D.catalog.characters[img.dataset.char].fallback;
    if (fb && !img.src.endsWith(fb)) { img.src = fb; return; }
    const span = doc.createElement('span');
    span.className = 'kb-monogram ' + img.className.replace('kb-char', '');
    span.textContent = (img.alt || '?').slice(0, 1);
    span.setAttribute('role', 'img'); span.setAttribute('aria-label', img.alt);
    img.replaceWith(span);
  }, true);

  root.addEventListener('hashchange', () => {
    closeModal();
    render();
  });

  /* ---------- Boot ---------- */
  async function boot() {
    const P = root.KB_PLATFORM;
    try { await P?.prepare(); } catch (_) {
      app.innerHTML = '<p role="alert" class="empty">' + tx('settings.storage.error') + '</p>';
      return; // Never overwrite an unreadable native save.
    }
    I.reload();
    const launch = doc.getElementById('launch');
    if (launch) launch.lang = I.lang;
    S.boot();
    S.subscribe(() => {
      render({ keepScroll: true });
      if (!S.storageOk()) toast(t('settings.storage.error'));
      P?.flush().then(ok => { if (!ok) toast(t('settings.storage.error')); });
    });
    render();
    if (!S.storageOk()) toast(t('settings.storage.error'));
    P?.onLifecycle({
      background: () => P.flush(),
      back: ({ canGoBack } = {}) => {
        if (doc.querySelector('.kb-modal')) closeModal();
        else if (canGoBack && parse().name !== 'home') root.history.back();
        else if (parse().name !== 'home') root.location.hash = '#/';
        else root.Capacitor?.Plugins?.App?.exitApp().catch(() => {});
      }
    });
    if (!P?.native && 'serviceWorker' in root.navigator && (root.location.protocol === 'https:' || root.location.hostname === 'localhost')) {
      const register = () => root.navigator.serviceWorker.register('sw.js').catch(() => {});
      if (doc.readyState === 'complete') register(); else root.addEventListener('load', register, { once: true });
    }
  }
  root.KB_APP = Object.freeze({ render, toast });
  boot();
})(window);
