# Face Chaos — iPhone and iPad design specification

Design 02 · 4 November 2026 · Android reference: 0.21.2 / version 68. See the [cross-platform UI update](CROSS_PLATFORM_UI_UPDATE.md).

## Deliverable and compatibility

This is a product design, clickable browser simulation and native implementation handoff. No native iOS project, IPA, purchase integration or TestFlight build has been produced. Open [the preview](../ios-app/DesignPreview/index.html); see [setup and checks](../ios-app/README.md).

Build one universal application for compatible iPhones and iPads. The proposed minimum is iOS/iPadOS 15, conditional on dependency support and physical-device performance. “All models” means all supported models within the eventual published OS requirement, not every historical device. Do not require TrueDepth or Face ID hardware: expression input must work from a standard front camera. Confirm the final deployment target against [Apple's Xcode support table](https://developer.apple.com/support/xcode/) and the pinned recognition dependency before creating the Xcode project.

## Product and visual direction

The player sees a clear selfie camera with a decorated mini-game overlay. They choose a game, see an illustrated brief, start, follow short live cues and optionally record themselves playing. Recording is optional and silent for the first native release. Sharing is always a deliberate action after review.

Use warm cream sheets, deep ink text, mint surfaces, yellow primary actions and lavender accents. Use the [shared design tokens](../ios-app/DesignTokens.json), rounded cards and restrained motion. Keep game instructions concise, with an expression illustration and an explicit success/failure example. Emoji illustrations supplement text; they do not establish recognition accuracy.

The browser photo is a fictional generated adult. Its [source and exact prompt](../ios-app/DesignPreview/assets/PROVENANCE.md) are documented. The photo and CSS Look effects do not demonstrate native camera quality.

## Adaptive layout

- Respect safe areas, notches, Dynamic Island and home indicators. Support compact phones, large phones, iPad portrait/landscape and narrow resizable iPad windows.
- Portrait: place the game in the lower region and the current instruction immediately above the game. Keep the player's eyes and mouth visible.
- Landscape: use a camera region alongside the game region. Preserve logical game coordinates and rules across rotation.
- Face location may select a safe cue position above the head; it must not continually resize the game or move a cue across the eyes and mouth. If no safe space exists, use a compact cue above the game.
- Use scrollable sheets where needed and preserve actions at larger text sizes. Do not lock orientation to hide layout defects.
- Use at least 44-point touch regions, meaningful VoiceOver labels, visible focus and reduced-motion alternatives. Follow [Apple's button guidance](https://developer.apple.com/design/human-interface-guidelines/buttons).

The preview offers phone, small phone, tablet and narrow tablet-window frames plus rotation. These are review simulations, not evidence of native layout compatibility. Browser visual review remains outstanding.

## Screens and flows

### Welcome and camera

Explain facial/head/sound play, choosing Games and optional recording before requesting camera access. Offer Continue and a privacy explanation. Ask camera permission only when entering the camera experience. Denial provides a clear explanation and Settings action; do not repeatedly prompt. Start with a clean camera and unobtrusive Games, Look and menu controls.

### Game library and brief

Show the existing 15 titles with Face, Sound and Head filters. Read the canonical [15-game / 75-stage reference](../ios-app/GameCatalog.reference.json), rather than inventing different stage goals. Each brief states the expected action, what earns coins, what causes failure and an accessible alternative where the game supports one. Include an illustrated example, Start and optional Record my round. Do not label a sound-only challenge as playable without audio input unless a genuine alternate rule set exists.

### Play and controls

Use a short countdown after calibration. The live cue identifies the expected action as the round progresses. Keep the game circle context-sensitive and label its current purpose for accessibility:

| Situation | Circle action | Supporting action |
| --- | --- | --- |
| Camera, no active game | Start recording camera | Games |
| Running round | Pause game and active recording | Stop |
| Paused round | Resume game and active recording | Stop |
| Mission failed | Retry from stage 1, coins 0 | Stop/review take |
| Stage complete | Continue to next stage | Stop/review take |
| Recording finalizing | Disabled with progress | Prevent duplicate saves |

Opting into recording happens before Start; normal gameplay must work without it. Show an unmistakable elapsed-time recording indicator. Keep the gesture cue separate from recorder status.

Opening another game during an active round asks “Close this game?” with Keep playing and Close game. Cancellation restores the same round and take. Confirmation finalizes an active take, disposes of the old session and opens the library. A new game always starts fresh.

### Results and progression

The first physical collision is immediately terminal: freeze simulation and show Mission failed / Try again. Later expression or audio callbacks cannot alter the result. Cue-based challenges use their documented life policy; show the remaining lives. A round that can no longer reach its required score ends promptly. Retry resets to stage 1 and zero round coins. Update the saved best only when the new round total exceeds it.

Stage success shows coins and the next stage. Speed increases using the reference rules; gesture requirements remain comfortable. Difficulty must not require shouting, painful expressions or longer facial strain. Test each game's native timing against the Android reference.

### Recordings and sharing

My Recordings shows real thumbnails, duration, date and game name with explicit empty, loading and error states. Review using native video playback. Save to Photos and Share are distinct actions. Deleting a private clip requires confirmation and explains that previously exported Photos copies remain. Canceling a share sheet preserves the original clip. Never report “Saved” until the requested save completes.

### Look and language

Look offers restrained brightness, warmth and smoothing with intensity and momentary Original comparison. Apply effects to the camera layer in preview and recording; recognition receives unfiltered camera frames. Reset is visible. Preserve ordinary skin texture and avoid unverified claims of beauty or image quality.

Language uses a scrollable, clearly selected list, Apply and Cancel. Support English, Arabic, French, Spanish and Portuguese. Default to a supported system language; persist a manual override. Arabic uses appropriate right-to-left layout while game physics remain consistent. Translate all shipping instructions, results, permissions explanations, recording errors and purchases; the design preview still contains some English helper text.

## Independent state ownership

Game states: no selection → brief → calibration → countdown → running → paused, won, failed or stopped. Recording states: off → preparing → recording → paused → finalizing → ready or failed. Keep these state machines separate with an explicit coordinator.

Give each game session a generation identifier. Recognition, audio, timers and animation completions must carry it; ignore callbacks belonging to disposed sessions. Terminal game states reject gameplay inputs. Opening a sheet pauses active play and its take; resuming must preserve remaining countdown/cue time.

A recording can span failure, retry and stage changes in the same game. Stop finalizes it once. Switching games finalizes the previous take; recording does not silently restart. Backgrounding or interruption pauses play and safely finalizes a take. Resume camera only when the scene becomes active. Initially retain the Android 120-second take limit with an advance warning and graceful finalization.

## Native architecture

Use Swift and SwiftUI for application screens and coordination. Capture via AVFoundation on a dedicated serial queue; expose preview through the appropriate native camera view. [Apple's AVCam sample](https://developer.apple.com/documentation/avfoundation/avcam-building-a-camera-app) provides the camera architecture reference.

Use on-device MediaPipe Face Landmarker with asynchronous live-stream handling and a pinned, tested dependency. Its [official iOS guide](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/ios) documents landmarks and blendshapes. Run analysis separately from rendering; discard stale analysis frames instead of accumulating latency.

Port pure game rules to Swift, retaining fixtures from Android. Render games using SpriteKit with a Metal compositor; [SKRenderer](https://developer.apple.com/documentation/spritekit/skrenderer) can render a scene into the compositor's command buffer. Composite filtered camera, game, cue and applicable watermark into a shared output path for preview and recording.

Encode with AVAssetWriter and a bounded pixel-buffer pool. Use one monotonic media clock, subtract paused time and enforce increasing presentation timestamps. Check writer readiness and completion errors; never allocate an unbounded frame queue. Follow [Apple's pixel-buffer timestamp contract](https://developer.apple.com/documentation/avfoundation/avassetwriterinputpixelbufferadaptor/append(_:withpresentationtime:)). Do not use full-screen recording that captures unrelated system content.

Store private clips with UUID filenames and atomic metadata updates only after successful finalization. Review with AVPlayer, export using Photos add-only authorization and share using the native activity controller. Keep recoverable drafts separate from completed clips.

## Input recognition and fairness

Keep raw measurements, calibrated thresholds, accepted events and game cues independently observable in a diagnostic lab. Use baseline calibration, comfortable dwell, hysteresis and release-to-rearm. Face loss must not generate success. Input loss should pause fairly and offer recovery.

Validate mouth opening, closed-lip smile, visible teeth, wide eyes, face squeeze and head movement separately. Teeth visibility must not require a smile or a wide-open jaw: the user's demonstrated near-closed-jaw exposed front teeth must be a positive case. Test against closed-lip smiling, open mouth with covered teeth, tongue, lips and lighting variation. Android teeth accuracy is not established merely by passing algorithm tests. Do not ship unvalidated recognition as confirmed.

Do not reintroduce puff cheeks, tongue or frown as supported controls without their own validated detector. Raising eyebrows and widening eyes must not be mislabeled interchangeable controls.

Sound games use calibrated relative loudness, timing and rhythm. Small/larger sound should map continuously to lower/higher jump or slower/faster acceleration where specified. Show the target level without asking players to shout. Animal Choir evaluates rhythm, not animal species identity; Melody Hop evaluates sound level/timing, not verified musical pitch. Flag speech must expose language availability and a clear fallback. Use on-device speech only when [the recognizer reports support](https://developer.apple.com/documentation/speech/sfspeechrecognizer/supportsondevicerecognition); do not silently upload children's speech to a server.

## Camera and recording quality

Start with an adaptive 1080p/30 capture target and a 720p fallback, subject to device profiling. Do not promise 8K or TikTok-equivalent processing. Keep analysis resolution/rate independent from output, and reduce workload for thermal pressure without changing game rules. Measure sustained performance on the oldest supported hardware.

Mirror the selfie image while keeping text and game labels readable. Transform analysis coordinates explicitly into preview coordinates. Keep encoded dimensions fixed within a take and apply orientation consistently; test rotation during preview and recording. Use availability checks for camera rotation APIs across the chosen deployment range.

## Permissions, privacy and commercial scope

Provide meaningful Camera, Microphone, Photos Add and Speech usage descriptions. Request microphone only for sound/speech play and Photos add-only only when saving. Do not request Face ID authorization for ordinary camera landmark processing. See [Photos add-only access](https://developer.apple.com/documentation/photos/phaccesslevel/addonly).

Process camera analysis locally, discard transient frames and retain clips only when explicitly recorded. No account or social login is needed for basic play. Sharing exports only the clip selected by the player. Review dependency privacy manifests, required-reason APIs, retention and App Store privacy answers before release.

The intended audience includes children and adults. Resolve store audience/category declarations before adding purchases or external links. If entering Apple's Kids Category, implement applicable parental gates and restrictions; do not infer age from a face. Do not add an advertising SDK in the initial port. Consult [Apple's Kids guidance](https://developer.apple.com/kids/) and [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/); this design is not a compliance approval.

The optional commercial plan retains five planned-free games from the reference and a one-time Pro unlock for the remaining games and watermark removal. Use a [non-consumable StoreKit product](https://developer.apple.com/documentation/storekit/product/producttype/nonconsumable), localized store price, verified entitlements, restore, transaction updates and correct cancellation/pending/refund handling. Product IDs and prices remain unconfigured. Android purchases do not automatically transfer to Apple without a deliberately implemented account entitlement service. The preview performs no purchase.

## Acceptance and handoff

Before native release, verify:

1. All 15 games and 75 stages against rule fixtures, including win/loss, first-collision freeze, retry, best score and increasing speed.
2. Each facial gesture with real diverse players and confusable negative expressions. Record false positives and misses, not just a single successful attempt.
3. Sound response, quiet-room calibration, denied microphone and service-unavailable states. Voice-only games must actually respond to voice.
4. Switch cancellation preserves the current session; confirmation prevents every old callback from affecting the new game.
5. At least 20 seconds of active recording, repeated pause/resume, failure/retry and stage transitions. Saved duration should match active recording time within one second; decode beginning, middle and end and verify the exported Photos copy.
6. Rotation, interruption, low storage, encoder failure and background handling without corrupt “saved” clips or unbounded memory.
7. Small iPhone, notched iPhone, large iPhone and iPad physical devices/windows, large text, VoiceOver, reduced motion and Arabic layout.
8. Sustained ten-minute sessions on the oldest proposed supported device, including camera, recognition and recording together.
9. StoreKit sandbox purchase/restore/refund flows if monetization is included; permissions and privacy declarations against actual shipping behavior.

The local Node checks passed 14 interaction groups using a mocked DOM, including video storage navigation, seeking and share cancellation. They establish preview state behavior only. Browser visual inspection could not start because computer-use approval timed out. No native device, camera, recording, accessibility or recognition acceptance check has passed for iOS yet.

Follow the [implementation milestones](../ios-app/IMPLEMENTATION_PLAN.md): native camera shell, recognition lab, individual game ports, compositor/recording, complete UI/localization, optional StoreKit and physical-device/TestFlight acceptance. A Mac with Xcode and Apple signing configuration is needed for native build/distribution. Android bundles and upload keys cannot be converted into an iOS release.
