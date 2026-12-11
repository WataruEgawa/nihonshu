# engine/ — shared with AI HEART

These files are copied unchanged from the AI HEART repository (`WataruEgawa/aigijin`, commit `d2c1d42`, `engine/`).
They are generic, dependency-injected modules with no DOM, storage or game-specific rules.

| File | Role in 醸し日和 |
| --- | --- |
| `hooks.js` | Ordered extension points (`AI_HEART_HOOKS`). Views are rendered through the `view` hook. |
| `state-store.js` | Session state ownership and change subscriptions. |
| `save-schema.js` | Versioned, forward-only save migrations. |
| `save-manager.js` | localStorage reads/writes, plus a backup slot used before import and reset. |
| `event-engine.js` | Priority-ordered events. Used for the guide character's reaction after a stamp. |
| `dialogue.js` | Choice registry with turn guards. Used by lesson quizzes. |
| `diagnostics.js` | Translation coverage checks used by `npm run check`. |

Do not edit these files here. Change them in AI HEART first and copy them again, so both games keep the same engine.
When a third game needs them, move them into a shared package instead of copying.
