/* Generated from engine/hooks.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/hooks.mts by scripts/build-types.cjs; do not edit. */
/* Explicit, ordered extension points. Later middleware wraps earlier middleware. */
'use strict';
function createHooks() {
    const chains = new Map();
    function use(name, id, wrap) {
        if (typeof wrap !== 'function' || !id)
            throw TypeError('Invalid hook');
        const list = chains.get(name) || [];
        if (list.some(x => x.id === id))
            throw Error('Duplicate hook: ' + id);
        list.push({ id, wrap: wrap });
        chains.set(name, list);
    }
    // Capture the chain as it exists now, for intentional legacy fallback paths.
    function bind(name, base) { return (chains.get(name) || []).reduce((next, item) => (...values) => item.wrap(next, ...values), base); }
    function invoke(name, base, ...args) { return bind(name, base)(...args); }
    function list() { return [...chains].map(([name, entries]) => ({ name, ids: entries.map(x => x.id) })); }
    return Object.freeze({ use, bind, invoke, list });
}
if(typeof module==='object'&&module.exports)module.exports={createHooks};
else root.AI_HEART_HOOKS=createHooks();
})(typeof window!=='undefined'?window:globalThis);
