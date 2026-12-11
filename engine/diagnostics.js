/* Generated from engine/diagnostics.mjs by scripts/build-modules.cjs; do not edit. */
(function(root){
'use strict';
/* Generated from typescript/engine/diagnostics.mts by scripts/build-types.cjs; do not edit. */
/* Read-only validation shared by CLI and developer console. */
'use strict';
function inspect({ catalogs = {}, scenarios = {}, flow = [], assetRows = [] } = {}) {
    const issues = [], add = (kind, id, detail) => issues.push({ kind, id, detail });
    const ja = catalogs.ja || {};
    for (const [lang, cat] of Object.entries(catalogs))
        if (lang !== 'ja') {
            for (const [id, source] of Object.entries(ja)) {
                if (typeof cat[id] !== 'string' || !cat[id].trim())
                    add('translation-missing', id, lang);
                else if (cat[id] === source && /[\u3040-\u30ff\u3400-\u9fff]/.test(source))
                    add('translation-review', id, lang);
            }
            for (const id of Object.keys(cat))
                if (!Object.hasOwn(ja, id))
                    add('translation-extra', id, lang);
        }
    let references = 0;
    function walk(v, path) {
        if (!v || typeof v !== 'object')
            return;
        if (Object.hasOwn(v, '$text')) {
            references++;
            if (!Object.hasOwn(ja, v.$text))
                add('text-reference', path, String(v.$text));
            return;
        }
        for (const [key, value] of Object.entries(v))
            walk(value, path + '.' + key);
    }
    walk(scenarios, 'scenario');
    const ids = new Set();
    for (const n of flow) {
        if (ids.has(n.id))
            add('flow-duplicate', n.id, '');
        ids.add(n.id);
    }
    for (const n of flow)
        for (const next of n.next || [])
            if (!ids.has(next))
                add('flow-target', n.id, next);
    for (const row of assetRows)
        if (row.status === 'missing' || row.status === 'error')
            add('asset-' + row.status, row.id, row.url || '');
    return { references, localeCounts: Object.fromEntries(Object.entries(catalogs).map(([lang, c]) => [lang, Object.keys(c).length])), issues };
}
if(typeof module==='object'&&module.exports)module.exports={inspect};
else root.AI_HEART_DIAGNOSTICS={inspect};
})(typeof window!=='undefined'?window:globalThis);
