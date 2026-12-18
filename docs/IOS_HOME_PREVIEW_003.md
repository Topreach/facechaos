# iOS home and preview correction, build 3

The physical iPhone reported Face Chaos Lab 0.1.0 build 2. An 18-second app-only USB log showed Apple Vision/Neural Engine landmark processing. This establishes capture/analysis activity during that sample; it does not establish successful display or recognition accuracy.

## Changes

- Expo Router now starts at a native welcome route with an illustrated hero, short instructions, explicit camera entry and privacy link. The lab is reached through Let's play, with a back route. The page accurately identifies the one-course test version and does not claim the complete collection is playable.
- The native preview now uses a CALayer instead of a UIImageView React-managed subview. Shared composited frames still feed both recording and the camera preview. Capture/render/display counters and an attachment flag distinguish the stages on the camera screen. A failed Core Image conversion reports an error instead of silently returning.
- Camera frames remain local. Raw Vision inputs are unchanged.
- SDK-compatible Router dependencies added; React DOM explicitly aligned to the SDK's React version. Compatible npm security updates applied. Three moderate fingerprint/build-tool findings remain; the audit's suggested forced Expo 52 downgrade was not applied.

## Checks

TypeScript, ESLint, 16 logic tests, iOS Hermes export and whitespace checks passed. Native build requested: `f18b8efc-5daa-400c-a58d-ff979a7e2e42`. Record cloud compilation, direct USB installation, launch and screenshot results separately. Prior tests do not prove this preview correction works on the iPhone.

The USB diagnostic tool is installed in the workspace virtualenv only, not included in the mobile app. App logs, device identifiers, installation artifacts and screenshots remain in ignored dist files. A device screenshot attempt returned black; it is not visual evidence of the application UI.

## Physical device evidence

Cloud build completed successfully. The downloaded IPA was checked for ZIP integrity, bundle identifier com.facechaos.mobile.lab and build 3, then installed via USB with Installation succeed. The app launched (PID 1438) and a device screenshot confirmed the home page, hero, three instructions and next-screen camera notice. A visual issue was observed: the Link-wrapped Pressable lost its yellow button container; source now uses router.push with a direct Pressable, pending the next native bundle. Camera frame counters and gameplay have not yet been verified on build 3.

After the user opened the camera and scrolled to its top, a direct USB screenshot confirmed a live selfie preview, Camera session active, 1802 captured frames, 1802 rendered frames, 1795 displayed frames, Preview attached, Build 3. This verifies the formerly blank preview now displays on the physical iPhone 12. Expression accuracy, game outcomes and saved recording still require separate verification. Header back text index and home button container styling are corrected in source only, pending the next bundled build.
