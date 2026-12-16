# Face Chaos for iPhone and iPad

Design baseline: **4 November 2026**, matching Android **0.21.2 / version 68**.

**Status: design preview plus a simulator-compiled [Expo/Swift feasibility lab](FeasibilityLab/README.md). There is no signed IPA, installed native iOS app or TestFlight build yet.** The design preview does not access the camera/microphone or create recordings, purchases or social posts. The separate lab contains real native capture/recording source, with [successful Mac compilation](../docs/IOS_FEASIBILITY_COMPILE_001.md) and physical iPhone validation still pending.

## View the design

Open [DesignPreview/index.html](DesignPreview/index.html) in a modern browser. It works without an installation or internet connection.

- Choose **iPhone**, **Small iPhone**, **iPad** or **iPad window**, then Rotate.
- Use the left navigation to inspect Welcome, Camera, Games, Play & record, My Recordings and Language.
- Inside the phone: open Games, choose a title, read its instructions and press Start.
- The controls outside the device simulate a match, collision/missed cue or stage completion.
- Enable Record my round to explore continuous recording, pause/resume, Stop and review. Clips are in-memory examples; Save and Share explain that no real file or external action is produced.
- Switching an active game requires confirmation. Cancelling preserves the previous round. A confirmed switch ends it before another starts.
- Language applies only after Apply. The core interface and all 15 game briefs include English, Arabic, French, Spanish and Portuguese; Arabic changes interface direction. Some design-only helper copy remains English.

The camera uses a **fictional generated adult demo player**, not the user's photo. [Asset provenance and exact generation prompt](DesignPreview/assets/PROVENANCE.md).

## Handoff

- [Complete native iOS design and implementation specification](../docs/IOS_APP_DESIGN_V1.md)
- [Design tokens](DesignTokens.json)
- [15 games / 75 stages exported from Android rules](GameCatalog.reference.json)
- [iOS implementation milestones](IMPLEMENTATION_PLAN.md)

The target is a **universal iPhone/iPad app with adaptive windows and orientation**, not one fixed phone size. Proposed minimum is iOS/iPadOS 15, subject to native dependency, performance and current App Store toolchain validation. This does not promise support for every historical Apple device. Newer iOS styling must have compatible fallback styling.

## Reproduce the design checks

From the repository root:

```powershell
.venv\Scripts\python.exe ios-app/tools/export_design_reference.py
.venv\Scripts\python.exe ios-app/tools/export_preview_strings.py
node --check ios-app/DesignPreview/app.js
node ios-app/tools/check_preview.cjs
```

The export compiles a small temporary Java helper under ignored `dist` and reads actual Android goals, lives, speed and planned-free flags. It does not alter the Android project. The Node checks execute interface interactions using a mocked DOM; they do **not** validate real browser layout, native iOS execution or recognition accuracy. Fourteen interaction groups passed. Browser visual inspection could not start because the computer-use approval timed out; visual browser review remains outstanding.

Native build, camera quality, recognition, recording and accessibility verification require a compatible Mac/Xcode setup and physical iPhone/iPad testing. The Android release remains unchanged.

## Design 02 update

The Games library is now also implemented natively on Android. Both designs include a decorated Your videos storage explanation and direct access to recordings. iOS uses Photos terminology and adds a simulated playback timeline, pause/replay and position-preserving Share cancellation. These remain sample interactions, not real iOS video functionality.

[Cross-platform update and verification](../docs/CROSS_PLATFORM_UI_UPDATE.md).
