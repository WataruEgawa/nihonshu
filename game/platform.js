/* Platform boundary. The web uses ordinary localStorage; native uses a revisioned
   local write-ahead mirror and Capacitor Preferences for durable app storage.
   No user data leaves the device here. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.KB_PLATFORM = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const cap = root.Capacitor;
  const name = cap?.isNativePlatform?.() ? cap.getPlatform() : 'web';
  const native = name === 'ios' || name === 'android';
  const plugins = cap?.Plugins || {};
  const KEY = 'kamoshi-native-storage-v1';
  const KEYS = ['kamoshi-save', 'kamoshi-backup-1', 'kura-done-v1', 'kura-fav-v1', 'kamoshi-lang'];
  let snapshot = { revision: 0, data: {} }, queue = Promise.resolve(), failed = false, ready = false;
  const read = raw => {
    try {
      const value = JSON.parse(raw);
      if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0 || !value.data || typeof value.data !== 'object') return null;
      if (Object.keys(value.data).some(k => !KEYS.includes(k) || typeof value.data[k] !== 'string')) return null;
      return value;
    } catch (_) { return null; }
  };
  const mirror = raw => { try { root.localStorage.setItem(KEY, raw); return true; } catch (_) { return false; } };
  async function prepare() {
    if (!native || ready) return;
    if (!plugins.Preferences) throw Error('Native storage missing');
    const { value } = await plugins.Preferences.get({ key: KEY });
    const stored = read(value);
    if (value !== null && !stored) throw Error('Invalid native storage');
    let local = null;
    try { local = read(root.localStorage.getItem(KEY)); } catch (_) {}
    if (!stored && !local) {
      for (const key of KEYS) {
        try { const v = root.localStorage.getItem(key); if (v !== null) snapshot.data[key] = v; } catch (_) {}
      }
    } else {
      snapshot = !stored || (local && local.revision > stored.revision) ? local : stored;
    }
    const raw = JSON.stringify(snapshot);
    await plugins.Preferences.set({ key: KEY, value: raw });
    mirror(raw);
    // Old per-key copies must not resurrect a purged save.
    for (const key of KEYS) { try { root.localStorage.removeItem(key); } catch (_) {} }
    ready = true;
  }
  function persist() {
    if (!ready) throw Error('Native storage not initialized');
    snapshot.revision++;
    const raw = JSON.stringify(snapshot), localOk = mirror(raw);
    queue = queue.then(async () => {
      try { await plugins.Preferences.set({ key: KEY, value: raw }); failed = false; }
      catch (_) { failed = true; }
    });
    if (!localOk) throw Error('Local write-ahead storage failed');
  }
  const adapter = {
    getItem(key) { return snapshot.data[key] ?? null; },
    setItem(key, value) { if (!KEYS.includes(key)) throw Error('Unknown storage key'); snapshot.data[key] = String(value); persist(); },
    removeItem(key) { if (!KEYS.includes(key)) throw Error('Unknown storage key'); delete snapshot.data[key]; persist(); }
  };
  const storage = () => native ? adapter : root.localStorage;
  async function flush() { await queue; return !failed; }
  function onLifecycle({ background, back }) {
    if (!native || !plugins.App) return;
    plugins.App.addListener('appStateChange', ({ isActive }) => { if (!isActive) background?.(); }).catch(() => {});
    if (name === 'android') plugins.App.addListener('backButton', event => back?.(event)).catch(() => {});
  }
  async function shareFile({ filename, blob, text, title }) {
    if (!native || !plugins.Share || !plugins.Filesystem) throw Error('Native sharing unavailable');
    if (!/^[a-z0-9-]+\.(json|png)$/.test(filename)) throw Error('Invalid filename');
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const path = filename;
    try {
      const { uri } = await plugins.Filesystem.writeFile({ path, data: root.btoa(binary), directory: 'CACHE' });
      await plugins.Share.share({ title, text, files: [uri] });
    } finally {
      try { await plugins.Filesystem.deleteFile({ path, directory: 'CACHE' }); } catch (_) {}
    }
  }
  return Object.freeze({ name, native, prepare, storage, flush, onLifecycle, shareFile, billing: name === 'ios' ? 'app_store' : name === 'android' ? 'google_play' : 'stripe' });
});
