# Android game library — iOS visual direction

4 November 2026. Development change on the version 68 baseline; no new Play release has been generated.

The native Games picker now follows the iOS design preview: cream rounded sheet, dark ink headings, pastel game cards with expression/game illustrations, category labels and All / Face / Sound / Head filters. It uses the canonical 15-game order. Mixed face/sound games appear under Face, matching the preview's primary-category grouping.

Cards open the existing game brief. Game-switch confirmation, round ownership, pause restoration, recognition, scoring and recording logic retain their existing paths. This change updates the library, not the complete Android camera interface.

The sheet uses 84% of available display height with a maximum width of 720dp. Cards use one column for narrow layouts or larger system text, two for phones and three for wider layouts. Game descriptions are abbreviated visually; accessible card descriptions expose the localized brief. Category selection is announced as selected. The new sheet labels are translated in English, Arabic, French, Spanish and Portuguese.

Validation: `:app:assembleDebug :app:lintDebug` passed (0 errors, 50 warnings); `git diff --check` passed. A separate `recordingCheck` build was subsequently installed on the connected Samsung SM-A176B as `com.facechaos.mobile.verify`, preserving the production installation. Its focused `gameLibraryOnly` instrumentation check passed: all four filters returned the expected card counts, every listed card had non-empty dimensions and an accessible label, and the first card opened instructions without replacing the game. Four actual native panel renders were saved under ignored `dist/android-game-library/`; All and Head renders were visually inspected. The app was reopened for user testing. Larger text, Arabic and rotation still need device visual review.

The test APK is `android-app/app/build/outputs/apk/recordingCheck/app-recordingCheck.apk`. Do not install the production-package debug APK over a Play-signed installation or remove the production app to resolve a signing conflict.

Device review caught a collapsed Head Dodge card when it was the sole filtered result. Replacing the card's match-parent height with wrap-content fixed the layout. The device check now requires at least 180dp card height; the corrected APK was reinstalled and all four filter checks passed again. The corrected Head render was visually inspected.

Device review: check the grid, all four filters, each card's matching brief, Arabic direction, large text, rotation, Back dismissal and active-round switch cancellation. Inspect the game library before declaring this visual redesign production-ready.
