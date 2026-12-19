'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const places = require('../data/places.js');
const catalog = require('../data/catalog.js');
const R = require('../game/rules.js');
const { createSaveSchema } = require('../engine/save-schema.js');
const { createSaveManager } = require('../engine/save-manager.js');
const { createStateStore } = require('../engine/state-store.js');

const taste = { aroma: 3, sweet: 2, umami: 4, acid: 3, finish: 5 };
let n = 0;
const rec = (over = {}) => R.makeRecord({ brand: null, name: 'テスト酒', pref: 'yamagata', grade: 'junmai', date: '2026-12-01', taste, rating: 4, memo: 'うまい', ...over }, 'id' + (++n));
const withRecords = list => { const s = R.createState(new Date('2026-12-01T00:00:00Z')); s.records = list; return s; };

test('47 prefectures with unique tiles inside the grid', () => {
  assert.equal(places.prefectures.length, 47);
  assert.equal(new Set(places.prefectures.map(p => p.id)).size, 47);
  assert.equal(new Set(places.prefectures.map(p => p.x + ',' + p.y)).size, 47);
  for (const p of places.prefectures) {
    assert.ok(places.regions.includes(p.region), p.id);
    assert.ok(p.x >= 0 && p.x < places.grid.cols && p.y >= 0 && p.y < places.grid.rows, p.id);
  }
});

test('catalog references are consistent', () => {
  const prefIds = new Set(places.prefectures.map(p => p.id));
  for (const b of catalog.brands) assert.ok(prefIds.has(b.pref), b.id);
  assert.equal(new Set(catalog.brands.map(b => b.id)).size, catalog.brands.length);
  for (const l of catalog.lessons) {
    assert.ok(catalog.characters[l.guide]);
    assert.ok([0, 1, 2].includes(l.answer));
    for (const [who, form] of l.lines) assert.ok(catalog.characters[who].forms.includes(form), who + ' ' + form);
  }
  for (const r of places.regions) assert.ok(catalog.characters[catalog.regionGuide[r]], r);
});

test('a new state is valid and records are validated', () => {
  const s = R.createState();
  assert.ok(R.validState(s));
  const r = rec();
  assert.ok(r && R.validRecord(r));
  assert.equal(r.brand, null);
  assert.equal(rec({ name: '  ' }), null, 'custom brand needs a name');
  assert.equal(rec({ pref: 'atlantis' }), null, 'unknown prefecture');
  assert.equal(rec({ date: '2026/12/01' }), null, 'bad date');
  const listed = R.makeRecord({ brand: 'dassai-23', pref: 'hokkaido', date: '2026-12-01', taste, rating: 9 }, 'x');
  assert.equal(listed.pref, 'yamaguchi', 'listed brand forces its own prefecture');
  assert.equal(listed.name, null);
  assert.equal(listed.rating, 5, 'rating is clamped');
  assert.equal(listed.grade, 'unknown');
});

test('pilot saves migrate lessons and favorites', () => {
  const s = R.fromLegacy({ done: [0, 3, 3, 99, -1, 'x'], fav: [1, 4, 7] });
  assert.deepEqual(s.lessons, [0, 3]);
  assert.deepEqual(s.favorites, ['hakkaisan', 'hakutsuru']);
  assert.ok(R.validState(s));
});

test('stamps, regions and titles', () => {
  const s = withRecords([rec({ pref: 'hokkaido' }), rec({ pref: 'hokkaido' }), rec({ pref: 'akita' })]);
  assert.equal(R.stampedPrefs(s).size, 2);
  assert.equal(R.cupsIn(s, 'hokkaido'), 2);
  const badges = R.earnedBadges(s);
  assert.ok(badges.includes('first-cup'));
  assert.ok(badges.includes('region-hokkaido'));
  assert.ok(!badges.includes('region-tohoku'));
  const tohoku = R.regionProgress(s).find(r => r.id === 'tohoku');
  assert.deepEqual(tohoku, { id: 'tohoku', done: 1, total: 6 });
  const all = withRecords(places.prefectures.map(p => rec({ pref: p.id })));
  const earned = R.earnedBadges(all);
  for (const id of ['pref-5', 'pref-10', 'pref-24', 'pref-47']) assert.ok(earned.includes(id), id);
  for (const r of places.regions) assert.ok(earned.includes('region-' + r), r);
  assert.deepEqual(R.newBadges(s, s), []);
  const repeat = withRecords(Array.from({ length: 35 }, () => rec({ pref: 'akita' })));
  assert.ok(!R.earnedBadges(repeat).some(id => id.startsWith('records-')), 'no quantity rewards');
});

