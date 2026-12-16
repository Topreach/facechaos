# Face Chaos iPhone feasibility lab

Updated 26 November 2026: Android-parity changes require a fresh native build and physical validation. See [parity status](../../docs/IOS_ANDROID_PARITY_071.md). Earlier compile evidence applies to the earlier source.

Prepared 5 November 2026. **The complete simulator application compiled successfully; physical iPhone validation is pending.** No signed IPA has been produced. The user has an iPhone 12. Expo login is now configured locally and the project is linked to `@hiresbot/face-chaos` (`2db16bab-1297-4cc6-9480-25380e942c9a`). Apple Developer membership and device signing remain unconfirmed. No credentials are stored in this project.

This isolated Expo SDK 58 / TypeScript application connects to a local Swift Expo module. It does not change the Android release, install over another app, or rebuild all 15 games. Snack/Expo Go deliberately show an unsupported message instead of simulating detection.

## What the code implements

- Front-camera capture with a fixed portrait, mirrored, aspect-preserving preview. Lab only: portrait is intentional; it does not establish universal iPad/rotation support.
- Apple Vision face/lip landmarks, with 15-sample neutral calibration and separate open-mouth and closed-lip-smile measurements.
- Experimental visible-teeth evidence sampled from pixels inside the lip landmarks. This is a heuristic, not a trained tooth classifier or a validated detector. It needs the user's near-closed-jaw teeth example and negative lip/open-mouth cases tested physically.
- Microphone RMS level, ambient calibration and comfortable relative sound strength.
- A single moving obstacle course. The selected expression/sound triggers a jump. Sound strength controls jump power. The first collision freezes the course with Mission failed; Retry resets it without splitting an active take.
- A shared native camera/game/diagnostic compositor. Exactly the composited image is displayed and submitted to the video writer; a React Native overlay is not assumed to appear in a camera recording.
- Silent H.264 720 × 1280 MP4, up to 30 active seconds, manual Stop and coordinated pause/resume. A bounded pixel-buffer pool drops frames under backpressure rather than building an unbounded queue. Recorder timestamps use active capture time; game-step clamping does not shorten the recording clock.
- Native AVPlayer review, explicit Photos add-only save, and native share sheet. Clips remain in app-private Application Support until exported; this lab has no full recordings manager or cleanup UI yet.
- Visible FPS, landmark processing time, accepted inputs, encoder frame/drop counts, recorded duration, thermal state and errors. Manual acceptance checklist and a text-only diagnostic report. Reports exclude camera frames and audio samples.

The first landmark engine is **Apple Vision**, not MediaPipe. This tests the Expo/Swift, camera, input and compositing route with system frameworks. It does **not** prove that a MediaPipe integration works. Keep or replace the detector based on measured device results; do not silently treat geometry/pixel thresholds as production-ready recognition.

The CPU-based compositor is deliberately small and measurable. If combined performance fails the gate, replace it with a GPU compositor before porting more games.

## Checks and native compilation

| Check | Result |
| --- | --- |
| `npm test` | 7/7 synthetic input-logic tests passed |
| `npm run typecheck` | Passed |
| `npm run lint` (direct ESLint) | Passed |
| `expo install --check` | SDK dependency versions matched |
| Expo native-module autolinking | `FaceChaosLabModule` and its podspec found |
| `expo config` | iOS lab identity and purpose strings resolved |
| `expo export --platform ios` | JavaScript/Hermes bundle generated successfully |
| iOS prebuild on this Windows host | Expo skipped iOS generation; needs macOS/Linux for generation |
| CocoaPods / Swift / Xcode compilation | **Passed on Expo Mac worker**; [build evidence](../../docs/IOS_FEASIBILITY_COMPILE_001.md) |
| iPhone camera, gestures, sound, recording, Photos/share | **Not run** |

The synthetic tests establish dwell/rearm, calibration, face-loss handling and separation of supplied measurements. They do not establish image-recognition accuracy. The dependency install reported twelve moderate npm advisories after lint tooling was added; review the exact dependency audit before promoting this lab to production. Do not apply breaking forced dependency upgrades blindly.

## Account-free native compile gate

The first Expo Simulator build is now [complete](../../docs/IOS_FEASIBILITY_COMPILE_001.md). It uses an iOS 16.4 application deployment target and cannot be installed on a physical iPhone.

