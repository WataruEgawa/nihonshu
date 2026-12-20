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
const withExplored = ids => { const s = R.createState(); s.explored = [...ids]; return s; };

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
    assert.ok([0, 1, 2].includes(l.applied));
    assert.ok(catalog.characters[l.guide].forms.includes(l.form));
    assert.ok(catalog.characters.elena.forms.includes(l.pupil));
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

test('culture stamps and titles do not require or reward drinking records', () => {
  const s = withRecords([rec({ pref: 'hokkaido' }), rec({ pref: 'hokkaido' }), rec({ pref: 'akita' })]);
  assert.equal(R.stampedPrefs(s).size, 0);
  assert.equal(R.cupsIn(s, 'hokkaido'), 2);
  assert.equal(R.earnedBadges(s).length, 0);
  assert.equal(R.addExploration(s, 'hokkaido'), true);
  assert.equal(R.addExploration(s, 'hokkaido'), false);
  assert.equal(R.addExploration(s, 'atlantis'), false);
  assert.equal(R.addExploration(s, 'akita'), true);
  assert.ok(R.validState(s));
  const badges = R.earnedBadges(s);
  assert.ok(badges.includes('first-cup'));
  assert.ok(badges.includes('region-hokkaido'));
  assert.ok(!badges.includes('region-tohoku'));
  assert.deepEqual(R.regionProgress(s).find(r => r.id === 'tohoku'), { id: 'tohoku', done: 1, total: 6 });
  const all = withExplored(places.prefectures.map(p => p.id));
  assert.equal(all.records.length, 0);
  for (const id of ['pref-5', 'pref-10', 'pref-24', 'pref-47']) assert.ok(R.earnedBadges(all).includes(id), id);
  for (const r of places.regions) assert.ok(R.earnedBadges(all).includes('region-' + r), r);
  assert.deepEqual(R.newBadges(s, s), []);
  s.records = [];
  assert.equal(R.stampedPrefs(s).size, 2, 'deleting journal entries does not delete learning stamps');
  const repeat = withRecords(Array.from({ length: 35 }, () => rec({ pref: 'akita' })));
  assert.equal(R.earnedBadges(repeat).length, 0);
});

test('v1 migration preserves existing records and previously earned stamps', () => {
  const old = withRecords([rec({ pref: 'hokkaido' }), rec({ pref: 'hokkaido' }), rec({ pref: 'akita' })]);
  old.version = 1; delete old.explored; old.ageOk = true;
  const schema = createSaveSchema({ version: R.SAVE_VERSION, migrations: {1: R.migrateV1, 2: R.migrateV2}, validate: R.validState });
  const migrated = schema.read(old);
  assert.equal(migrated.version, 3);
  assert.deepEqual(migrated.records, old.records);
  assert.deepEqual([...R.stampedPrefs(migrated)], ['hokkaido', 'akita']);
  assert.equal(migrated.ageOk, true);
  assert.equal(old.version, 1);
});

test('guide reactions use cultural exploration, not journal counts', () => {
  const empty = withExplored([]);
  const s1 = withExplored(['hokkaido']);
  assert.equal(R.reactions(empty, s1, 'hokkaido').kind, 'first');
  const s2 = withExplored(['hokkaido', 'akita']);
  const r2 = R.reactions(s1, s2, 'akita');
  assert.equal(r2.kind, 'new');
  assert.equal(r2.guide, catalog.regionGuide.tohoku);
  assert.equal(R.reactions(s2, s2, 'akita').kind, 'repeat');
  const before = withExplored(['hokkaido', 'tokushima', 'kagawa', 'ehime']);
  assert.equal(R.reactions(before, withExplored([...before.explored, 'kochi']), 'kochi').kind, 'region');
  const most = places.prefectures.slice(1).map(p => p.id);
  assert.equal(R.reactions(withExplored(most), withExplored([...most, 'hokkaido']), 'hokkaido').kind, 'all');
});

test('suggestions skip explored prefectures', () => {
  const s = withExplored(['yamagata']);
  for (let seed = 0; seed < 30; seed++) assert.notEqual(R.suggestPref(s, seed), 'yamagata');
  assert.equal(R.suggestPref(withExplored(places.prefectures.map(p => p.id))), null);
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
