# Android tester review response — version 70

14 November 2026. Source reviewed: the user's seven-page `face_feedback-facechaos.pdf` from Downloads. The report describes no critical crashes and proposes four main enhancements. It does not identify the tested build, device/SDK matrix, sample size or reproducible crash cases; its broad compatibility statement is not a substitute for our own checks.

## Findings and implementation

| PDF recommendation | Confirmed baseline | Version 70 response |
| --- | --- | --- |
| Interactive walkthrough, Help and visual prompts | Welcome and per-game instructions existed, but no first-entry interactive flow | Optional five-step guide, offered once and replayable from Help; real game-library selection in practice mode, live face check, opt-in sound practice, recording-switch demonstration and readiness guidance |
| Stronger store description and keywords | Live listing text could not be independently retrieved | Expanded, feature-grounded short/full descriptions in five languages, ready for Play Console; character limits checked; no invented search-volume claims |
| Rate app from Settings | Existing menu stored private stars; it did not submit a Play review | Explicit Rate action opens the production Google Play listing, with HTTPS fallback; private star pre-rating removed; review/testing-feedback availability is controlled by Play |
| Share app from Settings | Video sharing existed, but no app-link share action | Text-only Android share sheet with the canonical production app link and localized invitation; no private recording attached |

## Walkthrough and input isolation

The guide does not create a game session, award coins or record a video. Game selection practices the real library without starting the chosen game. Face practice invokes the existing actual detector and returns observed counters; head-only games can use face practice without switching the current game. Sound practice uses actual foreground PCM measurements, requires an explicit Enable action, and stops on background/close. Returning to an unrequested sound practice does not activate the microphone. The guide's recording toggle is explicitly a demonstration and never changes the real recording preference.

Every page keeps Next/Finish and Skip available in a fixed footer. Android Back and closing are supported. First-run state is marked seen when offered; completion is marked only by explicit Finish. Practice is optional, so completing the guide does not certify recognition accuracy. Help includes lighting, camera positioning, calibration, sensitivity, reverse-head/touch alternatives and silent recording/export instructions.

Device testing caught and corrected a first-entry guard that incorrectly treated the initial paused game preview as an active round. Visual inspection also caught an Arabic header/art overlap and low-contrast Skip button. Headers now explicitly reserve the correct text region and remove decoration for narrow or enlarged-text layouts; subtitles may ellipsize while full Help content remains scrollable.

## Ratings, sharing and feedback

The explicit rating button uses the Play Store URI for `com.facechaos.mobile`, including in the separate `.verify` app, and falls back to HTTPS. It does not use the quota-limited in-app-review API behind a button; [Google's guidance](https://developer.android.com/guide/playcore/in-app-review) explains why a button should not rely on that flow appearing.

Optional reminders retain the three-completed-round threshold, seven-day cooldown and opt-out. Outcomes/star values never filter who may review, no reward is offered and opening the store is not treated as proof that a review was submitted. Existing local star preferences are ignored by the new public-review path, not deleted. A pending Next/Retry action waits until the player returns from the external store, avoiding a recording starting behind it. Rating/app-sharing/feedback actions refuse to interrupt an active recording.

Help → Send feedback composes an email draft to the previously approved support address. It does not send anything automatically, attach media or introduce background telemetry. Existing clip sharing remains user-controlled through installed apps. An online forum/account-linking service was not added: those were optional suggestions in the report and no community backend is configured.

## Verification

- All 37 plain-Java game-rule suites passed.
- Samsung SM-A176B: first-entry five-step flow, practice library, optional microphone Enable boundary, recording-demo isolation, replay/skip, original game identity/coins/stage preservation and Help navigation passed.
- The actual Rate action was intercepted by the test harness and verified to target the production listing. No public rating was posted. App sharing was verified as text-only; feedback as compose-only. No social message or email was sent.
- Fifteen Help layouts across five languages, large text and landscape dimensions passed; 100 existing Canvas Look/Share/Language/Recordings layouts passed after the shared-header correction. Corrected Arabic and enlarged-text renders were visually inspected.
- Existing video library flow passed: synthetic local MP4 play/pause/resume, Share cancellation retaining review, and byte-identical temporary Gallery export. Test media was removed; personal recordings and the Play-installed app were preserved.
- Release build and lint passed: 0 errors, 55 warnings. Bundletool validation and production payload checks passed: identity, non-debuggable state, target API 36, R8/mapping, bundled translations/model, no signing material and 16 KB/four-ABI native layout. All 133 payload entries verified against the existing upload certificate.

The device checks used the separate debug-signed verification variant. They do not establish new real-player expression accuracy, real-camera full-session recording performance, actual store-review eligibility or cross-device production behavior. Runtime rotation transitions were not tested merely by rendering landscape dimensions. Existing native-debug-symbol limitations remain.

## Delivery

Version **0.22.0 / code 70**, production package `com.facechaos.mobile`. The signed AAB and release notes are under `dist`. The connected phone receives the separate **Face Chaos Test** app (`com.facechaos.mobile.verify`), preserving production data. The [store copy](../store-assets/listing/README.md) must be applied separately in Play Console. No Play submission, metadata publication, public review, social post or email delivery was performed.
