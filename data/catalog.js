/* Brand catalog, lessons and characters. Display text lives in locales/<lang>/*.json under the same IDs. */
(function (root) {
  'use strict';
  // [id, prefecture, official URL, bottle color, short label on the bottle illustration]
  const brandRows = [
    ['dewazakura-oka', 'yamagata', 'https://www.dewazakura.co.jp/item/cat03/oka.html', '#a56e70'],
    ['hakkaisan', 'niigata', 'https://www.hakkaisan.co.jp/', '#324e48'],
    ['masumi', 'nagano', 'https://www.masumi.co.jp/', '#55546b'],
    ['gekkeikan', 'kyoto', 'https://www.gekkeikan.co.jp/company/', '#78523d'],
    ['hakutsuru', 'hyogo', 'https://www.hakutsuru.co.jp/', '#4c7472'],
    ['otokoyama', 'hokkaido', 'https://www.otokoyama.com/', '#3e5568'],
    ['nanbubijin-tokubetsu', 'iwate', 'https://www.nanbubijin.co.jp/sake/type/tokubetsu_junmaishu/', '#7d4a55'],
    ['aramasa-no6', 'akita', 'https://www.aramasa.jp/collection/no.6.html', '#2f4f5f'],
    ['urakasumi-zen', 'miyagi', 'https://www.urakasumi.com/300th/history/', '#5d6a7a'],
    ['raifuku', 'ibaraki', 'https://raifuku.co.jp/', '#8a5d6a'],
    ['kubota-senju', 'niigata', 'https://www.asahi-shuzo.co.jp/kubota/senjyu/', '#46604f'],
    ['shichiken-furin', 'yamanashi', 'https://www.sake-shichiken.co.jp/products/sake', '#4a5f72'],
    ['kamotsuru-gold', 'hiroshima', 'https://dive-hiroshima.com/explore/81/', '#8c7240'],
    ['dassai-23', 'yamaguchi', 'https://dassai.com/product/main/23.html', '#5c5a52'],
    ['suigei-tokubetsu', 'kochi', 'https://suigei.co.jp/collection/564.html', '#2e4d6b'],
    ['kawatsuru', 'kagawa', 'https://sanuki-sake.com/%E5%B7%9D%E9%B6%B4%E9%85%92%E9%80%A0%E6%A0%AA%E5%BC%8F%E4%BC%9A%E7%A4%BE/', '#6b4f3b'],
    ['shichida', 'saga', 'https://tenzan.co.jp/shichida-brand/', '#556b4a'],
    ['shigemasu-tokubetsu', 'fukuoka', 'https://shigemasu.co.jp/product/tokubetujunmai/', '#704a42']
  ];
  const brands = Object.freeze(brandRows.map(([id, pref, url, color]) => Object.freeze({ id, pref, url, color })));

  // Grades usable on a tasting record. "unknown" is the default.
  const grades = Object.freeze(['unknown', 'junmai-daiginjo', 'daiginjo', 'junmai-ginjo', 'ginjo', 'tokubetsu-junmai', 'junmai', 'tokubetsu-honjozo', 'honjozo', 'futsu']);
  const axes = Object.freeze(['aroma', 'sweet', 'umami', 'acid', 'finish']);

  // Characters: id, available expressions (first is the default), local fallback image.
  const characters = Object.freeze({
    genzo: Object.freeze({ forms: ['neutral', 'joy', 'angry', 'sad', 'laugh', 'teach'], fallback: null }),
    tsumugi: Object.freeze({ forms: ['joy', 'angry', 'sad', 'laugh', 'shy', 'tray'], fallback: 'assets/tsumugi-stand.webp' }),
    naoto: Object.freeze({ forms: ['joy', 'angry', 'sad', 'laugh', 'shy', 'rice'], fallback: 'assets/naoto-stand.webp' }),
    elena: Object.freeze({ forms: ['neutral', 'welcome', 'think', 'surprise', 'shy', 'joy', 'laugh', 'cheer', 'wave', 'proud', 'note'], fallback: null })
  });

  // Elena (left) always faces the guide (right). Correct choices for the two questions are zero-based.
  const lessons = Object.freeze([
    { guide: 'genzo', form: 'teach', pupil: 'think', answer: 0, applied: 2 },
    { guide: 'naoto', form: 'rice', pupil: 'note', answer: 1, applied: 0 },
    { guide: 'tsumugi', form: 'tray', pupil: 'note', answer: 2, applied: 1 },
    { guide: 'genzo', form: 'teach', pupil: 'think', answer: 0, applied: 1 },
    { guide: 'genzo', form: 'teach', pupil: 'note', answer: 1, applied: 2 },
    { guide: 'naoto', form: 'joy', pupil: 'think', answer: 2, applied: 0 },
    { guide: 'tsumugi', form: 'joy', pupil: 'think', answer: 0, applied: 1 },
    { guide: 'genzo', form: 'neutral', pupil: 'note', answer: 0, applied: 2 }
  ].map(Object.freeze));

  // Which guide greets each region on the map and after a stamp.
  const regionGuide = Object.freeze({ hokkaido: 'elena', tohoku: 'naoto', kanto: 'elena', chubu: 'tsumugi', kinki: 'genzo', chugoku: 'naoto', shikoku: 'tsumugi', kyushu: 'genzo' });

  const bottles = Object.freeze(['amber', 'green', 'brown', 'forest', 'gold', 'small-amber', 'small-green', 'mini']);
  const catalog = Object.freeze({ bottles, brands, grades, axes, characters, lessons, regionGuide });
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  else (root.KB_DATA = root.KB_DATA || {}).catalog = catalog;
})(typeof window !== 'undefined' ? window : globalThis);
