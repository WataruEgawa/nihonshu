/* Affiliate "buy this sake" links. Reads window.KB_SHOP ({ rakuten, amazon }) written by build.mjs
   from the RAKUTEN_AFFILIATE_ID and AMAZON_ASSOCIATE_TAG environment variables. With neither set,
   no link is shown anywhere. No DOM or storage access, so it can be tested in node.
   Links are search pages (not a specific product), so they never point at a sold-out or wrong item. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.KB_SHOP_LINKS = factory(root.KB_SHOP);
})(typeof window !== 'undefined' ? window : globalThis, function (config) {
  'use strict';
  // Rakuten affiliate IDs look like 1a2b3c4d.5e6f7a8b.1a2b3c4d.5e6f7a8b; Amazon tags like name-22.
  const RAKUTEN = /^[0-9a-f]{8}(\.[0-9a-f]{8}){3}$/i;
  const AMAZON = /^[a-z0-9-]{1,40}-2[0-9]$/i;
  const rakuten = config && RAKUTEN.test(config.rakuten || '') ? config.rakuten : '';
  const amazon = config && AMAZON.test(config.amazon || '') ? config.amazon : '';

  // Brand plus "日本酒" keeps results on sake; the brewery is added when the name is very short.
  function keyword(name, brewery) {
    const n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!n) return '';
    const b = String(brewery || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return (n.length <= 2 && b ? n + ' ' + b : n) + ' 日本酒';
  }

  function links(name, brewery) {
    const kw = keyword(name, brewery);
    if (!kw) return [];
    const out = [];
    if (rakuten) {
      const target = 'https://search.rakuten.co.jp/search/mall/' + encodeURIComponent(kw) + '/';
      out.push({ id: 'rakuten', url: 'https://hb.afl.rakuten.co.jp/hgc/' + rakuten + '/?pc=' + encodeURIComponent(target) + '&m=' + encodeURIComponent(target) });
    }
    if (amazon) out.push({ id: 'amazon', url: 'https://www.amazon.co.jp/s?k=' + encodeURIComponent(kw) + '&tag=' + encodeURIComponent(amazon) });
    return out;
  }

  return Object.freeze({ enabled: !!(rakuten || amazon), amazon: !!amazon, links, keyword });
});
