# Notes for coding agents

- Static site, no bundler, classic scripts. Keep the script order in index.html: engine → data → locales → game → ui.
- `engine/` is copied from AI HEART (`WataruEgawa/aigijin`). Do not edit it here; see engine/README.md.
- Japanese (`locales/ja`) is the source of truth. Every new text ID must also be added to `locales/en`. Run `npm run locales` after editing locale JSON and commit the generated `locales/catalog.js`.
- `data/` holds IDs only. Display text lives in locales under the same IDs.
- `game/rules.js` must stay free of DOM and storage access so `npm test` can run it in node.
- Saves are versioned (`SAVE_VERSION` in game/rules.js). When the save shape changes, bump the version and add a forward-only migration in game/store.js. Never break existing saves.
- Before claiming work is done: `npm run check`, then `npm run dev` and look at the screens at phone width (390px) and in landscape.
- The app records alcohol consumption: keep the age check and the responsible drinking note.