test('guide reactions use the shared event registry priorities', () => {
  const empty = withRecords([]);
  const first = rec({ pref: 'hokkaido' });
  const s1 = withRecords([first]);
  assert.equal(R.reactions(empty, s1, first).kind, 'first', 'first cup wins over region complete');
  const second = rec({ pref: 'akita' });
  const s2 = withRecords([first, second]);
  const r2 = R.reactions(s1, s2, second);
  assert.equal(r2.kind, 'new');
  assert.equal(r2.guide, catalog.regionGuide.tohoku);
  const third = rec({ pref: 'akita' });
  const s3 = withRecords([first, second, third]);
  const r3 = R.reactions(s2, s3, third);
  assert.equal(r3.kind, 'repeat');
  assert.equal(r3.cups, 2);
  const shikoku = ['tokushima', 'kagawa', 'ehime'].map(p => rec({ pref: p }));
  const before = withRecords([first, ...shikoku]);
  const last = rec({ pref: 'kochi' });
  assert.equal(R.reactions(before, withRecords([first, ...shikoku, last]), last).kind, 'region');
  const most = places.prefectures.slice(1).map(p => rec({ pref: p.id }));
  const lastOne = rec({ pref: 'hokkaido' });
  assert.equal(R.reactions(withRecords([...most]), withRecords([...most, lastOne]), lastOne).kind, 'all');
});

test('suggestions skip stamped prefectures', () => {
  const s = withRecords([rec({ pref: 'yamagata' })]);
  for (let seed = 0; seed < 30; seed++) assert.notEqual(R.suggestPref(s, seed), 'yamagata');
  assert.equal(R.suggestPref(withRecords(places.prefectures.map(p => rec({ pref: p.id })))), null);
});

test('engine save manager round-trips a state and refuses future versions', () => {
  const mem = new Map();
  const storage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
  const schema = createSaveSchema({ version: R.SAVE_VERSION, validate: R.validState });
  const saves = createSaveManager({ storage, validate: R.validState, activeKey: 'a', slotPrefix: 'b', slotCount: 1, schema });
  const store = createStateStore({ validate: R.validState });
  store.replace(withRecords([rec()]));
  assert.equal(saves.save(store.get()), true);
  assert.equal(saves.load().records.length, 1);
  assert.throws(() => store.update(d => { d.records.push({ id: 'bad' }); }), TypeError, 'invalid edits are rejected');
  assert.equal(store.get().records.length, 1);
  assert.ok(saves.saveSlot(1, store.get()));
  mem.set('a', JSON.stringify({ ...store.get(), version: R.SAVE_VERSION + 1 }));
  assert.equal(saves.load(), null);
  assert.equal(saves.save(store.get()), false, 'never overwrite a save from a newer version');
  assert.equal(schema.read({ ...store.get(), records: [{ id: 'x' }] }), null);
});

test('map of Japan has a shape and a label point for every prefecture', () => {
  const map = require('../data/japan-map.js');
  for (const p of places.prefectures) {
    const s = map.prefs[p.id];
    assert.ok(s && /^M[\d. L]+Z/.test(s.d), p.id);
    assert.ok(s.lx >= 0 && s.lx <= map.w && s.ly >= 0 && s.ly <= map.h, p.id + ' label inside');
    assert.ok(s.area > 0, p.id);
  }
});
