# iOS review readiness / 審査準備

Apple's review guidance: https://developer.apple.com/jp/app-store/review/guidelines/
Age ratings: https://developer.apple.com/jp/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions

## First pass
- 1.4.3: Remove drink-volume reward titles and next-drink prompts. Keep retrospective personal notes, educational content and regional exploration; no consumption challenges, time limits or purchase flows.
- Preserve local age confirmation on import/restore and enforce it when saving. Keep the learning content available without drinking.
- Publish privacy.html alongside the app and link it from Settings. Verify all actual SDK/network data flows before declaring App Privacy.
- Apply safe-area padding, landscape modal sizing and iPhone form font sizing; handle malformed links, rejected saves and failed imports.

## Release gates (not complete)
- Current main is a static PWA. Add a signed native iOS project using locally bundled web assets and genuine app-specific platform integrations (e.g. native share/file handling), not a browser-only wrapper. Select a bundle ID and team, use the currently required Xcode/iOS SDK, generate required app icons and launch screen.
- Use TestFlight on real iPhone(s); check cold start in airplane mode, age confirmation, full learning flow, record create/edit/delete/import/export, native share, background/foreground, re-launch persistence, failed search, and small phone / notch / landscape / larger text. Test iPad if supported.
- Verify that privacy.html has the final verified operator contact and support URL; verify deployed URL and that network provider handling and data retention are correct. Complete App Privacy and required-reason API/SDK privacy manifests based on the actual native build.
- Complete the age rating questionnaire truthfully (frequent alcohol references may result in 18+ on current OS versions). Japan's 20+ recording gate is separate from the Apple rating. Review all existing copy and gameplay for inadvertent drinking incentives.
- Audit artwork, brand marks, names, sources and licenses; no affiliation claims. Ensure any links are valid and app metadata/screenshots accurately depict the submitted native build.
- App Review notes: explain the education/retrospective journal purpose, age gate, device-only records, offline lesson and journal, and database search network dependency. Provide access to all features and no pending placeholder screens.
- App Store Connect account, signing, support contact, privacy disclosures, age rating, device testing and submission remain manual/owner verified. No approval guarantee.
