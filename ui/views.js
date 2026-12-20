/* Screens. Each view returns HTML for #app; app.js owns routing and event handling. */
(function (root) {
  'use strict';
  const { t } = root.KB_I18N;
  const { esc, tx, charImg, icon, seal, stars, tasteBars, japanMap, brandLabel, bottleFor, heading } = root.KB_UI;
  const D = root.KB_DATA, R = root.KB_RULES, S = root.KB_STORE;
  const CHARS = Object.keys(D.catalog.characters);

  const daySeed = () => Math.floor(Date.now() / 86400000);
  const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const prefName = id => t('pref.' + id + '.name');
  const sortedRecords = s => [...s.records].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  const fmtDate = iso => { try { return new Date(iso + 'T00:00:00').toLocaleDateString(root.KB_I18N.lang, { year: 'numeric', month: 'short', day: 'numeric' }); } catch (_) { return iso; } };

  function badgeText(id) {
    if (id.startsWith('region-')) {
      const region = id.slice(7);
      const name = t('region.' + region + '.name');
      return { name: t('badge.region.name', name), desc: t('badge.region.desc', name, R.prefsOf(region).length) };
    }
    return { name: t('badge.' + id + '.name'), desc: t('badge.' + id + '.desc') };
  }

  function ageGate() {
    return '<section class="panel kb-gate">' + art('flask') + '<h3>' + tx('age.title') + '</h3><p>' + tx('age.body') + '</p>' +
      '<div class="row"><button class="btn primary" data-action="age" data-value="yes">' + tx('age.yes') + '</button>' +
      '<button class="btn secondary" data-action="age" data-value="no">' + tx('age.no') + '</button></div>' +
      '<p class="note">' + tx('drink.note') + '</p></section>';
  }
  function minorNotice() {
    return '<section class="panel kb-gate"><p>' + tx('age.minor') + '</p><div class="row"><a class="btn primary" href="#/learn">' + tx('home.learn') + '</a>' +
      '<button class="btn secondary" data-action="age-reset">' + tx('age.change') + '</button></div></section>';
  }

  const art = (id, cls = '') => '<img class="' + cls + '" src="assets/journey/' + id + '.webp" alt="">';
  const back = (href, text) => '<a class="kb-back" href="' + href + '">' + icon('back') + text + '</a>';
  const share = () => '<button class="btn" data-action="share" data-kind="map">' + icon('share') + tx('share.button') + '</button>';
  const meter = (n, total) => '<div class="meter"><i style="width:' + (n / total * 100) + '%"></i></div>';
  const regionName = id => tx('region.' + id + '.name');

  function home() {
    const s = S.get(), count = R.stampedPrefs(s).size;
    const shortcuts = [
      ['stamps', '#/stamps', tx('stamps.title'), tx('home.progress', count), meter(count, 47)],
      ['vat', '#/learn', tx('home.learn'), tx('home.learn.progress', s.lessons.length, D.catalog.lessons.length), meter(s.lessons.length, D.catalog.lessons.length)],
      s.ageOk === false
        ? ['kura', '#/book/badges', tx('home.badges'), tx('book.count', R.earnedBadges(s).length)]
        : ['flask', '#/book', tx('book.title'), s.ageOk ? tx('journal.total', s.records.length) : tx('journal.hint')]
    ];
    return '<section class="cover"><picture><source media="(max-width:620px)" srcset="assets/journey/morning.webp">' + art('dawn') + '</picture><div class="cover-copy">' +
      '<h1>' + tx('cover.line1') + '<br>' + tx('cover.line2') + '</h1>' +
      '<p>' + tx('cover.body') + '</p><a class="btn primary" href="#/map">' + icon('map') + tx('home.cta.map') + icon('arrow') + '</a></div></section>' +
      '<div class="shortcuts">' + shortcuts.map(([asset, href, title, text, bar]) =>
        '<a href="' + href + '">' + art(asset) + '<div><h2>' + title + '</h2><small>' + text + '</small>' + (bar || '') + '</div>' + icon('next') + '</a>').join('') + '</div>' +
      '<div class="section areas-title"><h2>' + icon('pin') + tx('areas.title') + '</h2><a href="#/map">' + tx('areas.all') + icon('next') + '</a></div>' +
      '<div class="areas">' + R.regionProgress(s).map(r =>
        '<a href="#/region/' + r.id + '">' + art(r.id) + '<div><h3>' + regionName(r.id) + '</h3><small>' + icon('stamp') + r.done + ' / ' + r.total + '</small></div></a>').join('') + '</div>' +
      '<p class="note kb-drink">' + tx('drink.note') + '</p>';
  }

  function chips(region, stamped) {
    return '<div class="kb-chips">' + R.prefsOf(region).map(id =>
      '<a href="#/pref/' + id + '" class="kb-chip' + (stamped.has(id) ? ' on' : '') + '">' +
      (stamped.has(id) ? icon('check') : '') + esc(prefName(id)) + '</a>').join('') + '</div>';
  }

  function region(id) {
    if (!D.places.regions.includes(id)) return notFound();
    const s = S.get(), st = R.stampedPrefs(s);
    return back('#/', tx('areas.title')) +
      '<section class="scenery">' + art(id) + '<div><small>' + tx('region.' + id + '.tag') + '</small><h1>' + regionName(id) + '</h1></div></section>' +
      '<p class="intro">' + tx('region.' + id + '.desc') + '</p>' +
      heading(tx('areas.choose'), '') + '<div class="places">' + R.prefsOf(id).map(p =>
        '<a class="panel" href="#/pref/' + p + '">' + (st.has(p) ? seal(p) : art('kura')) +
        '<div><h3>' + esc(prefName(p)) + '</h3><small>' + tx(st.has(p) ? 'map.legend.done' : 'areas.read') + '</small></div>' + icon('next') + '</a>').join('') + '</div>';
  }

  function stamps() {
    const s = S.get(), st = R.stampedPrefs(s);
    return heading(tx('stamps.title'), 'STAMP BOOK') + '<div class="summary panel">' + art('stamps') +
      '<div><h3>' + tx('home.progress', st.size) + '</h3>' + meter(st.size, 47) +
      '<a class="kb-link" href="#/book/badges">' + tx('home.stats.badges') + ' · ' + R.earnedBadges(s).length + icon('next') + '</a></div>' +
      (st.size ? share() : '') + '</div><p class="small">' + tx('stamps.help') + '</p>' +
      R.regionProgress(s).map(r => '<section class="stamp-page"><h3>' + regionName(r.id) + ' <small>' + r.done + ' / ' + r.total + '</small></h3>' +
        '<div class="seals">' + R.prefsOf(r.id).map(id => '<a href="#/pref/' + id + '">' + seal(id, st.has(id) ? '' : 'empty') + '</a>').join('') + '</div></section>').join('');
  }

  function map() {
    const s = S.get(), stamped = R.stampedPrefs(s);
    return heading(tx('map.title'), t('map.sub')) + '<p class="small">' + tx('map.help') + '</p>' +
      '<div class="atlas"><div class="kb-map-wrap panel">' + japanMap(stamped) +
      '<div class="kb-legend"><span><i></i>' + tx('map.legend.done') + '</span><b>' + tx('home.progress', stamped.size) + '</b></div>' +
      '<div class="row"><a href="#/stamps" class="btn">' + icon('stamp') + tx('stamps.title') + '</a>' + (stamped.size ? share() : '') + '</div></div>' +
      '<div class="kb-regions">' + R.regionProgress(s).map(r =>
        '<section class="panel kb-region"><a href="#/region/' + r.id + '">' + art(r.id) + '<h3>' + regionName(r.id) + '</h3><small>' + r.done + ' / ' + r.total + '</small>' + icon('next') + '</a>' +
        chips(r.id, stamped) + '</section>').join('') + '</div></div>';
  }

  function pref(id) {
    const p = D.places.prefectures.find(x => x.id === id);
    if (!p) return notFound();
    const s = S.get(), stamped = R.stampedPrefs(s), studied = stamped.has(id);
    const mine = sortedRecords(s).filter(r => r.pref === id);
    let html = back('#/region/' + p.region, regionName(p.region)) +
      '<section class="scenery">' + art(p.region) + '<div><small>' + regionName(p.region) + ' · ' + tx('region.' + p.region + '.tag') + '</small><h1>' + esc(prefName(id)) + '</h1></div></section>' +
      '<section class="panel reading"><div><h3>' + tx('pref.feature') + '</h3><p>' + tx('pref.' + id + '.desc') + '</p></div>' +
      seal(id, studied ? 'big' : 'big empty') + '</section>' +
      (studied ? '<a class="btn kb-wide" href="#/stamps">' + icon('check') + tx('explore.done') + icon('next') + '</a>' :
        '<button class="btn primary kb-wide" data-action="explore" data-id="' + id + '">' + icon('stamp') + tx('explore.complete') + '</button>') +
      heading(tx('areas.others', t('region.' + p.region + '.name')), '') + chips(p.region, stamped);
    if (s.ageOk === true) {
      html += heading(tx('pref.mine'), 'NOTES') +
        '<a class="btn kb-wide" href="#/record?pref=' + id + '">' + icon('plus') + tx('pref.record') + '</a>' +
        mine.map(recordCard).join('');
      if (root.KB_CLOUD.enabled) html += heading(tx('pref.brands'), 'BRANDS') + '<div id="prefDb" aria-live="polite">' + prefDbList() + '</div>';
    } else if (s.ageOk === null) {
      html += '<a class="btn kb-wide" data-action="db-pref" data-id="' + id + '" href="#/book/db">' + tx('pref.catalog') + icon('next') + '</a>';
    }
    return html;
  }

  /* ---------- Brand & record cards ---------- */
  function recordCard(r) {
    return '<a class="card kb-record" href="#/edit/' + encodeURIComponent(r.id) + '"><div class="kb-record-bottle">' + bottleFor(r, 'r-' + r.id) + '</div><div class="pad">' +
      '<div class="kb-record-top"><span class="tag">' + esc(prefName(r.pref)) + '</span>' + (r.grade !== 'unknown' ? '<span class="tag">' + tx('grade.' + r.grade) + '</span>' : '') + '<time>' + esc(fmtDate(r.date)) + '</time></div>' +
      '<h3>' + esc(brandLabel(r)) + '</h3>' + stars(r.rating, t('record.rating')) + tasteBars(r.taste) +
      (r.place ? '<p class="small">' + icon('pin') + ' ' + esc(r.place) + '</p>' : '') + (r.memo ? '<p class="kb-memo">' + esc(r.memo) + '</p>' : '') + '</div></a>';
  }

  /* ---------- Record form ---------- */
  let draft = null;
  function blankDraft(query) {
    const brand = query.brand && D.catalog.brands.some(b => b.id === query.brand) ? query.brand : null;
    const pref = brand ? null : (D.places.prefectures.some(p => p.id === query.pref) ? query.pref : '');
    const taste = {};
    D.catalog.axes.forEach(a => { taste[a] = 3; });
    const name = !brand && typeof query.name === 'string' ? query.name.trim().slice(0, R.LIMITS.name) : '';
    return { editId: null, brand, custom: !!name, name, pref, search: '', grade: 'unknown', date: todayISO(), place: '', taste, rating: 3, memo: '' };
  }
  function draftFrom(r) {
    return { editId: r.id, brand: r.brand, custom: !r.brand, name: r.name || '', pref: r.pref, search: '', grade: r.grade, date: r.date, place: r.place || '', taste: { ...r.taste }, rating: r.rating, memo: r.memo || '' };
  }
  function getDraft() { return draft; }

  // Matches from the shared Supabase database, filled in by app.js (searchBrandDb).
  const brandDb = { q: '', rows: [], count: 0, status: 'idle' };
  function brandDbResults() {
    const head = '<p class="kb-picklist-head">' + tx('record.db.head') + '</p>';
    if (!draft || !draft.search.trim()) return head + '<p class="small kb-pad">' + tx('record.db.hint') + '</p>';
    if (brandDb.q !== draft.search.trim() || brandDb.status === 'loading') return head + '<p class="small kb-pad">' + tx('db.loading') + '</p>';
    if (brandDb.status === 'error') return head + '<p class="small kb-pad">' + tx('db.error') + '</p>';
    if (!brandDb.rows.length) return head + '<p class="small kb-pad">' + tx('db.none') + '</p>';
    return head + brandDb.rows.map(b => { const cups = cupsOf(b); return '<button type="button" class="kb-pick' + (cups ? ' done' : '') + '" data-action="pick-db" data-name="' + esc(b.name) + '" data-pref="' + esc(b.pref) + '"><b>' + esc(b.name) + (cups ? '<em class="kb-done-badge">' + tx('db.recorded', cups) + '</em>' : '') + '</b><span>' + esc(b.brewery) + '・' + esc(prefName(b.pref)) + (b.city ? '・' + esc(b.city) : '') + '</span></button>'; }).join('') +
      (brandDb.count > brandDb.rows.length ? '<p class="small kb-pad">' + tx('record.db.more', brandDb.count - brandDb.rows.length) + '</p>' : '');
  }

  function brandStep() {
    if (draft.brand) {
      return '<div class="kb-picked"><div><b>' + tx('brand.' + draft.brand + '.name') + '</b><span>' + tx('brand.' + draft.brand + '.brewery') + '・' + esc(prefName(D.catalog.brands.find(b => b.id === draft.brand).pref)) + '</span></div>' +
        '<button type="button" class="btn secondary" data-action="unpick">' + tx('record.brand.change') + '</button></div>';
    }
    if (draft.custom) {
      return '<label class="kb-field"><span>' + tx('record.custom.name') + '</span><input name="name" maxlength="' + R.LIMITS.name + '" value="' + esc(draft.name) + '" placeholder="' + tx('record.custom.name.placeholder') + '" required></label>' +
        '<label class="kb-field"><span>' + tx('record.custom.pref') + '</span><select name="pref" required><option value="">' + tx('record.custom.pref.choose') + '</option>' +
        D.places.regions.map(rg => '<optgroup label="' + tx('region.' + rg + '.name') + '">' + R.prefsOf(rg).map(p => '<option value="' + p + '"' + (draft.pref === p ? ' selected' : '') + '>' + esc(prefName(p)) + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
        '<button type="button" class="kb-link" data-action="uncustom">' + tx('record.brand.change') + '</button>';
    }
    return '<label class="kb-field"><span class="sr">' + tx('record.brand.search') + '</span><input name="search" type="search" value="' + esc(draft.search) + '" placeholder="' + tx('record.brand.search') + '" autocomplete="off"></label>' +
      (root.KB_CLOUD && root.KB_CLOUD.enabled ? '<div class="kb-picklist kb-picklist-db" id="brandDbResults" aria-live="polite">' + brandDbResults() + '</div>' : '') +
      '<button type="button" class="btn secondary kb-wide" data-action="custom">' + tx('record.brand.custom') + '</button>';
  }

  function record(query, editId) {
    const s = S.get();
    if (s.ageOk === null) return heading(tx('record.title'), t('record.sub')) + ageGate();
    if (s.ageOk === false) return heading(tx('record.title'), t('record.sub')) + minorNotice();
    if (editId) {
      const r = s.records.find(x => x.id === editId);
      if (!r) return notFound();
      if (!draft || draft.editId !== editId) draft = draftFrom(r);
    } else if (!draft || draft.editId || draft.queryKey !== JSON.stringify(query)) {
      draft = blankDraft(query);
      draft.queryKey = JSON.stringify(query);
      if (!draft.brand && draft.pref) draft.search = '';
    }
    let html = (editId ? '<a class="kb-back" href="#/book">' + icon('back') + tx('nav.back') + '</a>' : '') + heading(tx(editId ? 'record.edit' : 'record.title'), t('record.sub'));
    html += '<form class="kb-form" id="recordForm" novalidate>';
    html += '<fieldset class="panel"><legend>' + tx('record.brand') + '</legend><div id="brandStep">' + brandStep() + '</div></fieldset>';
    html += '<fieldset class="panel"><div class="kb-two">' +
      '<label class="kb-field"><span>' + tx('record.grade') + '</span><select name="grade">' + D.catalog.grades.map(g => '<option value="' + g + '"' + (draft.grade === g ? ' selected' : '') + '>' + tx('grade.' + g) + '</option>').join('') + '</select></label>' +
      '<label class="kb-field"><span>' + tx('record.date') + '</span><input type="date" name="date" value="' + esc(draft.date) + '" max="' + todayISO() + '" required></label></div>' +
      '<label class="kb-field"><span>' + tx('record.place') + '</span><input name="place" maxlength="' + R.LIMITS.place + '" value="' + esc(draft.place) + '" placeholder="' + tx('record.place.placeholder') + '"></label></fieldset>';
    html += '<fieldset class="panel"><legend>' + tx('record.taste') + '</legend><p class="small">' + tx('record.taste.help') + '</p>' + D.catalog.axes.map(a =>
      '<label class="kb-slider"><span class="kb-slider-name">' + tx('axis.' + a) + '</span><span class="kb-slider-low">' + tx('axis.' + a + '.low') + '</span>' +
      '<input type="range" min="1" max="5" step="1" name="taste.' + a + '" value="' + draft.taste[a] + '" aria-valuetext="' + draft.taste[a] + '"><span class="kb-slider-high">' + tx('axis.' + a + '.high') + '</span></label>').join('') + '</fieldset>';
    html += '<fieldset class="panel"><legend>' + tx('record.rating') + '</legend><div class="kb-rate" role="radiogroup" aria-label="' + tx('record.rating') + '">' + [5, 4, 3, 2, 1].map(n =>
      '<label><input type="radio" name="rating" value="' + n + '"' + (draft.rating === n ? ' checked' : '') + '><span aria-hidden="true">★</span><span class="sr">' + n + '</span></label>').join('') + '</div>' +
      '<label class="kb-field"><span>' + tx('record.memo') + '</span><textarea name="memo" rows="3" maxlength="' + R.LIMITS.memo + '" placeholder="' + tx('record.memo.placeholder') + '">' + esc(draft.memo) + '</textarea></label></fieldset>';
    html += '<p class="kb-error" id="formError" role="alert" hidden></p>';
    html += '<button class="btn primary kb-wide kb-submit" type="submit">' + (editId ? tx('record.update') : icon('record') + ' ' + tx('record.save')) + '</button>';
    if (editId) html += '<button class="btn secondary kb-wide kb-danger" type="button" data-action="delete-record" data-id="' + esc(editId) + '">' + tx('record.delete') + '</button>';
    html += '</form><p class="note kb-drink">' + tx('drink.note') + '</p>';
    return html;
  }

  /* ---------- Book ---------- */
  function book(tab) {
    const s = S.get();
    if (s.ageOk !== true && tab !== 'badges') return heading(tx('book.title'), t('book.sub')) + (s.ageOk === null ? ageGate() : minorNotice());
    let html = tab === 'badges'
      ? back('#/stamps', tx('stamps.title')) + heading(tx('home.badges'), 'TITLES')
      : heading(tx('book.title'), t('book.sub'));
    const tabs = s.ageOk === true ? [['', 'records'], ['db', 'db'], ['badges', 'badges']] : [['badges', 'badges']];
    if (tab !== 'badges') html += '<nav class="kb-tabs" aria-label="' + tx('book.title') + '">' + tabs.map(([path, id]) =>
      '<a href="#/book' + (path ? '/' + path : '') + '" class="' + ((tab || '') === path ? 'active' : '') + '">' + tx('book.tab.' + id) + '</a>').join('') + '</nav>';
    if (tab === 'db') {
      html += '<p class="small">' + tx('db.help') + '</p>';
      html += '<div class="search kb-db-search"><input type="search" data-db="q" value="' + esc(dbState.q) + '" placeholder="' + tx('db.search') + '" aria-label="' + tx('db.search') + '" enterkeyhint="search">' +
        '<select data-db="area" aria-label="' + tx('db.area') + '"><option value="">' + tx('db.area.all') + '</option>' +
        D.places.regions.map(rg => '<optgroup label="' + tx('region.' + rg + '.name') + '"><option value="region:' + rg + '"' + (dbState.area === 'region:' + rg ? ' selected' : '') + '>' + tx('db.area.region', t('region.' + rg + '.name')) + '</option>' +
          R.prefsOf(rg).map(p => '<option value="' + p + '"' + (dbState.area === p ? ' selected' : '') + '>' + esc(prefName(p)) + '</option>').join('') + '</optgroup>').join('') + '</select></div>';
      html += '<div id="dbList" aria-live="polite">' + dbList() + '</div>';
    } else if (tab === 'badges') {
      const earned = new Set(R.earnedBadges(s));
      html += '<div class="kb-badges">' + R.badgeDefs.map(b => { const x = badgeText(b.id), on = earned.has(b.id); return '<div class="kb-badge' + (on ? ' on' : '') + '"><span class="kb-badge-mark">' + (on ? '★' : '☆') + '</span><b>' + esc(x.name) + '</b><small>' + esc(on ? x.desc : t('book.badge.locked') + '・' + x.desc) + '</small></div>'; }).join('') + '</div>';
    } else {
      const rows = sortedRecords(s);
      html += '<a class="btn primary kb-wide" href="#/record">' + icon('plus') + tx('pref.record') + '</a>';
      html += '<p class="small">' + tx('book.count', rows.length) + '</p>' + (rows.length ? rows.map(recordCard).join('') : '<p class="empty">' + art('flask') + tx('book.records.empty') + '</p>');
    }
    return html;
  }
  /* ---------- Shared sake database (Supabase table sake_brands, searched by app.js) ---------- */
  const dbState = { q: '', area: '', rows: [], count: 0, status: 'idle', key: '' };
  // How many of my records are this database brand: same prefecture and the same name.
  const normName = v => String(v || '').replace(/[\s\u3000]+/g, '');
  function cupsOf(b) {
    const name = normName(b.name);
    return S.get().records.filter(r => r.pref === b.pref && normName(brandLabel(r)) === name).length;
  }
  function dbCard(b) {
    const ageOk = S.get().ageOk === true, cups = cupsOf(b);
    const where = [prefName(b.pref), b.city].filter(Boolean).join('・');
    return '<article class="kb-db-item' + (cups ? ' done' : '') + '"><div><h3>' + esc(b.name) + (b.name_kana && b.name_kana !== b.name ? '<small>' + esc(b.name_kana) + '</small>' : '') + '</h3>' +
      (cups ? '<span class="kb-done-badge">' + tx('db.recorded', cups) + '</span>' : '') +
      '<p>' + esc(b.brewery) + '<span>' + esc(where) + '</span></p>' + (b.description ? '<p class="small">' + esc(b.description) + '</p>' : '') + '</div>' +
      '<div class="kb-db-actions">' + (ageOk ? '<a class="btn secondary" href="#/record?name=' + encodeURIComponent(b.name) + '&pref=' + b.pref + '">' + tx(cups ? 'db.record.again' : 'book.brand.record') + '</a>' : '') +
      (/^https?:\/\//i.test(b.url) ? '<a class="kb-link" href="' + esc(b.url) + '" target="_blank" rel="noopener">' + tx('book.brand.official') + icon('link') + '</a>' : '') + '</div></article>';
  }
  // Brands of one prefecture on its page, filled in by app.js (searchPrefDb).
  const prefDb = { pref: '', rows: [], count: 0, status: 'idle' };
  function prefDbList() {
    if (prefDb.status === 'error') return '<p class="small">' + tx('db.error') + '</p>';
    if (prefDb.status !== 'done') return '<p class="small">' + tx('db.loading') + '</p>';
    if (!prefDb.rows.length) return '<p class="small">' + tx('pref.brands.empty') + '</p>';
    return '<div class="kb-db-list">' + prefDb.rows.map(dbCard).join('') + '</div>' +
      (prefDb.count > prefDb.rows.length ? '<div class="row kb-center"><a class="btn secondary" href="#/book/db" data-action="db-pref" data-id="' + esc(prefDb.pref) + '">' + tx('pref.brands.all', prefDb.count) + '</a></div>' : '');
  }
  function dbList() {
    const C = root.KB_CLOUD;
    if (!C || !C.enabled) return '<p class="empty">' + tx('db.off') + '</p>';
    if (dbState.status === 'error') return '<p class="empty">' + tx('db.error') + '</p><div class="row kb-center"><button class="btn secondary" data-action="db-retry">' + tx('db.retry') + '</button></div>';
    if (dbState.status === 'loading' && !dbState.rows.length) return '<p class="empty">' + tx('db.loading') + '</p>';
    if (dbState.status === 'idle') return '';
    if (!dbState.rows.length) return '<p class="empty">' + tx('db.none') + '</p>';
    return '<p class="small">' + tx('book.count', dbState.count) + '</p><div class="kb-db-list">' + dbState.rows.map(dbCard).join('') + '</div>' +
      (dbState.rows.length < dbState.count ? '<div class="row kb-center"><button class="btn secondary" data-action="db-more"' + (dbState.status === 'loading' ? ' disabled' : '') + '>' + tx('db.more') + '</button></div>' : '');
  }

  /* ---------- Learn ---------- */
  function learn() {
    const s = S.get();
    return heading(tx('learn.title'), t('learn.sub')) + '<div class="panel summary">' + art('vat') + '<div><h3>' +
      tx('home.learn.progress', s.lessons.length, D.catalog.lessons.length) + '</h3>' + meter(s.lessons.length, D.catalog.lessons.length) +
      '<p class="small">' + tx('learn.help') + '</p></div></div><div class="chapters">' + D.catalog.lessons.map((l, i) =>
      '<a class="card chapter" href="#/lesson/' + i + '"><div class="thumb"><div class="art-frame">' + charImg(l.guide) + '</div></div><div class="copy"><span class="num">' + tx('learn.chapter', String(i + 1).padStart(2, '0')) + '</span><h3>' + tx('lesson.' + i + '.title') + '</h3><p>' + tx('lesson.' + i + '.sub') + '</p></div><div class="mark">' + (s.lessons.includes(i) ? tx('learn.done') : icon('next')) + '</div></a>').join('') + '</div>' +
      heading(tx('home.guides'), 'KURABITO') + '<div class="cast">' + CHARS.map(c =>
        '<article class="panel"><div class="thumb">' + charImg(c) + '</div><div><small>' + tx('char.' + c + '.role') + '</small><h3>' +
        tx('char.' + c + '.name') + '</h3><p>' + tx('char.' + c + '.profile') + '</p></div></article>').join('') + '</div>';
  }

  // Story lines for a lesson: narration, explanation, the guide's comment, the cast's dialogue, then the quiz.
  function lessonLines(i) {
    const l = D.catalog.lessons[i];
    return [[null, null, 'lesson.' + i + '.intro'], [null, null, 'lesson.' + i + '.body'], [l.guide, D.catalog.characters[l.guide].forms[0], 'lesson.' + i + '.speech'],
      ...l.lines.map(([who, form], k) => [who, form, 'lesson.' + i + '.line.' + k])];
  }
  const lessonState = { i: -1, step: 0, picked: -1 };
  const dialogue = root.AI_HEART_CREATE_DIALOGUE({ context: () => 'lesson-' + lessonState.i });
  function answerLesson(i, a) {
    lessonState.picked = a;
    if (a === D.catalog.lessons[i].answer && !S.get().lessons.includes(i)) S.update(d => { d.lessons = [...d.lessons, i].sort((x, y) => x - y); }, 'lesson');
  }
  const choose = (id, turn) => dialogue.choose(id, Number(turn));
  function lesson(i) {
    if (!(i >= 0 && i < D.catalog.lessons.length)) return notFound();
    if (lessonState.i !== i) Object.assign(lessonState, { i, step: 0, picked: -1 });
    const lines = lessonLines(i), quiz = lessonState.step >= lines.length;
    const line = lines[Math.min(lessonState.step, lines.length - 1)];
    // Show the current speaker and the previous different speaker side by side.
    let left = null, right = null;
    for (let k = Math.min(lessonState.step, lines.length - 1); k >= 0 && (!left || !right); k--) {
      const who = lines[k][0];
      if (!who) continue;
      if (!left) left = lines[k]; else if (who !== left[0] && !right) right = lines[k];
    }
    const speaking = quiz ? D.catalog.lessons[i].guide : line[0];
    let html = '<div class="story-stage">' + root.KB_ART.kuraRoom() + '<div class="stage-shade"></div>';
    if (left) html += charImg(left[0], left[1], 'sprite left' + (left[0] === speaking ? ' speaking' : ''));
    if (right) html += charImg(right[0], right[1], 'sprite right' + (right[0] === speaking ? ' speaking' : ''));
    html += '<div class="story-toolbar"><a class="btn" href="#/learn">' + tx('lesson.exit') + '</a><div class="story-title"><small>' + tx('learn.chapter', String(i + 1).padStart(2, '0')) + '</small><b>' + tx('lesson.' + i + '.title') + '</b></div><span class="kb-toolbar-space"></span></div>';
    html += '<div class="story-box">';
    if (!quiz) {
      html += '<span class="speaker">' + (line[0] ? tx('char.' + line[0] + '.name') : tx('lesson.narrator')) + '</span><p class="story-text">' + tx(line[2]) + '</p>';
      if (lessonState.step === 1) html += '<div class="diagram">' + [0, 1, 2].map(d => '<span>' + tx('lesson.' + i + '.d' + d) + '</span>').join('→') + '</div>';
      html += '<div class="story-controls"><button class="btn secondary" data-action="lesson-prev"' + (lessonState.step ? '' : ' disabled') + '>' + tx('lesson.prev') + '</button>' +
        '<div class="story-dots">' + lines.map((_, k) => '<i class="' + (k < lessonState.step ? 'seen' : k === lessonState.step ? 'current' : '') + '"></i>').join('') + '</div>' +
        '<button class="btn primary" data-action="lesson-next">' + tx('lesson.next') + '</button></div>';
    } else {
      const l = D.catalog.lessons[i], picked = lessonState.picked;
      // Choices go through the shared AI HEART dialogue registry, so stale buttons from an older render are ignored.
      const snap = dialogue.present(l.guide, 'lesson.' + i + '.q', [0, 1, 2].map(a => ['lesson.' + i + '.a' + a, () => answerLesson(i, a), 'lesson-' + i + ':a' + a]));
      html += '<span class="speaker">' + tx('lesson.quiz') + '</span><h3>' + tx('lesson.' + i + '.q') + '</h3><div class="answers">' + snap.choices.map(c =>
        '<button class="answer' + (picked === c.index ? (c.index === l.answer ? ' correct' : ' wrong') : '') + '" data-action="choice" data-id="' + esc(c.id) + '" data-turn="' + snap.turn + '"' + (picked === l.answer ? ' disabled' : '') + '>' + tx(c.label) + '</button>').join('') + '</div>';
      if (picked >= 0) html += '<p class="feedback">' + (picked === l.answer ? tx('lesson.correct') + ' ' + tx('lesson.' + i + '.explain') : tx('lesson.wrong')) + '</p>';
      html += '<div class="story-controls"><button class="btn secondary" data-action="lesson-prev">' + tx('lesson.prev') + '</button>' +
        (picked === l.answer ? '<a class="btn primary" href="' + (i + 1 < D.catalog.lessons.length ? '#/lesson/' + (i + 1) : '#/learn') + '">' + tx('lesson.finish') + '</a>' : '') + '</div>';
    }
    html += '</div></div><p class="story-source"><a href="https://japansake.or.jp/sake/about-sake/sake-brewing-processes/" target="_blank" rel="noopener">' + tx('lesson.source') + '</a></p>';
    return html;
  }

  /* ---------- Settings ---------- */
  function settings() {
    const s = S.get(), I = root.KB_I18N;
    return heading(tx('settings.title'), t('settings.sub')) +
      '<section class="panel"><h3>' + tx('settings.language') + '</h3><div class="row">' + I.langs.map(l => '<button class="btn' + (I.lang === l ? ' primary' : '') + '" data-action="lang" data-id="' + l + '" aria-pressed="' + (I.lang === l) + '">' + esc(I.name(l)) + '</button>').join('') + '</div></section>' +
      '<section class="panel"><h3>' + tx('settings.data') + '</h3><p class="small">' + tx('settings.data.help') + '</p><div class="row">' +
      '<button class="btn" data-action="export">' + tx('settings.export') + '</button>' +
      '<label class="btn kb-file">' + tx('settings.import') + '<input type="file" accept="application/json,.json" data-action="import" class="sr"></label>' +
      '<button class="btn secondary" data-action="undo"' + (S.hasBackup() ? '' : ' disabled') + '>' + tx('settings.undo') + '</button>' +
      '<button class="btn secondary kb-danger" data-action="reset">' + tx('settings.reset') + '</button>' +
      '<button class="btn secondary kb-danger" data-action="purge">' + tx('settings.purge') + '</button></div>' +
      (s.ageOk !== null ? '<div class="row kb-gap"><button class="btn secondary" data-action="age-reset">' + tx('age.change') + '</button></div>' : '') + '</section>' +
      '<section class="panel"><h3>' + tx('settings.cloud') + '</h3><p class="small" data-cloud-status aria-live="polite">' + tx(root.KB_CLOUD.onlineCatalog ? 'settings.cloud.checking' : 'settings.cloud.off') + '</p></section>' +
      '<section class="panel"><h3>' + tx('settings.about') + '</h3><p>' + tx('settings.about.body') + '</p><p class="note">' + tx('drink.note') + '</p>' +
      '<p><a class="btn secondary" href="privacy.html">' + tx('settings.privacy') + '</a> <a class="btn secondary" href="support.html">' + tx('settings.support') + '</a></p>' +
      '<h3>' + tx('settings.sources') + '</h3><ul class="kb-sources"><li><a href="https://japansake.or.jp/" target="_blank" rel="noopener">' + tx('settings.source.jss') + '</a></li>' +
      '<li><a href="https://www.nta.go.jp/law/tsutatsu/kihon/sake/2-04.htm" target="_blank" rel="noopener">' + tx('settings.source.nta') + '</a></li>' +
      '<li><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">' + tx('settings.source.map') + '</a></li></ul>' +
      '<p class="note">' + tx('settings.version', root.KB_VERSION || 'dev') + '</p></section>';
  }

  function notFound() { return '<p class="empty"><a href="#/">' + tx('nav.home') + '</a></p>'; }

  /* ---------- Stamp result ---------- */
  function stampModal(result) {
    const { reaction, badges } = result;
    const name = prefName(reaction.pref), regionName = t('region.' + reaction.region + '.name');
    const line = t('react.' + reaction.kind + '.' + reaction.guide, name, regionName, t('pref.' + reaction.pref + '.desc'));
    const next = R.suggestPref(S.get(), daySeed());
    return '<div class="kb-modal" role="dialog" aria-modal="true" aria-labelledby="stampTitle"><div class="kb-modal-card">' +
      '<button class="dismiss" aria-label="' + tx('common.close') + '" data-action="close-modal">×</button><div class="kb-stamp-anim">' + seal(reaction.pref, 'big press') + '</div>' +
      '<h2 id="stampTitle">' + tx('stamp.new') + '</h2><p class="kb-stamp-brand">' + esc(name) + '</p>' +
      '<div class="kb-talk compact"><div class="kb-talk-art">' + charImg(reaction.guide, 'joy') + '</div><div class="kb-talk-box"><span class="kb-name">' + tx('char.' + reaction.guide + '.name') + '</span><p>' + esc(line) + '</p></div></div>' +
      (badges.length ? '<div class="kb-new-badges"><h3>' + tx('stamp.badges') + '</h3>' + badges.map(id => { const x = badgeText(id); return '<div class="kb-badge on"><span class="kb-badge-mark">★</span><b>' + esc(x.name) + '</b><small>' + esc(x.desc) + '</small></div>'; }).join('') + '</div>' : '') +
      '<div class="row kb-modal-actions"><a class="btn" href="#/stamps">' + tx('stamps.title') + '</a>' +
      (next ? '<a class="btn primary" href="#/pref/' + next + '">' + tx('stamps.next', prefName(next)) + icon('arrow') + '</a>' : share()) + '</div>' +
      '</div></div>';
  }

  root.KB_VIEWS = Object.freeze({ home, region, stamps, map, pref, record, book, learn, lesson, settings, notFound, stampModal, brandDbResults, brandDb, brandStep, dbList, dbState, prefDbList, prefDb, getDraft, resetDraft: () => { draft = null; }, lessonState, lessonLines, choose, badgeText });
})(window);
