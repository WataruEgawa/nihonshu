/* Generated from engine/save-schema.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/save-schema.mts by scripts/build-types.cjs; do not edit. */
/* Save migrations are explicit, forward-only and preserve unrecognized fields. */
'use strict';
function createSaveSchema({ version, migrations = {}, validate = () => true }) {
    if (!Number.isInteger(version) || version < 1)
        throw TypeError('Invalid save version');
    const clone = (v) => JSON.parse(JSON.stringify(v));
    function read(value) {
        if (!value || typeof value !== 'object' || Array.isArray(value) || !Number.isInteger(value.version) || value.version < 1 || value.version > version)
            return null;
        let v = value;
        try {
            if (v.version !== version)
                v = clone(v);
            while (v.version < version) {
                const from = v.version, step = migrations[from];
                if (typeof step !== 'function')
                    return null;
                v = step(v);
                if (!v || v.version !== from + 1)
                    return null;
            }
            return validate(v) ? v : null;
        }
        catch (_) {
            return null;
        }
    }
    function isFuture(v) { return !!v && Number.isInteger(v.version) && v.version > version; }
    return Object.freeze({ version, read, isFuture });
}
if(typeof module==='object'&&module.exports)module.exports={createSaveSchema};
else root.AI_HEART_CREATE_SAVE_SCHEMA=createSaveSchema;
})(typeof window!=='undefined'?window:globalThis);
