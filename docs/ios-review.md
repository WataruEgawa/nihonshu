# App Store & Google Play review readiness / 審査準備

Apple's review guidance: https://developer.apple.com/jp/app-store/review/guidelines/
Age ratings: https://developer.apple.com/jp/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions

## First pass
- 1.4.3: Remove drink-volume reward titles and next-drink prompts. Keep retrospective personal notes, educational content and regional exploration; no consumption challenges, time limits or purchase flows.
- Preserve local age confirmation on import/restore and enforce it when saving. Keep the learning content available without drinking.
- Publish privacy.html alongside the app and link it from Settings. Verify all actual SDK/network data flows before declaring App Privacy.
- Apply safe-area padding, landscape modal sizing and iPhone form font sizing; handle malformed links, rejected saves and failed imports.

## Release gates (not complete)
- Capacitor iOS and Android projects with bundled assets, native share/file handling, Preferences, icons and a launch screen are in the repository. See platforms.md. Confirm the candidate bundle ID, signing team and current Xcode/iOS SDK; export a signed archive.
- Use TestFlight on real iPhone(s); check cold start in airplane mode, age confirmation, full learning flow, record create/edit/delete/import/export, native share, background/foreground, re-launch persistence, failed search, and small phone / notch / landscape / larger text. Test iPad if supported.
- Verify that privacy.html has the final verified operator contact and support URL; verify deployed URL and that network provider handling and data retention are correct. Complete App Privacy and required-reason API/SDK privacy manifests based on the actual native build.
- Complete the age rating questionnaire truthfully (frequent alcohol references may result in 18+ on current OS versions). Japan's 20+ recording gate is separate from the Apple rating. Review all existing copy and gameplay for inadvertent drinking incentives.
- Audit artwork, brand marks, names, sources and licenses; no affiliation claims. Ensure any links are valid and app metadata/screenshots accurately depict the submitted native build.
- App Review notes: explain the education/retrospective journal purpose, age gate, device-only records, offline lesson and journal, and optional online search with local fallback. Provide access to all features and no pending placeholder screens.
- App Store Connect account, signing, support contact, privacy disclosures, age rating, device testing and submission remain manual/owner verified. No approval guarantee.

## Google Play specific release gates
- Policy: https://support.google.com/googleplay/android-developer/answer/18977446
- Tobacco and Alcohol: no irresponsible drinking, drinking competitions or portrayal/encouragement of consumption by minors. The app is for adults; do not select children as the target audience. Culture-only mode is available without drinking. Learning stamps and titles are independent of journal entries.
- User data: https://support.google.com/googleplay/android-developer/answer/10144311 — use the deployed privacy URL in Play Console, complete Data safety accurately, and confirm the developer identity, actual privacy contact, third-party SDK and retention disclosures. No in-app account creation at present; local journal, learning and undo backup can be removed from Settings.
- Content rating: https://support.google.com/googleplay/android-developer/answer/9898843 — answer the IARC questionnaire truthfully and update it if content changes.
- Functionality: https://support.google.com/googleplay/android-developer/answer/9898783 — test offline, rotation, Android back navigation, file chooser, share, re-entry and persistence.
- Native build: https://support.google.com/googleplay/android-developer/answer/11926878 — currently Android 16/API 36 or later for submission of ordinary phone apps; confirm current requirement before publishing. Prepare signed AAB, app identity, production listing and test on physical Android. No signed APK/AAB or store submission is included; compile and test the generated native project.
- If subscriptions are added later, use the applicable current App Store/Google Play payments rules, terms and restore/manage subscription flow. A read-only entitlement foundation and provider routing are implemented; no live subscription checkout or transaction verification is enabled.
