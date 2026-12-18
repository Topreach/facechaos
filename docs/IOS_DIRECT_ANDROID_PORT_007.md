# Direct Android renderer port, build 7

This replaces build 6's independently written GamePainter scenes. That file has been removed, along with the public Reaction practice entry and duplicate React Native game HUD/result cards.

## Source of truth

The SharedRules build compiles these existing Android files directly, without copying or rewriting their scene code: EmojiGatesRenderer, GateExtraArt, EscapeArt, VoiceArt, VoiceCourseArt, DuetArt, CollectionArt, ExtrasArt, RacingArt, SectionArt, FlagArt, InstructionPanel, OverlayLayout, TutorialArt, GameCatalog and SoundEvents. The same MiniGame/RacingGame and supporting Android rules remain in use. Original atlas PNGs and WAV audio are copied byte-for-byte into the iOS resource bundle. A manifest records 45 original source/asset SHA256 hashes.

The platform adapter implements Android graphics primitives as a drawing-command stream. CoreGraphics executes those commands on iOS, with the original sprite crop rectangles, transforms, gradients, paths, placement, timing, captions and result art. UIFont supplies native text metrics and baseline drawing. The Android flag normalization compatibility substitution remains limited to JavaScript Unicode normalization. The Context/AppText adapters currently select English; this is not complete localisation parity.

Game instruction illustrations now come from the actual Android TutorialArt class. The chooser's text and control briefs are exported from GameCatalog. Native SoundEvents selects cues from the original WAV files and preserves microphone feedback suppression. Camera output dimensions follow the phone viewport so the game is not cropped horizontally by the taller iPhone display; the same composite is passed to recording. Camera, recognition, permissions, Photos and sharing remain iOS platform implementations.

## Validation

- Original source/asset hashes verified against Android.
- 75 game/stage rule combinations and positive win checks for all 15 stage-one modes passed.
- 225 original scene command streams and 75 original tutorial outputs passed JSON parsing, graphics-state balance and absence of gameplay mutation during rendering.
- TypeScript, ESLint and 18 TypeScript tests passed.
- Cloud build 7 (29fa8dd5-7022-4fe7-aba7-3d79be1e9899) compiled and signed successfully. Native installation and physical visual comparison are pending.

## Follow-up build 8

Build 8 (0b9ced14-f027-4f14-b93a-e6d5e651713a) adds original MiniGame touch-down/up/cancel handling, memory-card hit testing, lane touches and microphone/face input switches. It implements the actual Animal Choir guide button and generates its twelve WAV examples from Android AnimalGuide.samples. During an example the round is paused, input is suppressed and the microphone baseline resets before play resumes. Reverse head steering is available. The native flag card opens spoken/typed answers. Footer measurement supplies the Android OverlayLayout controls height. The display name becomes Face Chaos while preserving the installed bundle identifier and data.

The canonical local rebuild is `android-app/gradlew.bat -p ios-app/SharedRules exportApplePort`, followed by `node ios-app/SharedRules/check.cjs`. This packages the compiled renderer, copies unchanged original assets, exports original catalog text, generates rhythm guide WAVs and writes the source/asset manifest.

Additional checks pass for original touch planting/blooming, held acceleration, old-touch isolation and paused guide playback. All 15 original scenes were rendered into `dist/android-port-reference/all-games.png` for visual inspection. This montage is a diagnostic render on a plain background, not a screenshot from the iPhone.

## Physical build 7 observations

The IPA passed ZIP integrity, build-number and eight-atlas checks. SHA256: 44ccdc98d9baf6261a45520939b045649848b55f6484c873934c2bea6cac9909. Direct USB installation succeeded. `dist/ios-build7-current.png` shows the original Android Emoji Gates runway, gate and character, with original HUD and instruction card over the phone camera. `dist/ios-build7-stalled.png` was captured after the user's report that a face element was missing; the chooser was open, and the retained HUD showed 1/6 gates and one coin. This establishes that at least one facial event passed a gate, not that the round or all controls work correctly. The user has been asked which face element is missing. App-only logs did not reveal a relevant uncaught/graphics error. Build 8 installation and further physical acceptance remain pending.

## Live-selfie correction, build 9

The user clarified that the missing element is their own live camera image after Start. Build 9 separates the camera and transparent game layers to match Android's architecture: AVCaptureVideoPreviewLayer renders the native selfie independently, a camera-only layer shows Look effects when enabled, and a transparent CALayer displays the original Android game. The recording encoder receives an offscreen composite of camera and overlay. Game drawing no longer replaces the entire live camera layer with an opaque bitmap. Camera interruption and media-service-reset notifications now report/recover the capture session. Automatic audio-session reconfiguration is disabled because microphone setup already configures its session explicitly.

The reference-render test confirms that all 15 game command streams preserve a transparent pixel in the central selfie area. This is a regression check on artwork transparency, not proof that the iPhone camera issue is fixed; build 9 still needs compilation, USB installation and direct observation after Start. Build 8 compiled and signed successfully, but the camera correction supersedes it for installation.

Build 9 (652e207e-6c0c-4957-898f-042e205d3654) compiled and signed successfully. The downloaded IPA passed ZIP/bundle/build checks and contains eight original sprite atlases and twelve animal guide WAVs. Size 27,956,373 bytes; SHA256 3208585c0020c8400f6db337f62b87346ea39710fbea2091bb5837ec6512f1f1. USB installation reported InstallComplete / Installation succeed, and the app launched successfully. `dist/ios-build9-installed.png` confirms the home screen. The user has been asked to start Emoji Gates and hold their face in view for the live-preview acceptance check. No post-Start camera pass is claimed yet.

The next capture, `dist/ios-build9-game-check.png`, showed the idle camera screen with Choose a game, rather than a running game. The camera area contained a very dark textured image with no visible face. This does not establish whether Start preserves the selfie. The user has been asked to face the front camera in good light and actually start Emoji Gates before the next capture.

This is a direct port of the Android game renderer rather than a claim that every Android platform feature has been ported. Native localisation, purchases and some settings still need parity work. Physical recognition and recording quality need real-device testing. Do not call the full iOS app production-complete from command-stream tests alone.
