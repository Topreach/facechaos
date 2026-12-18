# Android and iOS interface alignment

4 November 2026 · Android development baseline 0.21.2 / 68 · iOS Design 02.

| Area | Android | iOS design preview |
| --- | --- | --- |
| Games | Native colorful card library, All/Face/Sound/Head filters, existing briefs | Corresponding colorful card library and filters |
| Your videos | Native Canvas storage explanation with My recordings action | Matching explanation using Photos terminology; sample-only disclosure |
| Review | Actual local MP4 playback, pause/resume/replay, timeline, error state | Simulated sample playback position, pause/replay and seeking |
| Sharing | Native share selector; cancelling retains review and clip | Simulated selector; cancelling retains position and review |
| Saving | Actual Gallery export | Explicit simulation; no file created |
| Languages | Five translated library/video labels | Same labels reused, with translated Photos-specific copy |

Android checks and installation are documented in [game library verification](ANDROID_GAME_LIBRARY_DESIGN.md) and [video panels verification](ANDROID_VIDEO_PANELS.md). The current verification APK is installed separately on the Samsung; the production Play installation was preserved. UI changes do not modify the video encoder or facial recognition.

iOS passed 14 mocked-DOM interaction groups plus JavaScript syntax validation. The extra checks cover Your videos navigation and seeking/pause/replay/Share cancellation. Browser visual review remains pending because the earlier computer-use approval timed out. No native iOS build, camera, recording or Apple purchase has been produced.

Local distribution artifacts:

- `dist/FaceChaos-Android-UI-preview-68.apk`: debug-signed `com.facechaos.mobile.verify` test copy, not a Play upload.
- `dist/FaceChaos-iOS-Design-v2.zip`: standalone browser prototype and implementation handoff, not an IPA.
- `dist/FaceChaos-UI-update-artifacts.json`: sizes and SHA-256 hashes.

The prototype/test files above are separate from Play distribution. A signed production [version 69 bundle](RELEASE_0213_069.md) was subsequently prepared for uploading these Android UI changes to Play.
