# Cross-platform architecture: 酒蔵紀行

## One source, three releases
- Web: `npm ci && npm run build` → `public/` for Vercel, service worker on Web only.
- Native: `npm ci && npm run native:sync` builds the same files and copies them into both Capacitor projects. The script rejects live remote server configuration. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to enable the live catalog. Omit both for a local-only release using the bundled 776 entries. Never use secret keys.
- iOS: `npm run native:ios` on a Mac with the required Xcode/SDK, select signing team, archive and submit via App Store Connect.
- Android: `npm run native:android` with Android Studio, JDK 21, SDK 36; use Build > Generate Signed Bundle. The wrapper targets API 36 and min SDK 24. Confirm store requirements at release.
- Initial candidate application ID: `jp.kagile.kamoshibiyori` for both platforms. Confirm ownership and availability before registering; store IDs/keys are not created here. Package version is synchronized; increment native build numbers for each uploaded build. Avoid committing signing material.
- Native preferences and local write-ahead snapshots are stored on device. Use native Share and Filesystem cache for PNG/JSON export, delete temporary file after sharing. Android cloud backup disabled; iOS system-level device backups may still apply. JSON import/export remains usable on all three platforms. Android back closes a modal, steps back through navigation or returns home; background events flush the queued writes, no always-running background task.

## Backend (existing drinks Supabase project)
- Existing sake, wine and whisky catalogs remain untouched.
- `kamoshi_backups`: explicit save/restore/delete API. Users can read/write only their own row; revision checks guard concurrent overwrites. The local age answer is excluded. Restore calls the original age-gated import path.
- `kamoshi_entitlements`: authenticated users can read only their own active, unexpired rights. Provider + product distinguish multiple subscriptions. All writes must be done by a trusted server after verifying the store transaction. Never grant premium access from client assertions or cached receipts alone.
- No new accounts, automatic uploads or payment UI in this release. The module is a boundary for the next phase; auth flows, server-side provider verification/webhooks, restore/manage purchases and consent/account deletion must be implemented and tested **before enabling** them. Account deletion must account for the shared drinks project's identity and other apps. Do not enable account creation until privacy/support pages and deletion endpoint are completed.
- Proposed payment routing: iOS StoreKit; Android Google Play Billing; Web Stripe. Region-specific alternatives only after reviewing current rules and obtaining required entitlements. Do not expose unsupported checkout links in native builds. Create real product IDs and confirm pricing before wiring live payments.

## Release validation
- `npm run check`, `npm run native:sync`, then local phone/landscape web smoke test.
- Test physical iOS and Android offline cold launch, background/foreground, persistence, reset/purge, file picker/import, native share cancellation, safe areas, large text, native back, orientation, app upgrades and catalog request errors. Signed builds and real device tests cannot be replaced by browser checks.
- iOS privacy manifest includes documented required reasons for Capacitor Preferences and Filesystem. Validate aggregate manifests and actual network flows before App Privacy / Google Play Data safety. Confirm privacy contact/support URL. See [review checklist](ios-review.md).
