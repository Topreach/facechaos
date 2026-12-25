# iPhone camera-game review — 25 December 2026

## Current evidence

Reviewed source: build 26, version 1.0.0. The current catalog contains **29 games with seven stages each**, not the 15 games/five stages described in older audits.

- Native AVFoundation selfie preview sits behind transparent game artwork. MediaPipe measurements feed the shared Android face rules; game rendering uses the shared Android command stream.
- Start/Pause/Resume, recording and stopping have separate command paths. Game replacement asks for confirmation and resets round ownership.
- Tracking readiness is separate from camera capture. A visible selfie alone does not prove expression detection is ready.
- Current recording code writes H.264 video and can attach AAC microphone audio. Older tutorial claims that every recording is silent are incorrect.
- iOS deliberately requires face/head/sound gameplay controls. Several English tutorials still advertised Android touch fallback or claimed facial detection did not exist. Those instructions were corrected in this review. The route heading now says seven sections.

No USB iPhone was detected during this review. No claim is made about current-device camera clarity, detector accuracy, saved-video playback or sustained frame rate.

## Camera-first design direction

Keep Face Chaos artwork and game rules. Use the interaction pattern of a camera effect rather than replacing the app with a scrolling technical test page:

1. Welcome → full-screen mirrored selfie → Games drawer → short illustrated brief → Start.
2. Keep the face visible. Place the game and its next-action cue in a reserved region; check their position with real face bounds on iPhone and iPad. Avoid extra status cards over eyes or mouth.
3. Show one requested action at a time, an example expression, and a brief accepted-action response. Distinguish “No face”, “Relax to calibrate” and “Ready”; do not display raw measurements in ordinary gameplay.
4. Keep Play/Pause visibly distinct from Record. Record should show a timer and stopping should lead to clip review, Save and Share. Recording remains optional.
5. Freeze a failed round immediately, then offer Retry or Games. Later stages increase challenge without requiring more strenuous expressions or shouting.

TikTok branding, assets and private effect code are not needed. Official reference: [Effect House facial-expression detection](https://effecthouse.tiktok.com/learn/guides/editor-panels/visual-scripting/nodes/head-and-face/facial-expression-detection).

## Implemented camera UI pass

- Compact Look, Videos and Options toolbar over the existing native selfie preview.
- Green Play/Pause stays green during recording; a separate red recording control has its own label. Stop round remains a separate action.
- A small footer status distinguishes camera connection, missing face, neutral calibration, quiet sound calibration, ready, paused, speech listening and finalizing. Quiz speech does not incorrectly wait for volume calibration. New strings cover English, Arabic, French, Spanish and Portuguese.
- New takes require an active, unpaused round; an existing take can still be stopped while paused or after a result. The recording timer no longer assumes a silent clip.
- Start and the optional recording switch remain visible below the scrollable illustrated game brief.
- Existing native game artwork, face-aware cues and rules are retained. These are source changes; no new signed build has been installed or visually verified yet. The iPhone became USB-visible later in the session.

## Remaining verification

On the signed iPhone build, verify camera permission and foreground recovery, neutral calibration, each expression with competing expressions, Play/Pause/Resume during tracking loss, terminal collisions, and switching games. Record a moving round, pause/resume it, save it, then play the saved copy to check duration, orientation, sound and game overlay. Repeat on iPad before claiming tablet readiness.

Also review localized tutorial copy and shared renderer captions for Android touch instructions; this pass corrected the iOS English tutorial module only. The older parity audit remains historical and must not be used as a current release checklist.

## Automated verification

TypeScript typecheck, ESLint and all 15 RN logic tests passed, including new camera-readiness and recording-eligibility checks. SharedRules checks passed 203 game/stage combinations, 609 scene command streams and 145 original tutorials, including terminal collisions, positive wins, continuous sound input, pause responsiveness and round ownership. These checks establish code behavior, not real-device sensor accuracy.
