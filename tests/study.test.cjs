'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { createDialogue } = require('../engine/dialogue.js');
const catalog = require('../data/catalog.js');
const rules = require('../game/rules.js');

function screens(ageOk, brands) {
  const state = { ...rules.createState(), ageOk };
  const window = {
    KB_DATA: { catalog, places: require('../data/places.js') }, KB_BRANDS:brands, KB_RULES:rules, KB_CLOUD:{enabled:false},
    KB_STORE: { get: () => state, update: fn => fn(state) },
    AI_HEART_CREATE_DIALOGUE: createDialogue, document:{documentElement:{}}, navigator:{ language:'ja' }
  };
  const context = vm.createContext({ window });
  for (const file of ['locales/catalog', 'ui/i18n', 'ui/art', 'ui/components', 'ui/study', 'ui/views']) {
    vm.runInContext(fs.readFileSync(require.resolve('../' + file + '.js'), 'utf8'), context);
  }
  return window;
}

test('weekly recommendations require local confirmation and open a prefilled entry', () => {
  const brands = [['名前 & +', 'なまえ', '酒蔵', 'akita', '秋田市']];
  for (const age of [null,false,true]) {
    const html = screens(age,brands).KB_VIEWS.pref('akita');
    assert.equal(html.includes('weekly-body'), age === true);
    assert.equal(html.includes('weekly gate'), age === null);
    if (age === true) {
      assert.ok(html.indexOf('weekly-body') < html.indexOf('panel reading'));
      assert.ok(html.includes('#/record?name=' + encodeURIComponent(brands[0][0]) + '&pref=akita'));
    }
  }
});

test('both checks are needed in each chapter, wrong answers can be retried, old buttons expire', () => {
  const w = screens(false,[]);
  const study = w.KB_STUDY, state = study.lessonState;
  for (const [i, l] of catalog.lessons.entries()) {
    const visit = study.lesson(i);
    assert.match(visit, /data-char="elena"/);
    assert.ok(visit.includes('data-char="' + l.guide + '"'));
    state.step = 1;
    assert.equal(new Set([0,1,2].map(n => { state.figure=n; return study.explore(); })).size, 3);
    for (const step of [2,3]) {
      state.step = step;
      state.picked = -1;
      const correct = step === 2 ? l.answer : l.applied;
      const buttons = () => [...study.lesson(i).matchAll(/data-action="choice" data-id="([^"]+)" data-turn="(\d+)"/g)].map(m => m.slice(1));
      const old = buttons();
      assert.equal(study.choose(...old[(correct + 1) % 3]), true);
      const retry = buttons();
      assert.equal(study.choose(...old[correct]), false);
      assert.equal(w.KB_STORE.get().lessons.length, i);
      assert.equal(study.choose(...retry[correct]), true);
      assert.equal(w.KB_STORE.get().lessons.length, i + (step === 3 ? 1 : 0));
      assert.ok(study.lesson(i).includes('answer correct'));
    }
  }
  assert.equal(w.KB_I18N.missing().length, 0);
});

test('all eight bottle templates build, escaped names never become markup', async () => {
  const { glass } = await import('../scripts/bottle-art.mjs');
  const w = screens(true,[]);
  assert.equal(catalog.bottles.length, 8);
  for (const id of catalog.bottles) {
    assert.ok(glass(id).includes('<svg'));
    const html = w.KB_UI.bottleFor({ name:'<b>x</b>', pref:'akita', bottle:id });
    assert.ok(html.includes('assets/bottles/' + id + '.svg'));
    assert.ok(!html.includes('<b>'));
    assert.ok(w.KB_I18N.has('bottle.' + id));
  }
});
