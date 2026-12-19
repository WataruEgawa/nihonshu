'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const R = require('../game/rules.js');

function setup() {
  const map = new Map();
  const window = {
    KB_RULES: R,
    AI_HEART_CREATE_SAVE_SCHEMA: require('../engine/save-schema.js').createSaveSchema,
    AI_HEART_CREATE_SAVE_MANAGER: require('../engine/save-manager.js').createSaveManager,
    AI_HEART_CREATE_STATE_STORE: require('../engine/state-store.js').createStateStore,
    localStorage: { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) }
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../game/store.js'), 'utf8'), { window, console });
  window.KB_STORE.boot();
  return window.KB_STORE;
}
test('import cannot replace local age confirmation', () => {
  const store = setup();
  const copy = R.createState();
  copy.ageOk = true;
  assert.equal(store.importText(JSON.stringify(copy)), 0);
  assert.equal(store.get().ageOk, null);
  store.update(s => { s.ageOk = false; });
  assert.equal(store.importText(JSON.stringify(copy)), 0);
  assert.equal(store.get().ageOk, false);
});
test('undo cannot replace local age confirmation', () => {
  const store = setup();
  store.update(s => { s.ageOk = true; });
  store.backup();
  store.update(s => { s.ageOk = false; });
  assert.equal(store.undo(), true);
  assert.equal(store.get().ageOk, false);
});
test('journal import with records requires local confirmation', () => {
  const store = setup();
  const copy = R.createState();
  copy.ageOk = true;
  copy.records.push(R.makeRecord({ brand: null, name: 'test', pref: 'akita', grade: 'junmai', date: '2026-12-01', taste: { aroma: 3, sweet: 3, umami: 3, acid: 3, finish: 3 }, rating: 3 }, 'r1'));
  assert.equal(store.importText(JSON.stringify(copy)), null);
  store.update(s => { s.ageOk = true; });
  assert.equal(store.importText(JSON.stringify(copy)), 1);
  assert.equal(store.get().records.length, 1);
});

test('permanent deletion removes all learned and recorded data including the undo backup', () => {
  const store = setup();
  store.update(s => { s.ageOk = true; R.addExploration(s, 'akita'); });
  assert.equal(store.backup(), true);
  store.reset();
  assert.equal(store.hasBackup(), true);
  assert.equal(store.purge(), true);
  assert.equal(store.hasBackup(), false);
  assert.equal(store.undo(), false);
  assert.equal(store.get().explored.length, 0);
  assert.equal(store.get().records.length, 0);
  assert.equal(store.get().ageOk, true);
});
