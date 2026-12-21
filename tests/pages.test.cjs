'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const places = require('../data/places.js');
const catalog = require('../data/catalog.js');

test('guide pages cover every prefecture with escaped, absolute links', async () => {
  const { renderPages } = await import('../scripts/build-pages.mjs');
  const { loadCatalogs } = await import('../scripts/build-locales.mjs');
  const { catalogs } = await loadCatalogs();
  const brands = [['獺祭', 'だっさい', '旭酒造', 'yamaguchi', '岩国市'], ['<b>"x"</b>', '', 'テスト&蔵', 'yamaguchi', '']];
  const { pages, sitemap, robots } = renderPages({ places, catalog, text: catalogs.ja, brands, site: 'https://example.com/' });
  assert.equal(pages.length, 48);
  assert.equal(new Set(pages.map(p => p.path)).size, 48);
  const y = pages.find(p => p.path === '/sake/yamaguchi/').html;
  assert.match(y, /<title>山口県の日本酒｜酒蔵と銘柄2件/);
  assert.match(y, /<link rel="canonical" href="https:\/\/example.com\/sake\/yamaguchi\/">/);
  assert.match(y, /&lt;b&gt;&quot;x&quot;&lt;\/b&gt;/);
  assert.match(y, /テスト&amp;蔵/);
  assert.match(y, /お酒は20歳になってから/);
  assert.doesNotMatch(y, /rakuten|amazon/i);
  assert.match(pages.find(p => p.path === '/sake/tokyo/').html, /<h1>東京都の日本酒<\/h1>/);
  assert.match(pages.find(p => p.path === '/sake/hokkaido/').html, /<h1>北海道の日本酒<\/h1>/);
  assert.equal((sitemap.match(/<loc>/g) || []).length, 50);
  assert.match(robots, /Sitemap: https:\/\/example.com\/sitemap.xml/);
});