The repository also includes a manually triggered [Mac compilation workflow](../../.github/workflows/ios-feasibility.yml). Once committed to a branch and enabled in GitHub Actions, it can generate the iOS project, install pods and run an unsigned simulator build. It has not been pushed or executed by this task. Check the runner availability and account's Actions terms before running it.

A passing simulator compilation would check native API compatibility; it cannot test the front camera or install an unsigned simulator application on an iPhone. It does not need Apple distribution signing.

## Build and install on the iPhone

1. Expo login and project linking are complete. Obtain access to the [Apple Developer Program](https://developer.apple.com/programs/). Use your own account controls; do not send passwords in chat.
2. From this folder run `npm ci`, then `npx eas-cli@latest login` and `npx eas-cli@latest build:configure`. Link/create the Expo project when prompted. Review the separate lab bundle ID `com.facechaos.mobile.lab`; its availability and Apple team registration are not confirmed.
3. Run `npx eas-cli@latest device:create` to register the iPhone using the service's instructions, then `npx eas-cli@latest build --platform ios --profile development`. Apple signing and device provisioning must complete successfully.
4. Install the resulting **device development build** from its Expo link. Enable Developer Mode if your iOS version requires it. No USB sideload command from Android applies here.
5. Run `npm start` in this folder. Open the development build and connect to this Metro server using the provided link/QR code. The computer and phone must have a reachable network path. USB connection alone is insufficient.
6. Press Start camera + microphone and grant permissions. Denying microphone still permits the face test; it cannot establish sound functionality.

Expo Go or Snack cannot load this custom Swift module. Do not use a simulator `.app` as an iPhone `.ipa`. The optional simulator EAS profile is for compilation/simulator work only.

## Device procedure and acceptance gates

Run one gate at a time and record failures. A single visual success is insufficient.

1. **Orientation/preview:** camera upright, mirrored selfie, readable game text. Check preview against recorded playback; no accidental double-mirroring or flipped export.
2. **Neutral calibration:** remain relaxed until 15 face readings and quiet audio calibration complete. Repeat after lighting/position changes.
3. **Each face control:** select one control; perform it and relax ten times. Require at least 9/10 intended events and at most 1/10 events for each confusable negative expression. Include teeth with a nearly closed jaw, closed-lip smile, lips alone and open mouth with covered teeth. If a detector fails, record it as failed and refine it before integrating games.
4. **Sound:** compare ten quiet/soft/strong comfortable bursts; quiet must not jump, and stronger bursts must visibly jump higher. No shouting. Return to quiet between bursts.
5. **Course:** first collision freezes the hero and hazard; a later expression cannot revive it. Retry starts fresh while a take remains continuous. Face loss freezes the course for face modes; sound mode works without a visible face.
6. **Recording:** record to the automatic 30-active-second limit. Include a measured pause and resume, failure and Retry. The saved video must contain the actual player and moving game; duration should be within one second of active recorded time. Decode/play start, middle and end; no one-second truncation or upside-down content.
7. **Export:** save to Photos, play the exported copy completely, then open Share and cancel. The original must remain available. Posting is a separate deliberate user action.
8. **Sustained performance:** exercise the combined pipeline for ten minutes. Target at least 24 output FPS, responsive input, no increasing encoder-drop trend, no crash and no severe thermal state. These are proposed acceptance targets, not measured claims. Landmark processing time is not a complete expression-to-action latency measurement; use high-frame-rate observation if needed.
9. **Interruption:** background during a take; confirm safe finalization, paused play and explicit restart. Exercise camera/microphone denial and low storage. Do not declare pass if a failed take is shown as saved.

Only after the physical gates pass should we choose this stack for the full iOS game port. Record the phone's iOS version and test conditions with results. Other devices and adaptive layouts need a later matrix; the iPhone 12 alone does not validate every iPhone/iPad.

## References

- [Expo custom native modules](https://docs.expo.dev/workflow/customizing/), [native views](https://docs.expo.dev/modules/native-view-tutorial/) and [autolinking](https://docs.expo.dev/modules/autolinking/).
- [Expo cloud device-build prerequisites](https://docs.expo.dev/tutorial/eas/ios-development-build-for-devices/).
- [Apple Vision facial landmarks](https://developer.apple.com/documentation/vision/vndetectfacelandmarksrequest), [AVCam](https://developer.apple.com/documentation/avfoundation/avcam-building-a-camera-app), and [pixel-buffer presentation timestamps](https://developer.apple.com/documentation/avfoundation/avassetwriterinputpixelbufferadaptor/append(_:withpresentationtime:)).
