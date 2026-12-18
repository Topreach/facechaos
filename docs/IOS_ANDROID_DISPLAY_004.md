# iOS Android-style display, build 4

Android source references: WelcomeActivity/WelcomeArt, MainActivity, GameLibraryPanel, CanvasSheet, CameraLookDialog and the video panels. The working iOS native camera/recording path is retained.

## Display changes

- Welcome artwork ported from Android canvas coordinates to SVG, matching the phone, laughing face, microphone and palette; title size and illustration height adjusted to Android.
- Full-screen camera replaces the scrollable technical page. The native image layer centre-crops like Android's camera surface. Entering this screen requests camera access; home itself does not start capture.
- Compact Look button, overflow options, yellow Games button and 80-point circular primary control follow Android placement. Diagnostics move behind Face and sound check.
- Game chooser uses the Android category mapping, All/Face/Sound/Head filters and two-column coloured cards with the same names, descriptions, icons and colours.
- Cream, rounded, bottom-aligned sheets use the Android width cap, handle, close and Done controls. Look has continuous intensity/warmth sliders and original comparison. Instructions have an illustration, control selection, recording choice and Start. Videos expose existing native playback/export/share and confirmed deletion.
- Opening panels pauses a running practice round; closing restores only a previously running round. Closing a game resets the native course before another selection. Failure/completion has explicit result and retry/next controls.
- The native game image no longer prints landmark/fps diagnostics. Recording remains limited to 30 active seconds and that limit is shown.

## Functionality limit

This is display/flow parity work, not a completed game port. The only playable native course is Reaction practice. The 15 Android game cards are labelled as instruction previews and their Start controls remain unavailable. Local rule/classifier tests and a matching interface do not establish production-ready recognition, all game outcomes or recording accuracy. Native localisation and complete app-store panels remain future work. Do not describe this build as identical to the complete Android application.

## Checks

TypeScript, ESLint and 17 logic tests passed. iOS Hermes export passed. Expo cloud build requested: `3be846a3-afec-4f20-82c2-dca041590d07`. Record final native compilation, USB install and physical screenshots below before claiming device display success.

## Build and installation

Native standalone cloud build completed successfully. The downloaded IPA passed ZIP integrity and bundle identifier/build-number checks. SHA256: 8788cf84704d9a362a31a5b058fcc03fbde6745929c759beecd7bc97d90b87a1. Direct USB installation completed successfully over the existing app. Launch/screenshot inspection found the iPhone at its passcode screen; no authentication was attempted. Await user unlock before visual acceptance. Both old Metro servers were stopped for standalone testing.

## Physical display observations

After the user unlocked the iPhone, the welcome screen was observed in `dist/ios-build4-home-unlocked.png`. After the user tapped Let's play, `dist/ios-build4-camera.png` showed a real camera image filling the screen, Face Chaos branding, back/overflow controls, compact Look, yellow Games and the circular play control with Choose a game beneath it. The technical lab content was absent from the main screen. This screenshot confirms preview presentation and control placement; it does not establish recognition or recording correctness. Game chooser and Look panel inspection remain pending.

`dist/ios-build4-games.png` confirms the chooser opens over the dimmed camera in a rounded cream bottom sheet, with two-column coloured cards, close and yellow Done controls. The list was scrolled near its end: Sound Grand Prix, Head Dodge and Flag World Tour were legible, with their respective Sound/Head categories and Preview labels. The top filters were outside the visible scroll position; their physical inspection and the Look panel remain pending.
