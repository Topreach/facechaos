# iOS camera lifecycle correction, build 2

14 December 2026. The supplied iPhone screenshots establish that the standalone test application is installed and runs. They show a blank camera, disabled course controls, no detected face and zero preview fps. They do not establish a single root cause.

Inspection found that every React Native non-active event called the native background command. iOS inactive transitions therefore stopped the capture session, and there was no foreground restart path. The app also overwrote status guidance without displaying the native error persistently beside the camera.

The lifecycle policy now ignores transient inactive/unknown states, stops on an actual background event, and restores capture on foreground only after the user requested camera access. The native foreground command checks authorization and configuration and restores the session without resuming gameplay or recording automatically. Restart clears stale errors. A camera-state label and native error are displayed above the preview.

TypeScript and ESLint passed. Sixteen tests passed, including two lifecycle regressions: transient inactive must not stop capture; background/foreground commands require prior camera opt-in. These are logic tests, not proof of physical camera operation.

The fix requires a new native standalone build, `ios.buildNumber` 2. After installing over the existing copy, enable the camera, verify a live picture/fps and face calibration, open/close Notification Center, leave/return to the app, and test a short recording. Backgrounding should finalize the current take and pause play; returning should restore the camera while leaving gameplay paused. If it remains blank, capture the displayed error and collect native device logs rather than attributing it to Expo hosting.
