# iOS parity with Android version 71

Updated 26 November 2026. Android sources, signing and release artifacts are unchanged by this work.

## Native feasibility app changes

- Camera entry no longer requests microphone permission. Selecting Sound explicitly requests it; selecting a facial control removes the audio input. Comfortable sound strength determines jump power.
- Natural uses a midtone tone curve and mild luminance sharpening. Smooth adds Core Image noise reduction. Mode, intensity and warmth persist. Momentary comparison restores the original. Camera effects run before game graphics and after raw Vision analysis; preview and recording share the processed image. Apple filters approximate Android's intent, not identical pixels.
- First collision freezes gameplay. Retry resets course, stage and coins. Five stages progressively increase obstacle speed. Best coin count persists.
- Control switching during a running course asks Yes/No and starts a fresh course if confirmed. Switching is blocked during recording/finalization.
- Record requires a running course and resumes it. Review, sharing, Photos export, selection and deletion cannot interrupt the writer. Pause/retry/next stage preserve the current take.
- Private recordings survive app reopening. Known clips can be selected for native playback or deleted with confirmation. Deleting the app copy does not remove an exported Photos copy.
- Experimental wide-eye and squeeze measurements and calibrated gates added. Visible teeth no longer require a minimum jaw opening. These are diagnostic heuristics, not validated recognition parity.

## Validation

TypeScript, ESLint and ten reaction logic tests passed. Fourteen existing design-preview interaction groups passed. A cloud Mac simulator build was requested with explicit source-upload approval: `3254bfdd-0f0a-42f9-9317-ff62412ab165`. The build finished successfully on the cloud Mac. This confirms native compilation, not real-device behaviour. A simulator build is not an installable physical-iPhone release.

## Remaining work for the complete Apple app

| Area | Current status |
|---|---|
| 15 games / 75 stages | Design preview has catalog and interaction reference; native app still has one obstacle course |
| Face controls | Apple Vision heuristics; physical tests for teeth, eyes and squeeze still required |
| Head steering and game-specific sound/speech | Not yet ported |
| Full camera shell, instructions, Help and sheets | Design preview only; native lab retains diagnostic controls |
| Five native languages and RTL | Design preview only; native localization still required |
| Recordings | Native single shared compositor and persistent clip selection; lab still caps takes at 30 active seconds |
| Complete video library design | Functional selection/deletion added; decorated library and accessibility validation pending |
| Pro purchases and restore | StoreKit implementation and sandbox tests pending |
| Rating and app-sharing links | Apple app registration/ID required; do not reuse Google Play links |
| App Store build | Signing, privacy disclosures, real iPhone/iPad testing and submission pending |

## Device acceptance

Test camera entry without microphone prompt, optional Sound, denied microphone and return to facial input. Compare Off/Natural/Smooth at identical lighting and compare the saved MP4. Check original comparison after backgrounding. Test collision, retry, five stages and best score. Record across pause/retry/next stage, reopen the app and play the full clip, cancel sharing, export Photos, and delete only a disposable app clip. Compare teeth against empty mouth opening and closed-lip smile; compare wide eyes and squeeze against blinks and neutral. Repeat on iPhone/iPad with larger text, VoiceOver and low storage.

References: [Core Image filters](https://developer.apple.com/documentation/coreimage/processing-an-image-using-built-in-filters), [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).
