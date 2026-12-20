/* 酒蔵紀行 game rules: save shape, stamps, titles and guide reactions.
   Pure functions with no DOM or storage access, so they run in the browser and in node tests. */
(function (root) {
  'use strict';
  const isNode = typeof module === 'object' && module.exports;
  const places = isNode ? require('../data/places.js') : root.KB_DATA.places;
  const catalog = isNode ? require('../data/catalog.js') : root.KB_DATA.catalog;
  const { createEventRegistry } = isNode ? require('../engine/event-engine.js') : { createEventRegistry: null };

  const SAVE_VERSION = 3;
  const prefById = new Map(places.prefectures.map(p => [p.id, p]));
  const brandById = new Map(catalog.brands.map(b => [b.id, b]));
  const LIMITS = Object.freeze({ name: 80, place: 80, memo: 600, records: 5000 });

  function createState(now = new Date()) {
    return { version: SAVE_VERSION, ageOk: null, records: [], explored: [], favorites: [], lessons: [], badgesSeen: [], createdAt: now.toISOString() };
  }

  const isText = (v, max) => v === null || (typeof v === 'string' && v.length <= max);
  const isScore = v => Number.isInteger(v) && v >= 1 && v <= 5;
  const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

  function validBaseRecord(r) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !r.id) return false;
    if (!prefById.has(r.pref) || !isDate(r.date)) return false;
    if (r.brand !== null && !brandById.has(r.brand)) return false;
    if (r.brand === null && !(typeof r.name === 'string' && r.name.trim())) return false;
    if (r.brand !== null && brandById.get(r.brand).pref !== r.pref) return false;
    if (!isText(r.name, LIMITS.name) || !isText(r.place, LIMITS.place) || !isText(r.memo, LIMITS.memo)) return false;
    if (!catalog.grades.includes(r.grade)) return false;
    if (!r.taste || typeof r.taste !== 'object' || !catalog.axes.every(a => isScore(r.taste[a]))) return false;
    return isScore(r.rating);
  }

  function validRecord(r) {
    return validBaseRecord(r) && (r.bottle === null || catalog.bottles.includes(r.bottle));
  }

  function validState(s) {
    return !!s && typeof s === 'object' && s.version === SAVE_VERSION &&
      (s.ageOk === null || typeof s.ageOk === 'boolean') &&
      Array.isArray(s.records) && s.records.length <= LIMITS.records && s.records.every(validRecord) &&
      new Set(s.records.map(r => r.id)).size === s.records.length &&
      Array.isArray(s.explored) && s.explored.every(id => prefById.has(id)) && new Set(s.explored).size === s.explored.length &&
      Array.isArray(s.favorites) && s.favorites.every(id => brandById.has(id)) &&
      Array.isArray(s.lessons) && s.lessons.every(i => Number.isInteger(i) && i >= 0 && i < catalog.lessons.length) &&
      Array.isArray(s.badgesSeen) && s.badgesSeen.every(x => typeof x === 'string');
  }

  // The pilot (v0.3 to v1.2) stored finished lessons and favorite brand indexes in two plain arrays.
  const LEGACY_BRAND_ORDER = ['dewazakura-oka', 'hakkaisan', 'masumi', 'gekkeikan', 'hakutsuru'];
  function fromLegacy({ done = [], fav = [] } = {}, now = new Date()) {
    const s = createState(now);
    s.lessons = [...new Set((Array.isArray(done) ? done : []).filter(i => Number.isInteger(i) && i >= 0 && i < catalog.lessons.length))].sort((a, b) => a - b);
    s.favorites = [...new Set((Array.isArray(fav) ? fav : []).map(i => LEGACY_BRAND_ORDER[i]).filter(Boolean))];
    return s;
  }

  const clean = (v, max) => {
    const t = typeof v === 'string' ? v.trim().slice(0, max) : '';
    return t ? t : null;
  };

  // Turns form input into a stored record. Returns null when the input cannot become a valid record.
  function makeRecord(input, id) {
    const brand = input.brand && brandById.has(input.brand) ? input.brand : null;
    const pref = brand ? brandById.get(brand).pref : input.pref;
    const taste = {};
    for (const a of catalog.axes) taste[a] = Math.min(5, Math.max(1, Math.round(Number(input.taste && input.taste[a]) || 3)));
    const r = {
      id,
      brand,
      bottle: catalog.bottles.includes(input.bottle) ? input.bottle : null,
      name: brand ? null : clean(input.name, LIMITS.name),
      pref,
      grade: catalog.grades.includes(input.grade) ? input.grade : 'unknown',
      date: input.date,
      place: clean(input.place, LIMITS.place),
      taste,
      rating: Math.min(5, Math.max(1, Math.round(Number(input.rating) || 3))),
      memo: clean(input.memo, LIMITS.memo)
    };
    return validRecord(r) ? r : null;
  }

  // Preserve stamps already earned in v1 while making future stamps independent of consumption.
  function migrateV1(s) {
    if (!Array.isArray(s.records) || !s.records.every(validBaseRecord)) return null;
    return { ...s, version: 2, explored: [...new Set(s.records.map(r => r.pref))] };
  }
  function migrateV2(s) {
    if (!Array.isArray(s.records) || !s.records.every(validBaseRecord)) return null;
    return { ...s, version: 3, records: s.records.map(r => ({ ...r, bottle: null })) };
  }
  function stampedPrefs(state) { return new Set(state.explored); }
  function addExploration(state, pref) {
    if (!prefById.has(pref) || state.explored.includes(pref)) return false;
    state.explored.push(pref);
    return true;
  }
  function cupsIn(state, pref) { return state.records.filter(r => r.pref === pref).length; }
  function prefsOf(region) { return places.prefectures.filter(p => p.region === region).map(p => p.id); }

  function regionProgress(state) {
    const stamped = stampedPrefs(state);
    return places.regions.map(id => {
      const all = prefsOf(id);
      return { id, done: all.filter(p => stamped.has(p)).length, total: all.length };
    });
  }

  // Titles. Each has a stable id; region titles are generated from the region list.
  const badgeDefs = [
    { id: 'first-cup', when: s => stampedPrefs(s).size >= 1 },
    { id: 'pref-5', when: s => stampedPrefs(s).size >= 5 },
    { id: 'pref-10', when: s => stampedPrefs(s).size >= 10 },
    { id: 'pref-24', when: s => stampedPrefs(s).size >= 24 },
    { id: 'pref-47', when: s => stampedPrefs(s).size >= 47 },
    { id: 'lessons-all', when: s => s.lessons.length >= catalog.lessons.length },
    ...places.regions.map(region => ({ id: 'region-' + region, region, when: s => { const st = stampedPrefs(s); return prefsOf(region).every(p => st.has(p)); } }))
  ];

  function earnedBadges(state) { return badgeDefs.filter(b => b.when(state)).map(b => b.id); }
  function newBadges(before, after) {
    const had = new Set(earnedBadges(before));
    return earnedBadges(after).filter(id => !had.has(id));
  }

  // The guide's reaction after completing a cultural exploration, chosen by the shared AI HEART event registry (highest priority wins).
  function createReactions(factory) {
    const events = factory();
    const regionOf = pref => prefById.get(pref).region;
    events.register({ id: 'all', priority: 100, when: c => !c.before.has('pref-47') && c.after.has('pref-47') });
    events.register({ id: 'region', priority: 90, when: c => { const id = 'region-' + regionOf(c.pref); return !c.before.has(id) && c.after.has(id) ? regionOf(c.pref) : false; } });
    events.register({ id: 'first', priority: 95, when: c => c.isNew && c.count === 1 });
    events.register({ id: 'new', priority: 50, when: c => c.isNew });
    return function react(before, after, pref) {
      const c = { before: new Set(earnedBadges(before)), after: new Set(earnedBadges(after)), pref, count: stampedPrefs(after).size, isNew: !stampedPrefs(before).has(pref) && stampedPrefs(after).has(pref) };
      const kind = events.dispatch(c, () => 'repeat');
      const region = regionOf(pref);
      return { kind, guide: catalog.regionGuide[region], pref, region };
    };
  }
  // event-engine stores frozen definitions; run() returns the event id.
  function reactionFactory(create) {
    return () => {
      const reg = create();
      return {
        register: def => reg.register({ ...def, run: () => def.id }),
        dispatch: (state, fallback) => reg.dispatch(state, fallback),
        list: () => reg.list()
      };
    };
  }

  // Monday 00:00 in Japan. Rotate through unique local brands without relying on a
  // remote sort order, browser time zone, personal journal or consumption history.
  const weekMs = 7 * 86400000;
  const monday = Date.UTC(2026, 11, 21) - 9 * 3600000; // First editorial picks
  function weeklyPick(brands, pref, now = Date.now()) {
    const week = Math.floor((now - monday) / weekMs);
    const rows = new Map();
    for (const row of brands) if (row[3] === pref && !rows.has(row[0])) rows.set(row[0], row);
    if (!rows.size) return null;
    const index = n => ((week % n) + n) % n;
    const [name, kana, brewery, , city] = [...rows.values()][index(rows.size)];
    const angle = rows.size === 1 ? index(3) : 0;
    return { name, kana, brewery, city, pref, angle, next: monday + (week + 1) * weekMs };
  }

  function suggestPref(state, seed = 0) {
    const stamped = stampedPrefs(state);
    const open = places.prefectures.filter(p => !stamped.has(p.id));
    if (!open.length) return null;
    // Prefer prefectures that have a brand in the guide, then rotate daily.
    const withBrand = open.filter(p => catalog.brands.some(b => b.pref === p.id));
    const pool = withBrand.length ? withBrand : open;
    return pool[Math.abs(seed) % pool.length].id;
  }

  const api = {
    SAVE_VERSION, LIMITS, createState, validState, validRecord, fromLegacy, makeRecord,
    weeklyPick, migrateV1, migrateV2, addExploration, stampedPrefs, cupsIn, prefsOf, regionProgress, badgeDefs, earnedBadges, newBadges,
    createReactions: create => createReactions(reactionFactory(create)), suggestPref
  };
  if (isNode) {
    api.reactions = api.createReactions(createEventRegistry);
    module.exports = api;
  } else root.KB_RULES = api;
})(typeof window !== 'undefined' ? window : globalThis);
