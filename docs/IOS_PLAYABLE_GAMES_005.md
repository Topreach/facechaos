# iOS playable game integration, build 5

## Implementation

The iOS chooser now launches each of the 15 selected game modes instead of disabling Start. The native capture queue loads the bundled TeaVM compilation of the actual Android MiniGame, RacingGame and supporting rules in JavaScriptCore. There is no remote game-code download. Each round has an owner token; old actions cannot modify a replacement round. Five stages retain earned run coins; retries start stage one with zero run coins and retain the per-game best.

The Android sources remain unchanged. The build generates one compatibility copy of FlagQuiz, replacing the unsupported Java Normalizer implementation with JavaScript String.normalize('NFD'); the remaining normalization, aliases, deck and scoring stay shared. Regenerate with `android-app/gradlew.bat -p ios-app/SharedRules packageAppleRules`. The generated JavaScript is packaged in the CocoaPods resource bundle and deliberately excluded from source linting.

Native GamePainter renders separate scenes into the existing camera/recording composite: gates, escape/hops, garden, voice corridors, duet, snacks, stack, launch, choir, memory, glow, racing, traffic and flags. Facial events select the action required by the current cue. Continuous microphone levels feed the Android sound rules (including release/peak sampling); Vision yaw feeds the traffic lane. Calibration gates face input. Sound modes request microphone permission when selected. The flag game offers English on-device speech and typed country answers; unsupported on-device speech reports an error instead of silently sending audio to a server. Listening/typing pauses the flag timer. Speech requests have a 13-second bound and reject callbacks after round or flag replacement.

The recording path still captures the composited camera/game frames, remains silent and stops after 30 active seconds. Sharing and Photos export remain user actions. This build is an internal signed test, not an App Store release.

## Validation

- TypeScript and ESLint pass; 18 TypeScript tests pass.
- Shared runtime checks pass for all 75 game/stage combinations, pausing, replacement ownership and invalid mode.
- Additional actual-runtime checks verify terminal physical failures and positive wins for Emoji Gates, Bubble Garden, Star Duet, Snack Parade, Smile Stack, Face Memory, Sound Grand Prix, Head Dodge and Flag World Tour.
- Continuous sound-level integration tests also complete Expression Escape, Voice Runner, Melody Hop, Comet Launch, Animal Choir and Firefly Glow. All 15 modes now have a positive stage-one win check, in addition to the 75 initialisation checks. These feed synthetic measurements into the actual rules and do not validate recognition from a human.
- Cloud native builds 5 (c8262180-6f91-4fef-b8d3-71948b7b6e4b) and 6 (7c3b4e5c-bd1d-4209-ac11-d234898edfc6) compiled and signed successfully.
- Build 6 includes SDK-compatible package updates, a non-reused native round generation for facial events and speech callbacks, corrected welcome/instruction copy, microphone deactivation after switching to a face-only game, and HUD spacing below the brand. SDK dependency compatibility check passes. Installation and physical gameplay observations are pending.

## Remaining acceptance work

Passing rule tests does not validate iPhone rendering, facial classifier accuracy, head direction, speech availability, microphone acoustics or saved-video playback. Those require the signed device build. The native art is an iOS scene implementation, not a pixel-identical copy of Android's Canvas renderer. Full native localisation, store purchases and complete store-facing settings remain separate gaps documented in the parity matrix. Do not label this build production-complete based on these checks.

## USB installation

Build 6 IPA passed ZIP integrity, bundle identifier and build-number validation. Size: 11,770,763 bytes; SHA256: f48264fd135d072465a91fa948b5e351a092d9d5a2dca9f0b261ac21ef47d643. Direct update over the existing iPhone installation reported InstallComplete / Installation succeed. The app launched successfully; `dist/ios-build6-installed.png` confirms the welcome screen on the physical phone. The user has been asked to start Emoji Gates for the first physical gameplay observation. No actual gameplay or recording pass has yet been observed for this build.
