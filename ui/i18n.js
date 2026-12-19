/* Locale runtime, following the AI HEART policy: Japanese is canonical; selected language → Japanese → ID. */
(function (root) {
  'use strict';
  const CATALOGS = root.KB_LOCALES || { ja: {} };
  const storage = () => root.KB_PLATFORM ? root.KB_PLATFORM.storage() : root.localStorage;
  const KEY = 'kamoshi-lang';
  const langs = Object.keys(CATALOGS);
  function initial() {
    try { const saved = storage().getItem(KEY); if (langs.includes(saved)) return saved; } catch (_) { }
    const prefs = (root.navigator && (root.navigator.languages || [root.navigator.language])) || [];
    for (const p of prefs) { const base = String(p || '').toLowerCase().split('-')[0]; if (langs.includes(base)) return base; }
    return langs.includes('en') ? 'en' : 'ja';
  }
  let lang = initial();
  const missing = new Set();
  function t(id, ...args) {
    let s = CATALOGS[lang] && CATALOGS[lang][id];
    if (typeof s !== 'string') s = CATALOGS.ja[id];
    if (typeof s !== 'string') { missing.add(id); return id; }
    return args.length ? s.replace(/\{(\d+)\}/g, (m, i) => (args[i] === undefined ? m : String(args[i]))) : s;
  }
  function has(id) { return typeof (CATALOGS[lang] || {})[id] === 'string' || typeof CATALOGS.ja[id] === 'string'; }
  function set(next) {
    if (!langs.includes(next)) return false;
    lang = next;
    try { storage().setItem(KEY, next); } catch (_) { }
    root.document.documentElement.lang = next;
    return true;
  }
  root.document.documentElement.lang = lang;
  const reload = () => { lang = initial(); root.document.documentElement.lang = lang; };
  root.KB_I18N = Object.freeze({ t, has, set, reload, langs, get lang() { return lang; }, name: l => (CATALOGS[l] || {})['meta.name'] || l, missing: () => [...missing] });
})(window);
