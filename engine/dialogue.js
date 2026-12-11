/* Generated from engine/dialogue.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/dialogue.mts by scripts/build-types.cjs; do not edit. */
/* Presentation-independent dialogue and choice registry. */
'use strict';
function createDialogue({ context = () => '', textId = () => null } = {}) {
    let turn = 0, active = null, actions = new Map();
    function present(who, line, choices) {
        turn++;
        actions = new Map();
        const ctx = context();
        const rows = choices.map(([label, run, explicit], index) => {
            if (typeof run !== 'function')
                throw TypeError('Invalid choice handler');
            const id = explicit || ctx + ':' + (textId(label) || 'choice') + ':' + index;
            if (actions.has(id))
                throw Error('Duplicate action ID: ' + id);
            actions.set(id, run);
            return { id, label, index, explicit: !!explicit };
        });
        active = { turn, who, line, choices: rows };
        return snapshot();
    }
    function snapshot() { return active ? { ...active, choices: active.choices.map(x => ({ ...x })) } : null; }
    function choose(id, expectedTurn) {
        if (!active || expectedTurn !== turn || !actions.has(id))
            return false;
        actions.get(id)();
        return true;
    }
    function clear() { turn++; active = null; actions.clear(); }
    return Object.freeze({ present, snapshot, choose, clear });
}
if(typeof module==='object'&&module.exports)module.exports={createDialogue};
else root.AI_HEART_CREATE_DIALOGUE=createDialogue;
})(typeof window!=='undefined'?window:globalThis);
