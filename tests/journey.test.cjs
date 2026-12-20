'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const places = require('../data/places.js');
const catalog = require('../data/catalog.js');

function localSearch(online = false) {
  const rows = fs.readFileSync(require.resolve('../supabase/seed/sake_brands.tsv'), 'utf8').trimEnd().split(/\r?\n/).map(row => row.split('\t'));
  const window = { KB_BRANDS: rows, navigator: { onLine: online }, KB_SUPABASE: online ? { url: 'https://example.invalid', key: 'test' } : null };
  vm.runInNewContext(fs.readFileSync(require.resolve('../game/cloud.js'), 'utf8'), {window});
  return window.KB_CLOUD.searchBrands;
}

test('every prefecture is searchable in the bundled catalog', async () => {
  const search = localSearch();
  const totals = await Promise.all(places.prefectures.map(async ({id}) => {
    const { count, rows } = await search({ prefs: [id] });
    assert.ok(count > 0 && rows.every(b => b.pref === id && b.name && b.brewery), id);
    return count;
  }));
  assert.equal(totals.reduce((a,b) => a + b), (await search()).count);
});

test('local brand matching handles kana, whitespace, multiple fields and paging', async () => {
  const search = localSearch();
  const result = await search({ q: 'ﾀﾞｯｻｲ　岩国' });
  assert.equal(result.rows[0].name, '獺祭');
  assert.equal((await search({ q: '獺祭', prefs: ['iwate'] })).count, 0);
  const first = await search({ limit: 2 });
  const second = await search({ offset: 1, limit: 1, offline: first.offline });
  assert.equal(second.rows[0].name, first.rows[1].name);
  assert.equal(second.count, first.count);
});

test('unavailable remote catalog falls back on page one without mixing result sets', async () => {
  const search = localSearch(true);
  assert.equal((await search()).offline, true);
  await assert.rejects(search({offset: 30}), /not configured/);
  assert.equal((await search({offset: 30, offline: true})).rows.length, 30);
});

test('art for every region and speaker is available without a network build', () => {
  const art = ['room', 'dawn', 'morning', 'moon', 'night', ...catalog.lessons.map((_,i) => 'lesson-' + i), 'stamps', 'vat', 'flask', 'kura', ...places.regions].map(id => 'journey/' + id);
  for (const [id, c] of Object.entries(catalog.characters)) {
    for (const form of c.forms) art.push('characters/' + id + '-' + form);
  }
  for (const id of art) {
    const buf = fs.readFileSync(require.resolve('../assets/' + id + '.webp'));
    assert.equal(buf.toString('ascii', 8, 12), 'WEBP', id);
    assert.ok(buf.length < 400000, id + ' must fit the offline cache');
  }
});

test('each prefecture rotates local brands at midnight Monday JST, even offline', () => {
  const { weeklyPick } = require('../game/rules.js');
  const brands = fs.readFileSync(require.resolve('../supabase/seed/sake_brands.tsv'), 'utf8').trimEnd().split(/\r?\n/).map(row => row.split('\t'));
  const start = Date.parse('2026-12-20T15:00:00Z');
  const week = 7 * 86400000;
  for (const {id} of places.prefectures) {
    const thisWeek = weeklyPick(brands, id, start);
    assert.equal(thisWeek.next, start + week);
    assert.deepEqual(weeklyPick(brands, id, start + week - 1), thisWeek);
    const local = new Set(brands.filter(b => b[3] === id).map(b => b[0]));
    const seen = new Set();
    for (let n = 0; n < Math.max(3,local.size); n++) {
      const pick = weeklyPick(brands, id, start + week * n);
      seen.add(pick.name);
      assert.ok(pick.brewery && typeof pick.city === "string");
      for (const lang of ['ja', 'en']) {
        assert.ok(require('../locales/' + lang + '/weekly.json')['weekly.' + id + (pick.angle ? '.' + pick.angle : '')]);
      }
    }
    assert.deepEqual(seen, local);
    const prior = weeklyPick(brands, id, start - 1);
    if (local.size > 1) assert.notEqual(prior.name, thisWeek.name);
    else assert.notEqual(prior.angle, thisWeek.angle);
  }
  assert.equal(weeklyPick([], 'akita'), null);
});
