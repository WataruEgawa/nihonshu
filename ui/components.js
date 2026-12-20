/* Shared view helpers: escaping, character art, icons, stamp seal and the tile map of Japan. */
(function (root) {
  'use strict';
  const { t } = root.KB_I18N;
  const D = root.KB_DATA;

  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const tx = (id, ...a) => esc(t(id, ...a));

  function charSrc(id, form) {
    const c = D.catalog.characters[id];
    const f = c.forms.includes(form) ? form : c.forms[0];
    return 'assets/characters/' + id + '-' + f + '.webp';
  }
  function charImg(id, form, cls = '') {
    const src = charSrc(id, form);
    const name = t('char.' + id + '.name');
    if (!src) return '<span class="kb-monogram ' + cls + '" data-char="' + id + '" role="img" aria-label="' + esc(name) + '">' + esc(name.slice(0, 1)) + '</span>';
    return '<img class="kb-char ' + cls + '" src="' + esc(src) + '" alt="' + esc(name) + '" data-char="' + id + '" decoding="async" draggable="false">';
  }

  const ICONS = {
    system: '<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
    dark: '<path d="M21 14a9.4 9.4 0 0 1-11-11A9.4 9.4 0 1 0 21 14Z"/>',
    home: '<path d="M3 10 12 3l9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    record: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>',
    book: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h3"/>',
    learn: '<path d="M12 6C8 2 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-2-10 2v15"/>',
    settings: '<path d="m10 2-.7 2.5-2 .9-2.4-1.1-2.1 3.6 2 1.8v4.6l-2 1.8 2.1 3.6 2.4-1.1 2 .9L10 22h4l.7-2.5 2-.9 2.4 1.1 2.1-3.6-2-1.8V9.7l2-1.8-2.1-3.6-2.4 1.1-2-.9L14 2Z"/><circle cx="12" cy="12" r="3.5"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    plus: '<path d="M12 4v16M4 12h16"/>',
    stamp: '<path d="M4 21h16M3 17v-2a3 3 0 0 1 3-3h3.5C11 9 8 8 8 6a4 4 0 0 1 8 0c0 2-3 3-1.5 6H18a3 3 0 0 1 3 3v2Z"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    link: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  const icon = (name, cls = '') => '<svg class="kb-icon ' + cls + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';

  // Small, one-colour prints echo the regional postcards.
  const prints = {
    hokkaido: '<circle cx="39" cy="7" r="6"/><path d="M1 18Q14 5 31 14T59 15V21H1ZM13 12V5h3v7Zm-3-6 5-5 5 5Z"/>',
    tohoku: '<path d="M2 21 11 9H7l6-8 6 8h-4l9 12Zm39 0 7-9h-3l6-8 6 8h-3l6 9ZM17 15 31 2l14 13h-6v6H24v-6Zm12-2v8h4v-8Z" fill-rule="evenodd"/><circle cx="22" cy="4" r="2"/>',
    kanto: '<path d="M5 21 14 12v-2h-2V7h3l2-7 2 7h3v3h-2v2l9 9h-5l-7-6-7 6ZM30 7l12-5 12 5-6 1v3l8 3-7 1v6H35v-6l-7-1 8-3V8Z"/>',
    chubu: '<circle cx="40" cy="7" r="6"/><path d="M1 21 22 2l9 9 5-3 11 9 5-3 7 7H1M15 12l5-1 2 2 3-3 5 3-8-8Z" fill-rule="evenodd"/>',
    kinki: '<path d="M30 0 32 4 45 8H15L28 4ZM20 9H40V11L48 14H12L20 11ZM19 15H41V18L51 21H9L19 18Z"/>',
    chugoku: '<path d="M10 1Q30 5 50 1L47 6H32V10H46V13H14V10H28V6H13ZM19 6H23L22 21H17ZM37 6H41L43 21H38Z"/><circle cx="6" cy="15" r="5"/>',
    shikoku: '<path fill="none" stroke="currentColor" stroke-width="2.8" d="M2 14H58M15 20V1M45 20V1M2 9 15 3Q30 21 45 3L58 9M3 19q4-4 9 0t9 0t9 0t9 0t9 0t9 0"/>',
    kyushu: '<path d="M1 21 17 13 24 8H37L45 15 59 21ZM26 6C15 1 30-2 40 3L31 4 35 6Z"/><circle cx="9" cy="7" r="5"/>'
  };
  function seal(prefId, cls = '') {
    const name = t('pref.' + prefId + '.name');
    const small = name.length > 4 ? ' small' : '';
    const { region } = D.places.prefectures.find(p => p.id === prefId);
    return '<span class="kb-seal ' + cls + small + '" role="img" aria-label="' +
      esc(t('stamp.title', name)) + ' · ' + tx(cls.includes('empty') ? 'map.legend.todo' : 'map.legend.done') +
      '"><svg viewBox="0 0 60 23" aria-hidden="true">' + prints[region] + '</svg><span>' + esc(name) + '</span></span>';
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
  function bottleFor(rec) {
    const brand = rec.brand && D.catalog.brands.find(b => b.id === rec.brand);
    const name = brand ? t('brand.' + brand.id + '.label') : (rec.name || '').trim().split(/\s/)[0];
    return root.KB_ART.bottle({ name, pref: brand ? brand.pref : rec.pref || '', id: rec.bottle });
  }

  function heading(title, sub) { return '<div class="section"><h2>' + title + '</h2><small>' + sub + '</small></div>'; }

  root.KB_UI = Object.freeze({ esc, tx, charSrc, charImg, icon, seal, stars, tasteBars, japanMap, brandLabel, bottleFor, heading, prefShort });
})(window);
