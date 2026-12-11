/* Regions and prefectures. Text lives in locales/<lang>/places.json; this file holds IDs and layout only. */
(function (root) {
  'use strict';
  const regions = ['hokkaido', 'tohoku', 'kanto', 'chubu', 'kinki', 'chugoku', 'shikoku', 'kyushu'];
  // [id, JIS code, region, tile column, tile row]. Tile positions approximate Japan's shape on a 13 x 11 grid.
  const rows = [
    ['hokkaido', 1, 'hokkaido', 12, 0],
    ['aomori', 2, 'tohoku', 12, 1], ['iwate', 3, 'tohoku', 12, 2], ['miyagi', 4, 'tohoku', 12, 3],
    ['akita', 5, 'tohoku', 11, 2], ['yamagata', 6, 'tohoku', 11, 3], ['fukushima', 7, 'tohoku', 12, 4],
    ['ibaraki', 8, 'kanto', 11, 5], ['tochigi', 9, 'kanto', 11, 4], ['gunma', 10, 'kanto', 10, 4],
    ['saitama', 11, 'kanto', 10, 5], ['chiba', 12, 'kanto', 11, 6], ['tokyo', 13, 'kanto', 10, 6],
    ['kanagawa', 14, 'kanto', 9, 6],
    ['niigata', 15, 'chubu', 10, 3], ['toyama', 16, 'chubu', 9, 3], ['ishikawa', 17, 'chubu', 8, 3],
    ['fukui', 18, 'chubu', 7, 4], ['yamanashi', 19, 'chubu', 9, 5], ['nagano', 20, 'chubu', 9, 4],
    ['gifu', 21, 'chubu', 8, 4], ['shizuoka', 22, 'chubu', 8, 6], ['aichi', 23, 'chubu', 8, 5],
    ['mie', 24, 'kinki', 7, 6], ['shiga', 25, 'kinki', 7, 5], ['kyoto', 26, 'kinki', 6, 5],
    ['osaka', 27, 'kinki', 5, 6], ['hyogo', 28, 'kinki', 5, 5], ['nara', 29, 'kinki', 6, 6],
    ['wakayama', 30, 'kinki', 6, 7],
    ['tottori', 31, 'chugoku', 4, 5], ['shimane', 32, 'chugoku', 3, 5], ['okayama', 33, 'chugoku', 4, 6],
    ['hiroshima', 34, 'chugoku', 3, 6], ['yamaguchi', 35, 'chugoku', 2, 6],
    ['tokushima', 36, 'shikoku', 4, 8], ['kagawa', 37, 'shikoku', 4, 7], ['ehime', 38, 'shikoku', 3, 7],
    ['kochi', 39, 'shikoku', 3, 8],
    ['fukuoka', 40, 'kyushu', 1, 7], ['saga', 41, 'kyushu', 0, 7], ['nagasaki', 42, 'kyushu', 0, 8],
    ['kumamoto', 43, 'kyushu', 1, 8], ['oita', 44, 'kyushu', 2, 8], ['miyazaki', 45, 'kyushu', 2, 9],
    ['kagoshima', 46, 'kyushu', 1, 9], ['okinawa', 47, 'kyushu', 0, 10]
  ];
  const prefectures = Object.freeze(rows.map(([id, code, region, x, y]) => Object.freeze({ id, code, region, x, y })));
  const places = Object.freeze({ regions: Object.freeze(regions), prefectures, grid: Object.freeze({ cols: 13, rows: 11 }) });
  if (typeof module === 'object' && module.exports) module.exports = places;
  else (root.KB_DATA = root.KB_DATA || {}).places = places;
})(typeof window !== 'undefined' ? window : globalThis);
