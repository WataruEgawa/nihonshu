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
    return '<section class="panel kb-gate"><h3>' + tx('age.title') + '</h3><p>' + tx('age.body') + '</p>' +
      '<div class="row"><button class="btn primary" data-action="age" data-value="yes">' + tx('age.yes') + '</button>' +
      '<button class="btn secondary" data-action="age" data-value="no">' + tx('age.no') + '</button></div>' +
      '<p class="note">' + tx('drink.note') + '</p></section>';
  }
  function minorNotice() {
    return '<section class="panel kb-gate"><p>' + tx('age.minor') + '</p><div class="row"><a class="btn primary" href="#/learn">' + tx('home.learn') + '</a>' +
      '<button class="btn secondary" data-action="age-reset">' + tx('age.change') + '</button></div></section>';
  }

  /* ---------- Title (shown once per session through the view hook, see app.js) ---------- */
  function title() {
    const s = S.get(), stamped = R.stampedPrefs(s).size;
    return '<section class="kb-title"><img class="kb-title-art" src="assets/title.jpg" alt=""><div class="kb-title-shade"></div>' +
      '<div class="kb-title-body">' + logo('large') +
      '<p class="kb-title-tag">' + tx('app.tagline') + '</p>' +
      '<div class="kb-title-actions"><button class="btn primary kb-lg" data-action="start">' + tx(stamped || s.records.length ? 'title.continue' : 'title.start') + '</button>' +
      '<div class="kb-title-sub"><a class="btn ghost" href="#/map" data-action="start-to">' + icon('map') + tx('nav.map') + '</a><a class="btn ghost" href="#/settings" data-action="start-to">' + icon('settings') + tx('nav.settings') + '</a></div></div>' +
      (stamped ? '<p class="kb-title-progress">' + tx('home.progress', stamped) + '</p>' : '') +
      '<p class="kb-title-version">' + esc(root.KB_VERSION || 'dev') + '</p></div></section>';
  }
  function logo(size = '') {
    return '<div class="kb-logo ' + size + '"><span class="kb-logo-eyebrow">KAMOSHI BIYORI</span><b>' + tx('app.title') + '</b><span class="kb-logo-rule"></span><small>' + tx('app.reading') + '</small></div>';
  }

  /* ---------- Home ---------- */
  function home() {
    const s = S.get(), stamped = R.stampedPrefs(s), badges = R.earnedBadges(s);
    const guide = CHARS[daySeed() % CHARS.length];
    const pct = stamped.size / 47 * 100;
    let html = '<section class="kb-hero"><img class="kb-hero-art" src="assets/title.jpg" alt=""><div class="kb-hero-shade"></div><div class="kb-hero-body">' + logo() +
      '<div class="kb-hero-progress"><div class="kb-ring" style="--p:' + pct.toFixed(1) + '"><b>' + stamped.size + '</b><small>/47</small></div><div><span>' + tx('home.stats.prefs') + '</span><div class="meter"><i style="width:' + pct + '%"></i></div></div></div>' +
      '<div class="kb-hero-actions"><a class="btn primary kb-lg" href="#/record">' + icon('record') + tx('home.cta.record') + '</a>' +
      (stamped.size ? '<button class="btn ghost kb-share-btn" data-action="share" data-kind="map">' + icon('share') + tx('share.button') + '</button>' : '') + '</div></div></section>';

    if (s.ageOk === null) html += ageGate();
    else if (s.ageOk === false) html += minorNotice();

    html += '<div class="kb-chips-row">' +
      '<a href="#/book" class="kb-stat">' + icon('book') + '<span>' + tx('home.stats.records') + '</span><b>' + s.records.length + '</b></a>' +
      '<a href="#/book/badges" class="kb-stat">' + icon('star') + '<span>' + tx('home.stats.badges') + '</span><b>' + badges.length + '<small>/' + R.badgeDefs.length + '</small></b></a>' +
      '<a href="#/learn" class="kb-stat">' + icon('learn') + '<span>' + tx('home.stats.lessons') + '</span><b>' + s.lessons.length + '<small>/' + D.catalog.lessons.length + '</small></b></a></div>';

    html += '<section class="kb-talk"><div class="kb-talk-art">' + charImg(guide, 'joy') + '</div><div class="kb-talk-box"><span class="kb-name">' + tx('char.' + guide + '.name') + '</span><p>' + tx('greet.' + guide) + '</p></div></section>';

    const tiles = [['map', '#/map', 'nav.map', 'menu.map.sub', 'red'], ['book', '#/book', 'nav.book', 'menu.book.sub', 'indigo'], ['star', '#/book/brands', 'book.tab.brands', 'menu.brands.sub', 'teal'], ['learn', '#/learn', 'home.learn', 'menu.learn.sub', 'plum']];
    html += '<nav class="kb-menu">' + tiles.map(([ic, href, title, sub, tone]) =>
      '<a class="kb-tile-card tone-' + tone + '" href="' + href + '"><span class="kb-tile-icon">' + icon(ic) + '</span><b>' + tx(title) + '</b><small>' + (ic === 'learn' ? tx('home.learn.progress', s.lessons.length, D.catalog.lessons.length) : tx(sub)) + '</small></a>').join('') + '</nav>';

    html += heading(tx('home.recent'), 'RECENT');
    const recent = [], seen = new Set();
    for (const r of sortedRecords(s)) { if (!seen.has(r.pref)) { seen.add(r.pref); recent.push(r); } if (recent.length >= 8) break; }
    html += recent.length ? '<div class="kb-seal-row">' + recent.map(r => '<a href="#/pref/' + r.pref + '">' + seal(r.pref) + '</a>').join('') + '</div>'
      : '<p class="small">' + tx('home.recent.empty') + '</p>';

    const next = R.suggestPref(s, daySeed());
    if (next) html += '<a class="panel kb-next" href="#/pref/' + next + '"><span class="kb-eyebrow">' + tx('home.next') + '</span><h3>' + esc(prefName(next)) + '</h3><p>' + tx('pref.' + next + '.desc') + '</p><span class="kb-arrow">›</span></a>';

    html += heading(tx('home.guides'), 'KURABITO') + '<div class="kb-cast">' + CHARS.map(c =>
      '<div class="kb-cast-card"><div class="kb-cast-art">' + charImg(c) + '</div><div class="kb-cast-info"><span class="tag">' + tx('char.' + c + '.role') + '</span><h3>' + tx('char.' + c + '.name') + '</h3><p>' + tx('char.' + c + '.profile') + '</p></div></div>').join('') + '</div>';
    html += '<p class="note kb-drink">' + tx('drink.note') + '</p>';
    return html;
  }

  /* ---------- Map ---------- */
  function map() {
    const s = S.get(), stamped = R.stampedPrefs(s);
    let html = heading(tx('map.title'), t('map.sub')) + '<div class="kb-map-top"><p class="small">' + tx('map.help') + '</p>' +
      (stamped.size ? '<button class="btn kb-share-btn" data-action="share" data-kind="map">' + icon('share') + tx('share.button') + '</button>' : '') + '</div>';
    html += '<div class="kb-map-wrap">' + japanMap(stamped) + '<div class="kb-legend"><span><i class="on"></i>' + tx('map.legend.done') + '</span><span><i></i>' + tx('map.legend.todo') + '</span><b>' + tx('home.progress', stamped.size) + '</b></div></div>';
    html += '<div class="kb-regions">' + R.regionProgress(s).map(r =>
      '<section class="panel kb-region r-' + r.id + '"><div class="kb-region-head"><h3>' + tx('region.' + r.id + '.name') + ' <small>' + tx('region.' + r.id + '.tag') + '</small></h3><b>' + tx('map.region.progress', r.done, r.total) + '</b></div>' +
      '<div class="meter"><i style="width:' + r.done / r.total * 100 + '%"></i></div><p class="small">' + tx('region.' + r.id + '.desc') + '</p>' +
      '<div class="kb-chips">' + R.prefsOf(r.id).map(p => '<a href="#/pref/' + p + '" class="kb-chip' + (stamped.has(p) ? ' on' : '') + '">' + esc(prefName(p)) + '</a>').join('') + '</div></section>').join('') + '</div>';
    return html;
  }

  /* ---------- Prefecture ---------- */
  function pref(id) {
    const p = D.places.prefectures.find(x => x.id === id);
    if (!p) return notFound();
    const s = S.get(), cups = R.cupsIn(s, id), guide = D.catalog.regionGuide[p.region];
    const brands = D.catalog.brands.filter(b => b.pref === id);
    const mine = sortedRecords(s).filter(r => r.pref === id);
    let html = '<a class="kb-back" href="#/map">' + icon('back') + tx('nav.back') + '</a>';
    html += '<section class="kb-pref-head r-' + p.region + '"><div>' + (cups ? seal(id, 'big') : '<span class="kb-seal big empty"><span>' + esc(prefName(id)) + '</span></span>') + '</div>' +
      '<div><small>' + tx('region.' + p.region + '.name') + '・' + tx('region.' + p.region + '.tag') + '</small><h1>' + esc(prefName(id)) + '</h1>' +
      '<p>' + (cups ? tx('pref.stamped', cups) : tx('map.legend.todo')) + '</p></div></section>';
    html += '<section class="kb-talk"><div class="kb-talk-art">' + charImg(guide) + '</div><div class="kb-talk-box"><span class="kb-name">' + tx('pref.feature') + '</span><p>' + tx('pref.' + id + '.desc') + '</p></div></section>';
    if (S.get().ageOk === true) html += '<a class="btn primary kb-wide" href="#/record?pref=' + id + '">' + icon('record') + ' ' + tx('pref.record') + '</a>';
    html += heading(tx('pref.brands'), 'BRANDS') + (brands.length ? '<div class="grid kb-brands">' + brands.map(brandCard).join('') + '</div>' : '<p class="small">' + tx('pref.brands.empty') + '</p>');
    html += heading(tx('pref.mine'), 'NOTES') + (mine.length ? mine.map(recordCard).join('') : '<p class="small">' + tx('pref.mine.empty') + '</p>');
    return html;
  }

  /* ---------- Brand & record cards ---------- */
  function brandCard(b) {
    const s = S.get(), fav = s.favorites.includes(b.id), cups = s.records.filter(r => r.brand === b.id).length;
    const name = t('brand.' + b.id + '.name');
    return '<article class="card kb-brand"><div class="bottle-art">' + root.KB_ART.bottle({ color: b.color, label: tx('brand.' + b.id + '.label'), caption: tx('book.tab.brands') }, 'b-' + b.id) +
      (cups ? '<span class="kb-drunk">' + tx('book.brand.drunk') + '・' + tx('common.cups', cups) + '</span>' : '') + '</div><div class="pad">' +
      '<button class="favorite ' + (fav ? 'on' : '') + '" data-action="fav" data-id="' + b.id + '" aria-pressed="' + fav + '" aria-label="' + esc((fav ? t('book.fav.remove') : t('book.fav.add')) + ' ' + name) + '">' + (fav ? '♥' : '♡') + '</button>' +
      '<span class="tag">' + tx('brand.' + b.id + '.type') + '</span><h3>' + esc(name) + '</h3><p>' + tx('brand.' + b.id + '.brewery') + '・' + tx('brand.' + b.id + '.place') + '</p><p>' + tx('brand.' + b.id + '.desc') + '</p>' +
      '<div class="row kb-card-actions">' + (s.ageOk === true ? '<a class="btn" href="#/record?brand=' + b.id + '">' + tx('book.brand.record') + '</a>' : '') +
      '<a class="kb-link" href="' + esc(b.url) + '" target="_blank" rel="noopener">' + tx('book.brand.official') + icon('link') + '</a></div></div></article>';
  }

  function recordCard(r) {
    return '<a class="card kb-record" href="#/edit/' + esc(r.id) + '"><div class="kb-record-bottle">' + bottleFor(r, 'r-' + r.id) + '</div><div class="pad">' +
      '<div class="kb-record-top"><span class="tag">' + esc(prefName(r.pref)) + '</span>' + (r.grade !== 'unknown' ? '<span class="tag">' + tx('grade.' + r.grade) + '</span>' : '') + (!r.brand ? '<span class="tag soft">' + tx('book.custom') + '</span>' : '') + '<time>' + esc(fmtDate(r.date)) + '</time></div>' +
      '<h3>' + esc(brandLabel(r)) + '</h3>' + stars(r.rating, t('record.rating')) + tasteBars(r.taste) +
      (r.place ? '<p class="small">📍 ' + esc(r.place) + '</p>' : '') + (r.memo ? '<p class="kb-memo">' + esc(r.memo) + '</p>' : '') + '</div></a>';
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

  function brandResults() {
    const q = draft.search.trim().toLowerCase();
    let list = D.catalog.brands.filter(b => !q || [t('brand.' + b.id + '.name'), t('brand.' + b.id + '.brewery'), t('brand.' + b.id + '.place'), prefName(b.pref)].join(' ').toLowerCase().includes(q));
    if (draft.pref) list = [...list.filter(b => b.pref === draft.pref), ...list.filter(b => b.pref !== draft.pref)];
    if (!list.length) return root.KB_CLOUD && root.KB_CLOUD.enabled ? '' : '<p class="small">' + tx('record.brand.none') + '</p>';
    return list.map(b => '<button type="button" class="kb-pick" data-action="pick-brand" data-id="' + b.id + '"><b>' + tx('brand.' + b.id + '.name') + '</b><span>' + tx('brand.' + b.id + '.brewery') + '・' + esc(prefName(b.pref)) + '</span></button>').join('');
  }

  // Matches from the shared Supabase database, filled in by app.js (searchBrandDb).
  const brandDb = { q: '', rows: [], count: 0, status: 'idle' };
  function brandDbResults() {
    const head = '<p class="kb-picklist-head">' + tx('record.db.head') + '</p>';
    if (!draft || !draft.search.trim()) return head + '<p class="small kb-pad">' + tx('record.db.hint') + '</p>';
    if (brandDb.status === 'loading') return head + '<p class="small kb-pad">' + tx('db.loading') + '</p>';
    if (brandDb.status === 'error') return head + '<p class="small kb-pad">' + tx('db.error') + '</p>';
    if (!brandDb.rows.length) return head + '<p class="small kb-pad">' + tx('db.none') + '</p>';
    return head + brandDb.rows.map(b => '<button type="button" class="kb-pick" data-action="pick-db" data-name="' + esc(b.name) + '" data-pref="' + esc(b.pref) + '"><b>' + esc(b.name) + '</b><span>' + esc(b.brewery) + '・' + esc(prefName(b.pref)) + (b.city ? '・' + esc(b.city) : '') + '</span></button>').join('') +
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
      '<div class="kb-picklist" id="brandResults">' + brandResults() + '</div>' +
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
  const bookFilter = { q: '', region: 'all', fav: false };
  function book(tab) {
    const s = S.get();
    let html = heading(tx('book.title'), t('book.sub'));
    html += '<nav class="kb-tabs" aria-label="' + tx('book.title') + '">' + [['', 'records'], ['brands', 'brands'], ['db', 'db'], ['badges', 'badges']].map(([path, id]) =>
      '<a href="#/book' + (path ? '/' + path : '') + '" class="' + ((tab || '') === path ? 'active' : '') + '">' + tx('book.tab.' + id) + '</a>').join('') + '</nav>';
    if (tab === 'brands') {
      html += '<div class="search"><input type="search" data-filter="q" value="' + esc(bookFilter.q) + '" placeholder="' + tx('book.search') + '" aria-label="' + tx('book.search') + '">' +
        '<select data-filter="region" aria-label="' + tx('book.filter.all') + '"><option value="all">' + tx('book.filter.all') + '</option>' + D.places.regions.map(r => '<option value="' + r + '"' + (bookFilter.region === r ? ' selected' : '') + '>' + tx('region.' + r + '.name') + '</option>').join('') + '</select>' +
        '<label class="kb-check"><input type="checkbox" data-filter="fav"' + (bookFilter.fav ? ' checked' : '') + '> ' + tx('book.filter.fav') + '</label></div>';
      if (root.KB_CLOUD && root.KB_CLOUD.enabled) html += '<p class="kb-db-note">' + tx('book.brands.note') + ' <a href="#/book/db">' + tx('book.brands.toDb') + '</a></p>';
      html += '<div id="brandList">' + brandList() + '</div>';
    } else if (tab === 'db') {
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
      html += '<p class="small">' + tx('book.count', rows.length) + '</p>' + (rows.length ? rows.map(recordCard).join('') : '<p class="empty">' + tx('book.records.empty') + '</p>');
    }
    return html;
  }
  function brandList() {
    const s = S.get(), q = bookFilter.q.trim().toLowerCase();
    const prefRegion = new Map(D.places.prefectures.map(p => [p.id, p.region]));
    const rows = D.catalog.brands.filter(b => (bookFilter.region === 'all' || prefRegion.get(b.pref) === bookFilter.region) && (!bookFilter.fav || s.favorites.includes(b.id)) &&
      (!q || ['name', 'brewery', 'place', 'type', 'desc'].map(k => t('brand.' + b.id + '.' + k)).join(' ').toLowerCase().includes(q)));
    return '<p class="small">' + tx('book.count', rows.length) + '</p><div class="grid kb-brands">' + rows.map(brandCard).join('') + '</div>';
  }

  /* ---------- Shared sake database (Supabase table sake_brands, searched by app.js) ---------- */
  const dbState = { q: '', area: '', rows: [], count: 0, status: 'idle', key: '' };
  function dbCard(b) {
    const ageOk = S.get().ageOk === true;
    const where = [prefName(b.pref), b.city].filter(Boolean).join('・');
    return '<article class="kb-db-item"><div><h3>' + esc(b.name) + (b.name_kana && b.name_kana !== b.name ? '<small>' + esc(b.name_kana) + '</small>' : '') + '</h3>' +
      '<p>' + esc(b.brewery) + '<span>' + esc(where) + '</span></p>' + (b.description ? '<p class="small">' + esc(b.description) + '</p>' : '') + '</div>' +
      '<div class="kb-db-actions">' + (ageOk ? '<a class="btn secondary" href="#/record?name=' + encodeURIComponent(b.name) + '&pref=' + b.pref + '">' + tx('book.brand.record') + '</a>' : '') +
      (b.url ? '<a class="kb-link" href="' + esc(b.url) + '" target="_blank" rel="noopener">' + tx('book.brand.official') + icon('link') + '</a>' : '') + '</div></article>';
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
    return heading(tx('learn.title'), t('learn.sub')) + '<p class="small">' + tx('learn.help') + '</p>' + D.catalog.lessons.map((l, i) =>
      '<a class="card chapter" href="#/lesson/' + i + '"><div class="thumb"><div class="art-frame">' + charImg(l.guide) + '</div></div><div class="copy"><span class="num">' + tx('learn.chapter', String(i + 1).padStart(2, '0')) + '</span><h3>' + tx('lesson.' + i + '.title') + '</h3><p>' + tx('lesson.' + i + '.sub') + '</p></div><div class="mark">' + (s.lessons.includes(i) ? tx('learn.done') : '›') + '</div></a>').join('');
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
      '<label class="btn kb-file">' + tx('settings.import') + '<input type="file" accept="application/json,.json" data-action="import" hidden></label>' +
      '<button class="btn secondary" data-action="undo"' + (S.hasBackup() ? '' : ' disabled') + '>' + tx('settings.undo') + '</button>' +
      '<button class="btn secondary kb-danger" data-action="reset">' + tx('settings.reset') + '</button></div>' +
      (s.ageOk !== null ? '<div class="row kb-gap"><button class="btn secondary" data-action="age-reset">' + tx('age.change') + '</button></div>' : '') + '</section>' +
      '<section class="panel"><h3>' + tx('settings.cloud') + '</h3><p class="small" data-cloud-status aria-live="polite">' + tx(root.KB_CLOUD && root.KB_CLOUD.enabled ? 'settings.cloud.checking' : 'settings.cloud.off') + '</p></section>' +
      '<section class="panel"><h3>' + tx('settings.about') + '</h3><p>' + tx('settings.about.body') + '</p><p class="note">' + tx('drink.note') + '</p>' +
      '<h3>' + tx('settings.sources') + '</h3><ul class="kb-sources"><li><a href="https://japansake.or.jp/" target="_blank" rel="noopener">' + tx('settings.source.jss') + '</a></li>' +
      '<li><a href="https://www.nta.go.jp/law/tsutatsu/kihon/sake/2-04.htm" target="_blank" rel="noopener">' + tx('settings.source.nta') + '</a></li>' +
      '<li><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">' + tx('settings.source.map') + '</a></li></ul>' +
      '<p class="note">' + tx('settings.version', root.KB_VERSION || 'dev') + '</p></section>';
  }

  function notFound() { return '<p class="empty"><a href="#/">' + tx('nav.home') + '</a></p>'; }

  /* ---------- Stamp result ---------- */
  function stampModal(result) {
    const { reaction, badges, record } = result;
    const name = prefName(record.pref), regionName = t('region.' + reaction.region + '.name');
    const line = t('react.' + reaction.kind + '.' + reaction.guide, name, regionName, t('pref.' + record.pref + '.desc'), reaction.cups);
    const isNew = reaction.cups === 1;
    return '<div class="kb-modal" role="dialog" aria-modal="true" aria-labelledby="stampTitle"><div class="kb-modal-card">' +
      '<div class="kb-stamp-anim">' + seal(record.pref, 'big press') + '</div>' +
      '<h2 id="stampTitle">' + (isNew ? tx('stamp.new') : tx('stamp.again', reaction.cups)) + '</h2><p class="kb-stamp-brand">' + esc(brandLabel(record)) + '</p>' +
      '<div class="kb-talk compact"><div class="kb-talk-art">' + charImg(reaction.guide, 'joy') + '</div><div class="kb-talk-box"><span class="kb-name">' + tx('char.' + reaction.guide + '.name') + '</span><p>' + esc(line) + '</p></div></div>' +
      (badges.length ? '<div class="kb-new-badges"><h3>' + tx('stamp.badges') + '</h3>' + badges.map(id => { const x = badgeText(id); return '<div class="kb-badge on"><span class="kb-badge-mark">★</span><b>' + esc(x.name) + '</b><small>' + esc(x.desc) + '</small></div>'; }).join('') + '</div>' : '') +
      '<div class="row kb-modal-actions"><button class="btn secondary" data-action="share" data-kind="stamp" data-id="' + esc(record.id) + '">' + icon('share') + tx('share.button') + '</button><button class="btn primary" data-action="close-modal">' + tx('stamp.close') + '</button></div>' +
      '</div></div>';
  }

  root.KB_VIEWS = Object.freeze({ title, home, map, pref, record, book, learn, lesson, settings, notFound, stampModal, brandResults, brandDbResults, brandDb, brandStep, brandList, dbList, dbState, getDraft, resetDraft: () => { draft = null; }, bookFilter, lessonState, lessonLines, choose, badgeText });
})(window);
