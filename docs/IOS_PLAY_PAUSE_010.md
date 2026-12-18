# iOS Play/Pause correction, build 10

The user reported that Play/Pause did not work while recording appeared to work, with a face-search message. Code inspection found native pause assignments in recording, review, sharing and background handling that did not update the shared Android game's paused flag. The React screen also gated primary-button routing through a separate local `practice` flag, which could disagree with a retained native round.

## Changes

- Native setPaused updates the controller and Android rule engine together, refreshes the reported snapshot and resets the frame time reference. Recording, review, sharing, lifecycle and guide paths use it.
- Explicit setPaused commands replace toggle-based sheet/primary actions, so duplicate pause requests cannot inadvertently resume a game.
- Primary Play/Pause/Resume/Retry/Next uses the native mode/game state through captureControls.ts. The local UI-start flag is removed.
- Switching-game confirmation pauses the round and restores its prior pause state when cancelled.
- Android's pause behaviour cancels held input and transient sound/jump sampling through the bridge, matching GameOverlay.setPaused.
- Face calibration/search remains a tracking wait, separate from paused state. Pause/Resume work while waiting; actual face-controlled progress still waits for a valid face. The native instruction status now distinguishes a missing face from a present face awaiting neutral calibration.

## Checks

TypeScript and lint pass; 20 TypeScript tests pass. Actual Android-runtime checks cover pause/resume while face-blocked, idempotent pause, and countdown release after tracking becomes ready. The 75 game/stage, 225 scene and 75 tutorial checks still pass.

`dist/ios-build9-controls-report.png` shows that build 9's native live camera remains visible behind the original Emoji Gates scene. The camera is pointed mainly at the ceiling, with the user's face low underneath the game and the primary control labelled Resume. This is not a complete facial-control pass. The user was informed that eyes/mouth need to be visible in the clear upper camera region. Build 10 device verification remains pending.

Signed internal build requested: 33a603eb-15e0-45d1-968c-b09942532518. Source upload completed; native compilation/installation are pending. This build is not an App Store submission.

Native compilation and signing completed successfully. IPA ZIP/bundle/build checks passed: 27,957,190 bytes, SHA256 c72b6a54074c1b1c46ac79c15b2d8a004e3877b5b10b537abad94cc173bc7dca. USB update reported InstallComplete / Installation succeed and launch succeeded. `dist/ios-build10-installed.png` shows the new app open on the Games chooser. The user has been asked to start Emoji Gates, hold the camera at face height, and check the centre control's Pause/Resume transitions. No physical button/face-detection pass is claimed before that observation.
