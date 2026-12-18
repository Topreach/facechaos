# iOS/Android parity audit — December 2026

Goal: the iOS app (ios-app/FeasibilityLab) must match the released Android app (Google Play 0.21.x) in every aspect of functionality, calibration and content before App Store submission.

## Verified identical

| Area | Evidence |
|---|---|
| 15 games, 75 stages, all rules | Same Java sources compiled via SharedRules; check.cjs passes 75 game/stage, 225 scene, 75 tutorial checks |
| Scene rendering | Same renderer sources via command-stream adapter; original atlas PNGs/WAVs copied byte-for-byte (52-hash manifest) |
| Face model | Same face_landmarker.task MediaPipe model, same landmark indices, blendshape names, 0.6 confidences, min(480/w,1040/h) downscale |
| Calibration rules | FaceSignals/HeadSignals/TeethEvidence/SoundGate run inside the shared compiled rules — identical thresholds and sample windows |
| Recording | H.264 MP4, 720-wide portrait, 120 s cap, bitrate = clamp(w*h*7, 4M, 14M) matching RecordingQuality |
| Touch controls | Original MiniGame touch-down/up/cancel, memory-card hit test, lane touches |
| Input modes | faceInput/soundInput/reverseHead and per-game soundPrefs persisted; mic required rules for modes 8/11 |
| Pause semantics | setPaused resets calibration on resume, cancels held input, matches GameOverlay.setPaused |

## Gaps (iOS missing or different)

| # | Area | Android | iOS today |
|---|---|---|---|
| 1 | Localization | 5 languages (en/ar/es/fr/pt) + RTL via AppLanguage/AppText/LanguagePanel; ui.json is source of truth | English only in RN UI AND in SharedRules stubs (Context.getString, AppText, GameLanguage) |
| 2 | Options panel | 8 rows: Game options, My recordings, Rate, Video storage, Language, Privacy policy, Share app, Help | Single sheet: input toggles + Home/Videos/Look/Check/Pause/Close |
| 3 | Game brief sheet | Tutorial steps per game with TutorialArt illustrations, GameLanguage.policy, StageRules/AppText.summary, GameSections route, preview notes; non-English falls back to brief+calibration tip | tutorial image + instructions + stage-1 summary + controlBrief + toggles |
| 4 | Rate | RatingPanel + RatingPolicy (neutral, Play link) | none — needs SKStoreReviewController + App Store id |
| 5 | Share app | StoreActions.share (Play URL text) | none — needs App Store URL |
| 6 | Privacy policy | options row → policy | none |
| 7 | Help | HelpPanel: offline help, replayable GuidedTour, face/sound practice, feedback mailto | none (diagnostics sheet covers practice partially) |
| 8 | GuidedTour | replayable multi-step walkthrough | none |
| 9 | SoundPractice | standalone mic practice meter | none (diagnostics sound source is close) |
| 10 | Video storage panel | explains private clips vs Gallery copies (fc_storage_info) | partially covered by Your videos copy |
| 11 | Clip review | ClipReviewPanel decorated in-app review with seek | native AVPlayerViewController (acceptable equivalent) |
| 12 | Share sheet targets | SharePanel tiles (TikTok/IG/YT/WhatsApp/other) | UIActivityViewController (acceptable equivalent) |
| 13 | Tutorial art errors | n/a | "Loading game illustration…" shows forever when tutorial() fails — error swallowed (CameraScreen catch → art='') |
| 14 | Calibration status text | "Face ready", "No face", "Centre your head" localized + distinct missing-face vs awaiting-neutral | present via faceStatus; verify strings match Android set |
| 15 | CommercialPolicy | present but explicitly not activated | same — no purchases on either side; not a gap |

## Calibration parity notes

- iOS analyze() gates on `!paused && !awaitingStart && game=="running"` plus 60 ms min interval; Android offers every camera frame to a busy-gated single worker — functionally similar.
- iOS runs analysis on the capture queue; MediaPipe video mode with synthetic ms counter. Android passes frame PTS ms. Both feed identical shared rules.
- Known-different: iOS previewFPS stays 0 because AVCaptureVideoPreviewLayer renders natively (telemetry field only — not a defect).

## Work order

