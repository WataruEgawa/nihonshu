'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const places = require('../data/places.js');
const catalog = require('../data/catalog.js');
const R = require('../game/rules.js');

const root = path.resolve(__dirname, '..');
const load = async () => (await import(path.join(root, 'scripts/build-locales.mjs'))).loadCatalogs();

test('locale catalogs are complete and generated', async () => {
  const { catalogs, problems } = await load();
  const mod = await import(path.join(root, 'scripts/build-locales.mjs'));
  assert.deepEqual([...problems, ...mod.checkCatalogs(catalogs)], []);
  assert.equal(fs.readFileSync(path.join(root, 'locales/catalog.js'), 'utf8'), mod.render(catalogs), 'run npm run locales');
});

test('every data ID has its text', async () => {
  const { catalogs: { ja } } = await load();
  const need = [];
  for (const r of places.regions) need.push(...['name', 'tag', 'desc'].map(k => `region.${r}.${k}`));
  for (const p of places.prefectures) need.push(`pref.${p.id}.name`, `pref.${p.id}.desc`);
  for (const b of catalog.brands) need.push(...['name', 'brewery', 'place', 'type', 'desc', 'label'].map(k => `brand.${b.id}.${k}`));
  for (const g of catalog.grades) need.push(`grade.${g}`);
  for (const a of catalog.axes) need.push(`axis.${a}`, `axis.${a}.low`, `axis.${a}.high`);
  for (const c of Object.keys(catalog.characters)) need.push(...['name', 'role', 'profile'].map(k => `char.${c}.${k}`), `greet.${c}`, ...['all', 'region', 'first', 'new', 'repeat'].map(k => `react.${k}.${c}`));
  catalog.lessons.forEach((l, i) => {
    need.push(...['title', 'sub', 'ask', 'reply', 'task', 'extra', 'q', 'a0', 'a1', 'a2', 'hint', 'why', 'case', 'c0', 'c1', 'c2', 'clue', 'explain', 'recap'].map(k => `lesson.${i}.${k}`));
    for (const k of [0,1,2]) need.push(`lesson.${i}.tab${k}`, `lesson.${i}.detail${k}`);
  });
  for (const b of R.badgeDefs) if (!b.id.startsWith('region-')) need.push(`badge.${b.id}.name`, `badge.${b.id}.desc`);
  const missing = need.filter(id => typeof ja[id] !== 'string');
  assert.deepEqual(missing, []);
});

test('literal text IDs used by the UI exist', async () => {
  const { catalogs: { ja } } = await load();
  const used = new Set();
  for (const f of fs.readdirSync(path.join(root, 'ui'))) {
    const src = fs.readFileSync(path.join(root, 'ui', f), 'utf8');
    for (const m of src.matchAll(/\b(?:t|tx)\('([a-z0-9.-]+)'[,)]/g)) used.add(m[1]);
  }
  assert.ok(used.size > 50);
  assert.deepEqual([...used].filter(id => typeof ja[id] !== 'string'), []);
});
