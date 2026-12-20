/* Browser wiring of the AI HEART engine: state store, versioned save, backup slot, legacy import. */
(function (root) {
  'use strict';
  const R = root.KB_RULES;
  const KEYS = Object.freeze({ active: 'kamoshi-save', backup: 'kamoshi-backup-', legacyDone: 'kura-done-v1', legacyFav: 'kura-fav-v1' });
  const storage = () => root.KB_PLATFORM ? root.KB_PLATFORM.storage() : root.localStorage;

  const schema = root.AI_HEART_CREATE_SAVE_SCHEMA({ version: R.SAVE_VERSION, migrations: { 1: R.migrateV1, 2: R.migrateV2 }, validate: R.validState });
  const saves = root.AI_HEART_CREATE_SAVE_MANAGER({ storage, validate: R.validState, activeKey: KEYS.active, slotPrefix: KEYS.backup, slotCount: 1, schema });
  const store = root.AI_HEART_CREATE_STATE_STORE({ validate: R.validState, onListenerError: e => console.error(e) });

  function readLegacy() {
    const get = k => { try { return JSON.parse(storage().getItem(k)); } catch (_) { return null; } };
    const done = get(KEYS.legacyDone), fav = get(KEYS.legacyFav);
    return Array.isArray(done) || Array.isArray(fav) ? R.fromLegacy({ done: done || [], fav: fav || [] }) : null;
  }

  let storageOk = true;
  function boot() {
    const initial = saves.load() || readLegacy() || R.createState();
    store.replace(initial, 'boot');
    storageOk = saves.save(initial) !== false;
    store.subscribe(next => { storageOk = saves.save(next) !== false; });
    return initial;
  }

  const newId = () => (root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID() : 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));

  function backup() { return saves.saveSlot(1, store.snapshot()); }
  function undo() {
    const rec = saves.readSlot(1);
    if (!rec) return false;
    const restored = { ...rec.data, ageOk: store.get().ageOk };
    if (restored.ageOk !== true && restored.records.length) return false;
    store.replace(restored, 'undo');
    saves.deleteSlot(1);
    return true;
  }
  function reset() {
    backup();
    const s = R.createState();
    s.ageOk = store.get().ageOk;
    store.replace(s, 'reset');
  }
  // Unlike reset (which is reversible), this also removes the recovery and legacy data.
  function purge() {
    try {
      const local = storage();
      for (const key of [KEYS.backup + '1', KEYS.legacyDone, KEYS.legacyFav, KEYS.active]) local.removeItem(key);
    } catch (_) { return false; }
    const s = R.createState();
    s.ageOk = store.get().ageOk;
    store.replace(s, 'purge');
    return storageOk;
  }
  function exportText() {
    return JSON.stringify({ app: 'kamoshi-biyori', exportedAt: new Date().toISOString(), data: store.snapshot() }, null, 2);
  }
  function importText(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (_) { return null; }
    const data = schema.read(parsed && parsed.data ? parsed.data : parsed);
    if (!data || (store.get().ageOk !== true && data.records.length)) return null;
    // Imported backups must never substitute for the local age confirmation.
    data.ageOk = store.get().ageOk;
    backup();
    store.replace(data, 'import');
    return data.records.length;
  }

  root.KB_STORE = Object.freeze({
    readSave: schema.read, boot, get: store.get, snapshot: store.snapshot, update: store.update, subscribe: store.subscribe,
    newId, backup, undo, hasBackup: () => !!saves.readSlot(1), reset, purge, exportText, importText,
    storageOk: () => storageOk
  });
})(window);
