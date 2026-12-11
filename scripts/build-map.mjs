// Builds data/japan-map.js (SVG paths of the 47 prefectures) from Natural Earth admin-1 boundaries.
// Natural Earth is public domain: https://www.naturalearthdata.com/about/terms-of-use/
//
// Usage:
//   curl -L -o ne10.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
//   node scripts/build-map.mjs ne10.geojson
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const places = require('../data/places.js');

const src = process.argv[2];
if (!src) { console.error('Usage: node scripts/build-map.mjs <ne_10m_admin_1_states_provinces.geojson>'); process.exit(1); }
const all = JSON.parse(await readFile(src, 'utf8'));
const features = all.features.filter(f => f.properties.adm0_a3 === 'JPN');
const byCode = new Map(places.prefectures.map(p => [p.code, p.id]));

const W = 1000;                         // viewBox width
const K = Math.cos(37 * Math.PI / 180);  // equirectangular, true scale at 37°N
const MAIN = { lon0: 128.4, lon1: 146.0, lat0: 30.0, lat1: 45.7 };
const INSET = { lon0: 126.6, lon1: 128.4, lat0: 26.0, lat1: 26.95 }; // Okinawa main islands
const scale = W / ((MAIN.lon1 - MAIN.lon0) * K);
const H = Math.round((MAIN.lat1 - MAIN.lat0) * scale);
const project = ([lon, lat]) => [(lon - MAIN.lon0) * K * scale, (MAIN.lat1 - lat) * scale];
// The inset sits in the empty top-left corner (Sea of Japan side), enlarged a little.
const insetScale = scale * 1.6, insetX = 24, insetY = 24;
const insetW = (INSET.lon1 - INSET.lon0) * K * insetScale, insetH = (INSET.lat1 - INSET.lat0) * insetScale;
const projectInset = ([lon, lat]) => [insetX + (lon - INSET.lon0) * K * insetScale, insetY + (INSET.lat1 - lat) * insetScale];

function area(ring) { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]); return Math.abs(a / 2); }
function centroid(ring) {
  let x = 0, y = 0, a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; a += f; x += (ring[j][0] + ring[i][0]) * f; y += (ring[j][1] + ring[i][1]) * f; }
  return a ? [x / (3 * a), y / (3 * a)] : ring[0];
}
function simplify(points, tol) {
  if (points.length < 4) return points;
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let max = 0, idx = -1;
    const [x1, y1] = points[a], [x2, y2] = points[b], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * points[i][0] - dx * points[i][1] + x2 * y1 - y2 * x1) / len; if (d > max) { max = d; idx = i; } }
    if (max > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return points.filter((_, i) => keep[i]);
}
// Closed rings start and end on the same point, so split them at the point farthest from the start.
function simplifyRing(points, tol) {
  let far = 0, best = -1;
  points.forEach(([x, y], i) => { const d = Math.hypot(x - points[0][0], y - points[0][1]); if (d > best) { best = d; far = i; } });
  if (far === 0) return points;
  return [...simplify(points.slice(0, far + 1), tol).slice(0, -1), ...simplify(points.slice(far), tol)];
}
const fmt = n => Math.round(n * 10) / 10;
const toPath = ring => 'M' + ring.map(([x, y]) => fmt(x) + ' ' + fmt(y)).join('L') + 'Z';

const out = {};
for (const f of features) {
  const code = Number(String(f.properties.iso_3166_2).slice(3));
  const id = byCode.get(code);
  if (!id) throw Error('Unknown prefecture ' + f.properties.iso_3166_2);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const okinawa = id === 'okinawa';
  const rings = [];
  for (const poly of polys) {
    const outer = poly[0];
    const lons = outer.map(p => p[0]), lats = outer.map(p => p[1]);
    const cLon = (Math.min(...lons) + Math.max(...lons)) / 2, cLat = (Math.min(...lats) + Math.max(...lats)) / 2;
    if (okinawa) { if (cLon < INSET.lon0 || cLon > INSET.lon1 || cLat < INSET.lat0 || cLat > INSET.lat1) continue; }
    else if (cLat < MAIN.lat0 || cLat > MAIN.lat1 || cLon > MAIN.lon1 + 3 || cLon < MAIN.lon0) continue; // drops Ogasawara, Amami, Daito
    const ring = simplifyRing(outer.map(okinawa ? projectInset : project), okinawa ? .45 : .7);
    if (ring.length >= 4) rings.push(ring);
  }
  if (!rings.length) throw Error('No shapes kept for ' + id);
  rings.sort((a, b) => area(b) - area(a));
  const biggest = area(rings[0]);
  // Keep main islands, drop specks that would only add weight.
  const kept = rings.filter((r, i) => i === 0 || area(r) > Math.max(6, biggest * .004));
  const [lx, ly] = centroid(rings[0]);
  out[id] = { d: kept.map(toPath).join(''), lx: fmt(lx), ly: fmt(ly), area: Math.round(kept.reduce((s, r) => s + area(r), 0)) };
}
if (Object.keys(out).length !== 47) throw Error('Expected 47 prefectures, got ' + Object.keys(out).length);

// Hand-tuned label nudges where the centroid of an irregular shape reads badly.
const nudge = { hokkaido: [10, 10], kanagawa: [2, 2], chiba: [4, 6], hyogo: [0, -8], nagasaki: [6, 0], kagoshima: [6, -14], tokyo: [6, 0] };
for (const [id, [dx, dy]] of Object.entries(nudge)) { out[id].lx = fmt(out[id].lx + dx); out[id].ly = fmt(out[id].ly + dy); }

const map = { w: W, h: H, inset: { x: insetX - 10, y: insetY - 10, w: fmt(insetW + 20), h: fmt(insetH + 20) }, prefs: out };
const js = '/* Generated by scripts/build-map.mjs from Natural Earth 1:10m admin-1 boundaries (public domain). Do not edit. */\n' +
  '(function (root) {\n  \'use strict\';\n  const map = ' + JSON.stringify(map) + ';\n' +
  '  if (typeof module === \'object\' && module.exports) module.exports = map;\n  else (root.KB_DATA = root.KB_DATA || {}).japanMap = map;\n' +
  '})(typeof window !== \'undefined\' ? window : globalThis);\n';
await writeFile(new URL('../data/japan-map.js', import.meta.url), js);
console.log(`data/japan-map.js: ${W}x${H}, ${(js.length / 1024).toFixed(1)} KB`);
