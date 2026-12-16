# Native iOS implementation plan

26 November update: [Android 71 parity work](../docs/IOS_ANDROID_PARITY_071.md) adds native camera looks, opt-in microphone, course progression/reset safeguards and persistent video selection/deletion. Updated simulator build `3254bfdd-0f0a-42f9-9317-ff62412ab165` succeeded. The milestones below remain gates for the full application, not completed by that build.

The browser preview is a design reference. None of the native milestones below is completed by that preview.

5 November: start with the isolated [Expo/Swift feasibility lab](FeasibilityLab/README.md) before committing to the complete port. It uses Apple Vision for initial landmarks and a native camera/game recording path. Windows logic/type/bundling checks passed; the complete Expo Simulator app subsequently compiled successfully. Physical-device gates remain pending; see [compile evidence](../docs/IOS_FEASIBILITY_COMPILE_001.md). This test does not yet establish the original MediaPipe or SwiftUI production plan.

| Milestone | Deliverable | Gate before proceeding |
|---|---|---|
| 1. Universal shell | SwiftUI welcome, camera navigation, adaptive sheets, English/Arabic RTL, camera permission | Runs on an iPhone and iPad; safe areas, small windows and rotation verified |
| 2. Camera and input laboratory | AVFoundation capture; MediaPipe expression/head input; sound meter; optional on-device speech/typed flags | Verify each supported reaction separately against confusable reactions on real devices; confirm the near-closed-jaw tooth display |
| 3. Deterministic game core | Port all 15 Java rule controllers into pure Swift; SpriteKit scene renderers | All 75 winning/loss paths match the Android reference, first physical hit stops play, callbacks cannot change a terminal result |
| 4. Recording | Shared camera/effect/game compositor, single-take pause/retry/stage continuity, review, private clip library, Photos export/share | Full-session duration, first/last frame, orientation, watermark, background interruption, low storage and repeated-recording tests pass |
| 5. Complete application UI | All five languages, Look, recordings, instructions, accessibility, failure/retry, support/privacy | VoiceOver and large text; landscape/portrait and iPad window resize; all game rules visible before Start |
| 6. Optional Pro | StoreKit non-consumable and restore, five planned-free games, watermark removal | Sandbox purchase/restore/pending/refund/offline tests; audience and Kids-category requirements resolved; no camera features paywalled |
| 7. TestFlight and App Store | Signed archive, app privacy disclosures/manifests, screenshots, physical-device matrix, review notes | Correct Apple bundle registration/signing, current accepted Xcode/SDK, device acceptance tests and release review |

## First native slice

Start with **Emoji Gates on one iPhone and one iPad**: clear selfie preview → instructions → calibrated mouth/closed-lip-smile controls → gate contact → Mission failed or stage win → continuous recording → Photos export. Teeth, wide eyes and squeeze remain gated on their individual device tests. Then add one sound game and Head Dodge before porting the remaining titles.

## Source organization to create on the Mac

```text
FaceChaos/
  App/                 FaceChaosApp, AppRouter, SessionStore
  DesignSystem/        colors, typography, sheet and button components
  Camera/              CaptureSession, OrientationResolver, CaptureCapabilities
  Input/               ExpressionTracker, HeadTracker, SoundGate, CountrySpeech
  GameCore/            GameSession, GamePolicy, 15 rule controllers, seeded RNG
  GameRendering/       SpriteKit scene adapters and reusable artwork
  Recording/           FrameCompositor, ClipWriter, Timeline, ClipLibrary
  Features/            Welcome, Camera, Games, Instructions, Look, Clips, Language
  Commerce/            StoreKitEntitlements (optional launch feature)
  Resources/           artwork, model bundle, sounds, string catalogs, privacy manifest
FaceChaosTests/        rule parity and state-machine tests
FaceChaosUITests/      permission, navigation, game switching, recordings and accessibility
```

Use a Mac with a compatible supported Xcode version for builds and signing. Keep Android signing material separate. Set up Apple bundle IDs and an Apple signing team before a TestFlight archive. Availability of that hardware/account has not been confirmed in this conversation.
