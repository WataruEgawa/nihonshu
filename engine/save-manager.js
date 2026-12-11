/* Generated from engine/save-manager.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/save-manager.mts by scripts/build-types.cjs; do not edit. */
/* Reusable, dependency-injected AI_HEART_CREATE_SAVE_MANAGER. */
'use strict';
const createSaveManager = function createSaveManager({ storage, validate, activeKey, slotPrefix, slotCount = 6, clock = Date.now, schema = null }) {
    const get = () => typeof storage === 'function' ? storage() : storage;
    function read(key, fallback = null) { try {
        return JSON.parse(get().getItem(key)) ?? fallback;
    }
    catch (_) {
        return fallback;
    } }
    function write(key, value) { try {
        get().setItem(key, JSON.stringify(value));
        return true;
    }
    catch (_) {
        return false;
    } }
    function remove(key) { try {
        get().removeItem(key);
        return true;
    }
    catch (_) {
        return false;
    } }
    const valid = (v) => !!validate(v), slotKey = (i) => slotPrefix + i, validSlot = (i) => Number.isInteger(i) && i >= 1 && i <= slotCount;
    const decode = (v) => { const data = schema ? schema.read(v) : v; return valid(data) ? data : null; };
    function load() { return decode(read(activeKey)); }
    function save(v) { if (!v)
        return null; if (v.finaleReplay === true)
        return true; if (!valid(v) || schema?.isFuture(read(activeKey)))
        return false; return write(activeKey, v); }
    function readSlot(i) { if (!validSlot(i))
        return null; const rec = read(slotKey(i)); const data = decode(rec?.data); return data ? { ...rec, data } : null; }
    function saveSlot(i, v) { return validSlot(i) && valid(v) && v.finaleReplay !== true && !schema?.isFuture(read(slotKey(i))?.data) && write(slotKey(i), { savedAt: clock(), data: v }); }
    function restoreSlot(i) { const rec = readSlot(i); return !!rec && !schema?.isFuture(read(activeKey)) && write(activeKey, rec.data); }
    function deleteSlot(i) { return validSlot(i) && remove(slotKey(i)); }
    function listSlots() { return Array.from({ length: slotCount }, (_, i) => readSlot(i + 1)); }
    function hasSlots() { return listSlots().some(Boolean); }
    return Object.freeze({ read, write, remove, valid, load, save, readSlot, saveSlot, restoreSlot, deleteSlot, listSlots, hasSlots, slotCount });
};
if(typeof module==='object'&&module.exports)module.exports={createSaveManager};
else root.AI_HEART_CREATE_SAVE_MANAGER=createSaveManager;
})(typeof window!=='undefined'?window:globalThis);
