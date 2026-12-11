/* Supabase connection. Reads window.KB_SUPABASE ({ url, key }) written by build.mjs from the
   SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY environment variables. Only the publishable key
   reaches the browser: what it can read or write is decided by Row Level Security in Supabase.
   Never put a secret or service_role key here.
   Records are still kept in localStorage (game/store.js); this file only opens the connection. */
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

  root.KB_CLOUD = Object.freeze({ enabled: !!config, client: getClient, check });
})(window);
