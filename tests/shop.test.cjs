'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const create = require('../game/shop.js');

const RID = '1a2b3c4d.5e6f7a8b.1a2b3c4d.5e6f7a8b';

test('no configuration shows no links', () => {
  for (const cfg of [null, undefined, {}, { rakuten: '', amazon: '' }]) {
    const s = create(cfg);
    assert.equal(s.enabled, false);
    assert.deepEqual(s.links('獺祭', '旭酒造'), []);
  }
});

test('malformed IDs are ignored', () => {
  const s = create({ rakuten: 'abc"><script>', amazon: 'evil&tag=x' });
  assert.equal(s.enabled, false);
  assert.deepEqual(s.links('獺祭', '旭酒造'), []);
});

test('rakuten link wraps a mall search for the brand', () => {
  const [l] = create({ rakuten: RID }).links('獺祭', '旭酒造');
  assert.equal(l.id, 'rakuten');
  const u = new URL(l.url);
  assert.equal(u.origin + u.pathname, 'https://hb.afl.rakuten.co.jp/hgc/' + RID + '/');
  assert.equal(u.searchParams.get('pc'), 'https://search.rakuten.co.jp/search/mall/' + encodeURIComponent('獺祭 旭酒造 日本酒') + '/');
});

test('amazon link carries the tag', () => {
  const s = create({ amazon: 'kagile-22' });
  assert.equal(s.amazon, true);
  const [l] = s.links('八海山', '八海醸造');
  const u = new URL(l.url);
  assert.equal(u.hostname, 'www.amazon.co.jp');
  assert.equal(u.searchParams.get('k'), '八海山 日本酒');
  assert.equal(u.searchParams.get('tag'), 'kagile-22');
});

test('both shops, empty name gives nothing', () => {
  const s = create({ rakuten: RID, amazon: 'kagile-22' });
  assert.deepEqual(s.links('獺祭').map(l => l.id), ['rakuten', 'amazon']);
  assert.deepEqual(s.links('  '), []);
});
