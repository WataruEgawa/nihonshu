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
  async function searchBrands({ q = '', prefs = null, offset = 0, limit = 30 } = {}) {
    const c = getClient();
    if (!c) throw Error('not configured');
    let req = c.from('sake_brands').select('id,name,name_kana,brewery,pref,city,description,url', { count: 'exact' });
    const words = cleanQuery(q).split(/\s+/).filter(Boolean);
    // Every word has to match one of the columns: or(...) per word, joined with and(...) in a single filter.
    const groups = words.map(w => 'name.ilike.*' + w + '*,name_kana.ilike.*' + toHiragana(w) + '*,brewery.ilike.*' + w + '*,city.ilike.*' + w + '*');
    if (groups.length === 1) req = req.or(groups[0]);
    else if (groups.length > 1) req = req.or('and(' + groups.map(g => 'or(' + g + ')').join(',') + ')');
    if (prefs && prefs.length) req = req.in('pref', prefs);
    const { data, count, error } = await req.order('id').range(offset, offset + limit - 1);
    if (error) throw error;
    return { rows: data || [], count: count || 0 };
  }

  root.KB_CLOUD = Object.freeze({ enabled: !!config, client: getClient, check, searchBrands });
})(window);
