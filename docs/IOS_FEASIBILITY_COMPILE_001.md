# First iOS native compilation gate

5 November 2026. Expo project `@hiresbot/face-chaos`, project ID `2db16bab-1297-4cc6-9480-25380e942c9a`.

**Passed: complete iOS Simulator development build**, including the application and custom Swift module. [Successful Expo build](https://expo.dev/accounts/hiresbot/projects/face-chaos/builds/bff0a19a-0c7f-4c35-9836-37b851ccd34f).

The Mac worker used Xcode 27.1 / iPhone Simulator SDK 27.1. Logs contain the successful Xcode build marker, the `FaceChaosLab.app` application product and `FaceChaosLabNative`. The generated application's deployment target is iOS 16.4. Source-library minimums alone do not override the Expo application's actual minimum.

The initial build compiled the Swift library but selected a colliding Xcode scheme named FaceChaosLab. Artifact collection then failed because only a library was produced. Renaming the CocoaPod to FaceChaosLabNative separated it from the application scheme; the next complete build finished successfully. The Expo JavaScript/native module name remains FaceChaosLab.

The first archive included the repository's non-ignored source. It was checked for signing keys, environment files and recorded videos before submission. The retry used the root `.easignore` to include only the isolated iOS lab: 24 files, 942,995 uncompressed bytes, roughly 601 KB uploaded. Native Android Gradle releases are unaffected by this EAS-only filter.

## What this establishes

- Expo project authentication/linking and cloud source upload work.
- CocoaPods/autolinking find the Swift module.
- Its Apple framework API usage and the React Native application compile for Simulator.
- EAS successfully packages the simulator application.

## What remains unproven

This is not a signed device IPA and cannot be installed on the physical iPhone 12. No runtime simulator UI inspection or physical camera, microphone, gesture, video recording, Photos export or share test has run. Compilation does not establish recognition accuracy, orientation, sustained performance or recording duration.

Next: provision a signed device development build using an active Apple Developer Program membership, register the iPhone and run the [physical acceptance checklist](../ios-app/FeasibilityLab/README.md). Expo login is ready; Apple membership remains unconfirmed. No Apple credentials or signing material were created by this task.

Local evidence is under ignored `dist/ios-eas-success-*.log` and `dist/ios-eas-build-status.json`. Logs are local diagnostics, not source assets for publishing.
