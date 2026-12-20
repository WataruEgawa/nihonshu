/* The artwork is illustrative. A brand always gets the same default across views. */
(function (root) {
  'use strict';
  function automatic(name, pref) {
    const ids = root.KB_DATA.catalog.bottles;
    let hash = 0;
    for (const ch of pref + name) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
    return ids[hash % ids.length];
  }
  function bottle({ name, pref, id }) {
    const { esc } = root.KB_UI;
    const design = root.KB_DATA.catalog.bottles.includes(id) ? id : automatic(name, pref);
    const chars = Array.from(name || '清酒').slice(0, 9);
    const size = Math.min(45, 100 / chars.length);
    const center = design.startsWith('small-') ? 298 : 306;
    const place = root.KB_LOCALES.ja['pref.' + pref + '.name'] || '';
    const vertical = (items, x, y, px) => '<text x="' + x + '" y="' + y + '" font-size="' + px + '">' +
      items.map((c,i) => '<tspan x="' + x + '" dy="' + (i ? px : px * (.85 - items.length / 2)) + '">' + esc(c) + '</tspan>').join('') + '</text>';
    return '<span class="sake-bottle" aria-hidden="true"><img src="assets/bottles/' + design + '.svg" alt="">' +
      '<svg viewBox="0 0 120 404" text-anchor="middle" fill="#211910" font-weight="700">' +
      vertical(chars, 60, center, size) + vertical(Array.from(place), 93, center - 22, 10) + '</svg></span>';
  }
  root.KB_ART = { bottle };
})(window);
