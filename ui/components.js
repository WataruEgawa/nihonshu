/* Shared view helpers: escaping, character art, icons, stamp seal and the tile map of Japan. */
(function (root) {
  'use strict';
  const { t } = root.KB_I18N;
  const D = root.KB_DATA;
  const ASSETS = (root.KB_ASSETS && root.KB_ASSETS.characters) || {};

  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const tx = (id, ...a) => esc(t(id, ...a));

  // Character art. Full illustrations are imported at build time (see build.mjs); locally only a few stand images exist.
  function charSrc(id, form) {
    const c = D.catalog.characters[id];
    const f = c.forms.includes(form) ? form : c.forms[0];
    const key = id + '-' + f;
    if (ASSETS[key]) return 'assets/characters/' + key + '.' + ASSETS[key];
    const def = id + '-' + c.forms[0];
    if (ASSETS[def]) return 'assets/characters/' + def + '.' + ASSETS[def];
    return c.fallback;
  }
  function charImg(id, form, cls = '') {
    const src = charSrc(id, form);
    const name = t('char.' + id + '.name');
    if (!src) return '<span class="kb-monogram ' + cls + '" data-char="' + id + '" role="img" aria-label="' + esc(name) + '">' + esc(name.slice(0, 1)) + '</span>';
    return '<img class="kb-char ' + cls + '" src="' + esc(src) + '" alt="' + esc(name) + '" data-char="' + id + '" decoding="async" draggable="false">';
  }

  const ICONS = {
    home: '<path d="M3 10 12 3l9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    record: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/>',
    learn: '<path d="M12 6C8 2 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-2-10 2v15"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    link: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  const icon = (name, cls = '') => '<svg class="kb-icon ' + cls + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';

  // Round seal stamp with the prefecture name.
  function seal(prefId, cls = '') {
    const name = t('pref.' + prefId + '.name');
    const small = name.length > 4 ? ' small' : '';
    return '<span class="kb-seal ' + cls + small + '" aria-label="' + esc(t('stamp.title', name)) + '"><span>' + esc(name) + '</span></span>';
  }

  function stars(n, label) {
    let s = '<span class="kb-stars" role="img" aria-label="' + esc(label + ' ' + n + '/5') + '">';
    for (let i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '">★</i>';
    return s + '</span>';
  }

  function tasteBars(taste) {
    return '<div class="kb-taste">' + D.catalog.axes.map(a => '<span><b>' + tx('axis.' + a) + '</b><i><em style="width:' + taste[a] * 20 + '%"></em></i></span>').join('') + '</div>';
  }

  function prefShort(id) {
    const name = t('pref.' + id + '.name');
    return root.KB_I18N.lang === 'ja' ? name : name.slice(0, 3);
  }

  // Map of Japan with real prefecture shapes (data/japan-map.js, from Natural Earth).
  // Small prefectures get an invisible, larger tap area; Okinawa sits in an inset.
  function japanMap(stamped) {
    const M = D.japanMap, regionOf = new Map(D.places.prefectures.map(p => [p.id, p.region]));
    const order = D.places.prefectures.map(p => p.id).sort((a, b) => M.prefs[b].area - M.prefs[a].area);
    let out = '<svg class="kb-jmap" viewBox="0 0 ' + M.w + ' ' + M.h + '" role="group" aria-label="' + tx('map.title') + '">' +
      '<rect class="kb-jmap-inset" x="' + M.inset.x + '" y="' + M.inset.y + '" width="' + M.inset.w + '" height="' + M.inset.h + '" rx="10"/>';
    for (const id of order) {
      const p = M.prefs[id], on = stamped.has(id), name = t('pref.' + id + '.name');
      out += '<a href="#/pref/' + id + '" class="kb-pref r-' + regionOf.get(id) + (on ? ' on' : '') + '" aria-label="' + esc(name + '・' + (on ? t('map.legend.done') : t('map.legend.todo'))) + '">' +
        '<path d="' + p.d + '"/>' + (p.area < 1400 ? '<circle class="hit" cx="' + p.lx + '" cy="' + p.ly + '" r="18"/>' : '') + '<title>' + esc(name) + '</title></a>';
    }
    // Labels for stamped prefectures, drawn last so they sit on top.
    for (const id of order) {
      if (!stamped.has(id)) continue;
      const p = M.prefs[id];
      out += '<g class="kb-pref-label" aria-hidden="true"><circle cx="' + p.lx + '" cy="' + p.ly + '" r="7"/><text x="' + p.lx + '" y="' + (p.ly - 14) + '">' + esc(prefShort(id)) + '</text></g>';
    }
    return out + '</svg>';
  }

  function brandLabel(rec) { return rec.brand ? t('brand.' + rec.brand + '.name') : rec.name; }
  function bottleFor(rec, key) {
    const brand = rec.brand ? D.catalog.brands.find(b => b.id === rec.brand) : null;
    const label = rec.brand ? t('brand.' + rec.brand + '.label') : (rec.name || '').replace(/\s.*$/, '');
    const color = brand ? brand.color : '#5b5f52';
    return root.KB_ART.bottle({ color, label: esc(label.slice(0, 4)), caption: esc(t('pref.' + rec.pref + '.name')) }, key);
  }

  function heading(title, sub) { return '<div class="section"><h2>' + title + '</h2><small>' + sub + '</small></div>'; }

  root.KB_UI = Object.freeze({ esc, tx, charSrc, charImg, icon, seal, stars, tasteBars, japanMap, brandLabel, bottleFor, heading, prefShort });
})(window);
