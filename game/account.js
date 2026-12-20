/* Opt-in account boundary for the shared backend. Not activated by the guest UI.
   Never send a local age answer; never infer paid access from a local receipt. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.KB_ACCOUNT = factory({ client: root.KB_CLOUD.client, rules: root.KB_RULES, store: root.KB_STORE });
})(typeof window !== 'undefined' ? window : globalThis, function (deps) {
  'use strict';
  const { client, rules, store } = deps;
  const TABLE = 'kamoshi_backups', ENTITLEMENTS = 'kamoshi_entitlements';
  async function context() {
    const c = client();
    if (!c) throw Error('Cloud unavailable');
    const { data, error } = await c.auth.getUser();
    if (error || !data?.user?.id || data.user.is_anonymous) throw Error('Authentication required');
    return { c, uid: data.user.id };
  }
  const fields = 'revision,payload,updated_at';
  function checked(result) { if (result.error) throw result.error; return result.data; }
  function backupPayload() {
    const data = store.snapshot();
    if (!rules.validState(data) || (data.records.length && data.ageOk !== true)) throw Error('Local age confirmation required');
    // Explicit keys, avoiding accidental upload of future device-only metadata.
    const { version, records, explored, favorites, lessons, badgesSeen, createdAt } = data;
    return { version, records, explored, favorites, lessons, badgesSeen, createdAt, ageOk: null };
  }
  function readPayload(payload) {
    if (payload?.ageOk !== null) return null;
    return store.readSave(payload);
  }
  async function readBackup() {
    const { c, uid } = await context();
    const row = checked(await c.from(TABLE).select(fields).eq('user_id', uid).maybeSingle());
    if (!row) return null;
    const payload = readPayload(row.payload);
    if (!payload) throw Error('Invalid backup');
    return { ...row, payload };
  }
  // Caller must explicitly confirm overwriting a known revision. Concurrent edits
  // fail rather than silently losing the newer backup. A null revision means create.
  async function saveBackup(expectedRevision) {
    const payload = backupPayload();
    const { c, uid } = await context();
    if (expectedRevision === null) {
      return checked(await c.from(TABLE).insert({ user_id: uid, payload, revision: 1 }).select(fields).single());
    }
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw Error('Invalid revision');
    const row = checked(await c.from(TABLE).update({ payload, revision: expectedRevision + 1 })
      .eq('user_id', uid).eq('revision', expectedRevision).select(fields).maybeSingle());
    if (!row) throw Error('Backup changed; reload before overwriting');
    return row;
  }
  function restoreBackup(row) {
    const data = readPayload(row?.payload);
    return data ? store.importText(JSON.stringify({ app: 'kamoshi-biyori', data })) : null;
  }
  async function deleteBackup(expectedRevision) {
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw Error('Invalid revision');
    const { c, uid } = await context();
    const row = checked(await c.from(TABLE).delete().eq('user_id', uid).eq('revision', expectedRevision).select('revision').maybeSingle());
    if (!row) throw Error('Backup changed; reload before deleting');
    return true;
  }
  async function readEntitlements() {
    const { c, uid } = await context();
    return checked(await c.from(ENTITLEMENTS).select('product,provider,valid_until').eq('user_id', uid)) || [];
  }
  return Object.freeze({ readBackup, saveBackup, restoreBackup, deleteBackup, readEntitlements });
});
