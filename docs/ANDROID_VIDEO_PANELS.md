# Your videos and clip review

4 November 2026 · development change on version 68; no Play release generated.

The Video storage menu previously opened a plain AlertDialog titled Your videos. It now opens a Canvas sheet explaining app-private originals and Gallery copies, with a direct My recordings action. The new copy is translated into the five supported languages.

Clip review now uses a bounded, aspect-preserving VideoView with loading/error states, elapsed/total duration, play/pause/replay and seeking. In standard portrait text sizing the preview adapts to remaining space so Save, Share and Delete remain visible. Landscape and enlarged text retain a scrollable layout. Share pauses the video and leaves the review underneath, so cancelling Share preserves the selected clip. Closing review releases playback and periodic callbacks. A failed deletion reports an error instead of silently doing nothing.

Verification on Samsung SM-A176B, separate package `com.facechaos.mobile.verify`:

- Verification APK and test APK built and installed without replacing the Play app.
- `:app:lintRecordingCheck` passed; existing warnings remain.
- Native Your videos → My recordings navigation passed.
- A generated temporary silent MP4 loaded, played, paused and resumed.
- Save and Share buttons were verified visible in the portrait viewport.
- Opening/cancelling Share preserved the review panel and original clip; no external app was selected and nothing was posted.
- Save to Gallery produced a byte-identical MP4. Only the temporary test Gallery copy and temporary source were removed.
- Native storage/review panel renders were visually inspected under ignored `dist/android-video-panels/`. VideoView is a SurfaceView, so these Canvas renders show its playback surface as black; playback was verified separately by the native player state and position, not by those renders.

Existing personal recordings, preferences and production app data were preserved. Video encoding itself was not changed by this UI update. This test does not establish a new real-camera recording duration result, cross-app posting success or landscape/large-text visual correctness. Those remain separate checks.

The installed test app was reopened for the user. Access through camera menu → Video storage (Your videos), or My recordings → select a clip.
