/* Generated from engine/event-engine.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/event-engine.mts by scripts/build-types.cjs; do not edit. */
const createEventRegistry = function createEventRegistry() {
    'use strict';
    const definitions = new Map();
    const PASS = Symbol('event-pass');
    function register(def) {
        if (!def || typeof def.id !== 'string' || !def.id || !Number.isFinite(def.priority) || typeof def.when !== 'function' || typeof def.run !== 'function')
            throw new TypeError('Invalid event definition');
        if (definitions.has(def.id) || [...definitions.values()].some(x => x.priority === def.priority))
            throw new Error('Duplicate event ID or priority: ' + def.id);
        definitions.set(def.id, Object.freeze({ ...def }));
        return def.id;
    }
    function list() { return [...definitions.values()].sort((a, b) => b.priority - a.priority); }
    function dispatch(state, fallback, before = Infinity) {
        for (const def of list()) {
            if (def.priority >= before)
                continue;
            const match = def.when(state);
            if (match === false || match === null || match === undefined)
                continue;
            const result = def.run(state, match);
            if (result !== PASS)
                return result;
        }
        return fallback(state);
    }
    return Object.freeze({ register, list, dispatch, PASS });
};
if(typeof module==='object'&&module.exports)module.exports={createEventRegistry};
else root.AI_HEART_EVENTS=createEventRegistry();
})(typeof window!=='undefined'?window:globalThis);
