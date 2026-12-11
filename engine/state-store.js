/* Generated from engine/state-store.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/state-store.mts by scripts/build-types.cjs; do not edit. */
/* Session state ownership, independent of UI, storage and game content. */
'use strict';
function createStateStore({ validate = () => true, onListenerError = () => { } } = {}) {
    let current = null, revision = 0;
    const listeners = new Set();
    const clone = (value) => value === null ? null : JSON.parse(JSON.stringify(value));
    function get() { return current; }
    function snapshot() { return clone(current); }
    function publish(reason = 'commit') {
        revision++;
        for (const listener of [...listeners]) {
            try {
                listener(snapshot(), { revision, reason });
            }
            catch (error) {
                try {
                    onListenerError(error);
                }
                catch (_) { }
            }
        }
        return revision;
    }
    // Keep original identity for legacy scene callbacks and replay guards.
    function replace(value, reason = 'replace') {
        if (value !== null && (typeof value !== 'object' || Array.isArray(value)))
            throw new TypeError('Invalid session state');
        if (current === value)
            return current;
        current = value;
        publish(reason);
        return current;
    }
    // Transactional editing for future tools; a failed edit leaves the live state untouched.
    function update(edit, reason = 'update') {
        if (typeof edit !== 'function' || !current)
            throw new TypeError('A live session and edit function are required');
        const draft = snapshot();
        edit(draft);
        if (!validate(draft))
            throw new TypeError('Invalid session update');
        return replace(draft, reason);
    }
    function subscribe(listener) {
        if (typeof listener !== 'function')
            throw new TypeError('Invalid state listener');
        listeners.add(listener);
        return () => listeners.delete(listener);
    }
    return Object.freeze({ get, snapshot, replace, update, publish, subscribe, revision: () => revision });
}
// Temporary adapter for classic scripts. No proxying/cloning of live objects:
// asynchronous guards such as s===session and existing nested mutations remain valid.
function attachLegacyState(target, store, key = 's') {
    if (Object.getOwnPropertyDescriptor(target, key))
        throw new Error('State binding already exists: ' + key);
    Object.defineProperty(target, key, { configurable: false, enumerable: false, get: store.get, set: (value) => store.replace(value) });
    return store;
}
if(typeof module==='object'&&module.exports)module.exports={createStateStore,attachLegacyState};
else {root.AI_HEART_CREATE_STATE_STORE=createStateStore;root.AI_HEART_ATTACH_LEGACY_STATE=attachLegacyState};
})(typeof window!=='undefined'?window:globalThis);
