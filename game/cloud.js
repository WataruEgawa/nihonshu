/* Supabase connection. Reads window.KB_SUPABASE ({ url, key }) written by build.mjs from the
   SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY environment variables. Only the publishable key
   reaches the browser: what it can read or write is decided by Row Level Security in Supabase.
   Never put a secret or service_role key here.
   Tasting records are still kept in localStorage (game/store.js). The shared brand catalog
   (table sake_brands, readable by anyone, see supabase/migrations) is searched from here. */
(function (root) {
  'use strict';
  const config = root.KB_SUPABASE && root.KB_SUPABASE.url && root.KB_SUPABASE.key ? root.KB_SUPABASE : null;
  let client = null;

  function getClient() {
    if (!config || !root.supabase) return null;
    if (!client) client = root.supabase.createClient(config.url, config.key, { auth: { persistSession: true, storageKey: 'kamoshi-auth' } });
    return client;
  }

  // 'off' (not configured), 'ok' (the project answered) or 'error'.
  async function check() {
    if (!config) return 'off';
    try {
      const res = await fetch(config.url + '/auth/v1/settings', { headers: { apikey: config.key }, signal: AbortSignal.timeout(8000) });
      return res.ok ? 'ok' : 'error';
    } catch (_) { return 'error'; }
  }

  // Katakana to hiragana, so "ダッサイ" finds the reading "だっさい".
  const toHiragana = v => v.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  // Characters that have a meaning in PostgREST filters or LIKE patterns are dropped from the query.
  const cleanQuery = v => String(v || '').replace(/[,()*%_\\"'.:]/g, ' ').trim().slice(0, 40);

  // Searches the shared catalog by brand, reading, brewery or city, optionally within some prefectures.
  // Resolves to { rows, count }; rejects when not configured or the request fails.
  async function remoteSearch({ q = '', prefs = null, offset = 0, limit = 30 } = {}) {
    const c = getClient();
    if (!c) throw Error('not configured');
    let req = c.from('sake_brands').select('id,name,name_kana,brewery,pref,city,description,url', { count: 'exact' });
    const words = cleanQuery(q).split(/\s+/).filter(Boolean);
    // Every word has to match one of the columns: or(...) per word, joined with and(...) in a single filter.
    const groups = words.map(w => 'name.ilike.*' + w + '*,name_kana.ilike.*' + toHiragana(w) + '*,brewery.ilike.*' + w + '*,city.ilike.*' + w + '*');
    if (groups.length === 1) req = req.or(groups[0]);
    else if (groups.length > 1) req = req.or('and(' + groups.map(g => 'or(' + g + ')').join(',') + ')');
    if (prefs && prefs.length) req = req.in('pref', prefs);
    const { data, count, error } = await req.abortSignal(AbortSignal.timeout(6000)).order('id').range(offset, offset + limit - 1);
    if (error) throw error;
    return { rows: data || [], count: count || 0 };
  }

  // Use a single source for every page of a query, even across connectivity changes.
  const local = root.KB_BRANDS || [];
  const normalize = v => toHiragana(v.normalize('NFKC').toLowerCase());
  async function searchBrands({ q = '', prefs = null, offset = 0, limit = 30, offline = false } = {}) {
    if (!offline && config && root.navigator.onLine !== false) {
      try { return await remoteSearch({ q, prefs, offset, limit }); }
      catch (error) { if (offset || !local.length) throw error; }
    } else if (offset && config && !offline) throw Error('Connection lost');
    const words = normalize(q).split(/\s+/).filter(Boolean);
    const found = local.filter(([name, kana, brewery, pref, city]) => {
      if (prefs?.length && !prefs.includes(pref)) return false;
      const haystack = normalize([name, kana, brewery, city].join(' '));
      return words.every(word => haystack.includes(word));
    });
    const rows = found.slice(offset, offset + limit).map(([name, name_kana, brewery, pref, city]) =>
      ({ name, name_kana, brewery, pref, city }));
    return { rows, count: found.length, offline: true };
  }

  root.KB_CLOUD = Object.freeze({ enabled: !!config || !!local.length, onlineCatalog: !!config, client: getClient, check, searchBrands });
})(window);