1. i18n pipeline: extend localization/generate.py → strings JSON + SharedRules Java tables (R.string ids, Context.getString, AppText, GameLanguage) + AppleRules.setLanguage.
2. RN i18n module + wire all UI strings + language picker + RTL notice.
3. Options parity: add Language, Rate, Privacy, Help, Share app, Video storage rows + sheets.
4. Brief sheet parity: port showGameBrief structure (tutorial steps, policy, sections route, preview notes, localized fallback).
5. Native: SKStoreReviewController requestReview; language command; surface tutorial() errors.
6. Device verification pass once a build path is available (EAS quota resets 2027-01-01; alternative pipeline needed sooner).

## Per-game parity audit (modes 0-14) - gameplay/audio findings

All 15 games run the identical compiled Android MiniGame code (same scoring, stages, renderers, congratulations/result text via EmojiGatesRenderer + InstructionPanel). The audit therefore covered platform glue only: cue plumbing, guides, input routing, and option menus. Verified matching: SoundEvents edge-detection -> AVAudioPlayer cues (start/countdown/go/correct/coin/miss/stage/complete/fail/pause/click + music_garden loop), Animal Choir guide demo (guide_0..11 wavs, pauses round, guide region hit-test), Face Memory touch, Head Dodge lanes, flag quiz typed/spoken answers (answerEntry/answerRequested -> Alert.prompt), pause semantics, recording quality/cap.

Gaps closed in this pass:

| # | Area | Android | iOS now |
|---|---|---|---|
| A | Sounds panel | "Game sound effects" + "Background music" switches + "Preview game sounds" + mic-round note (showSounds) | Options -> Sounds sheet: both switches persisted (audioEffects/audioMusic), preview plays the stage jingle via GameAudio.preview() equivalent, same note |
| B | Pause jingle | SoundEvents fires "pause" cue on pause transition | setPaused calls refreshAudio() once - fires the cue and music stop/start without a rendered frame (paused overlay is cached, so per-frame observe() never ran) |
| C | Stages dialog | showStages lists all 5 stage names | Options -> Stages sheet lists all 5 stages (speed/target per stage_summary) with current marker; shown while a game is live |
| D | Restart from Stage 1 | showPlayMenu -> retryRound() -> runStage(mode,1,0) | Options -> "Restart from Stage 1" issues startGame(mode) -> fresh round, stage 1, coins 0 |
| E | Rating prompt | completed_rounds>=3, 7-day cooldown, never after store opened / opted out; prompt on nextOrRetryStage | Engine counts non-stopped finished rounds (ratingsCompleted) and emits ratingPrompt when due (suppressed while recording); RN Alert -> rate (marks ratingsStoreOpened) / not now (ratingsLastPrompt) / never ask (ratingsDisabled) |

Still open: GuidedTour walkthrough, standalone SoundPractice panel (diagnostics screen is the closest equivalent), App Store share URL (needs app id), StoreKit purchases (CommercialPolicy inactive on Android too - not a gap).

## Hands-free policy (deliberate iOS divergence from Android)

Product objective: Face Chaos is played by face, head, sound and speech only - no tap/hold/holding is ever required to play. Android intentionally ships touch as a per-game fallback ("switch face/sound off for touch-only play"); iOS does not.

- LabEngine.touch() never dispatches gameplay touches (no touchDown/touchUp, touchLane, memoryTouch). The only remaining taps are UI-level: the Animal Choir "hear pattern" replay button and the Flag quiz answer prompt (speech retry / typed accessibility fallback).
- Required controls are enforced, not optional: faceRequired = all supportsFace modes (0,1,2,5,6,7,10,13); micRequired = every mode with a sound-only action (1,3,4,5,8,9,11,12) plus spoken flag answers (14). micRequired is a superset of supportsMicrophone - no game can degrade to touch.
- launch() auto-enables the required control and blocks a mic-required start when the mic is unavailable (same alert path Android uses for modes 8/11). applyInputModes() forces microphoneMode for the required set, ignoring per-game soundChoice.
- Mid-game switch-offs freeze the game on faceBlocked()/micReady and emit an explanatory banner; required switches are disabled-on in the brief and options sheets.
- Note: the English brief copy still mentions Android's touch fallback verbatim - flag for a copy pass if desired.
