# Face Chaos

Android camera-overlay mini-games controlled with facial expressions, head movement and sound, with touch alternatives where supported.

## Latest prepared Android release

**0.22.0 (version code 70)** — package `com.facechaos.mobile` — Android 8.0+ — target API 36. Signed bundle prepared locally; Play publication is separate. See [release checks](docs/RELEASE_0220_070.md) and the [tester-review response](docs/ANDROID_REVIEW_RESPONSE_070.md).

- 15 games with five increasingly fast stages each.
- Emoji Gates: mouth opening, closed-lip smile, visible teeth, wide eyes and face squeeze.
- Live selfie preview, calibration and sensitivity controls.
- Game-switch confirmation and separate game sessions.
- Optional silent camera/game recordings, local clip library, Gallery export and Android sharing.
- Core interface languages: English, Arabic, French, Spanish and Portuguese.

[Android build instructions](android-app/README.md) ? [Release notes and verification](docs/RELEASE_0200.md) ? [Recognition audit](docs/recognition-readiness-audit.md) ? [Privacy policy](https://topreach.github.io/facechaos/privacy.html)

## Build and test

Latest prepared Play upload: [0.22.0 / version 70](docs/RELEASE_0220_070.md), adding guided practice, Help, public store-review routing, app-link sharing and translated store copy. The signed AAB is available locally under `dist/FaceChaos-0.22.0-70-play.aab`; it has not been uploaded to Play.

The quality-fix branch prepares [Google Play version 68 (`0.21.2`)](docs/GAME_FAILURE_AUDIT_068.md), improving [camera brightening, warmth and smoothing](docs/CAMERA_LOOK_060.md) with a clearer effect and momentary original comparison, plus [Canvas Look and Share panels](docs/CANVAS_PANELS_062.md) and redesigned recordings and language sheets. Version 68 makes the first physical collision fatal, freezes results and aligns instructions with each game. Preview and recordings share the effect while recognition input stays original. It retains [continuous recording](docs/RECORDING_059.md), the [welcome homepage](docs/WELCOME_057.md), R8 optimization, bundled translations, updated Fragment and adaptive orientation/resizing support. Billing setup remains inactive; see [quality fixes](docs/PLAY_QUALITY_055.md) and [optimization notes](docs/PLAY_OPTIMIZATION_056.md).

Use Android SDK 36 and Java 17 or newer. From `android-app`:

```powershell
.\gradlew.bat :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug
```

Release signing uses a private, locally supplied upload identity. No signing keys, passwords, personal clips or device captures are included in this repository. See [release setup](android-app/README.md#release-signing).

The `android-app/checks` Java programs exercise controller algorithms and game rules. Android instrumentation checks additionally verify model loading, rendering, recordings and session transitions. Synthetic observations do not establish real-player recognition accuracy. Newly added wide-eye and face-squeeze gestures still need real-player/device validation.

Animal Choir checks sound rhythm, not animal identity. Melody Hop uses sound level/timing rather than musical pitch. Flag World Tour currently accepts English country names. Clips remain silent; in-app ratings are local feedback rather than public Play reviews. Some secondary diagnostic text remains English.

## Project structure

The [iPhone and iPad design package](ios-app/README.md) includes a local interactive preview and [native implementation specification](docs/IOS_APP_DESIGN_V1.md). It is a design simulation; native iOS implementation and device validation remain pending.

- `android-app/`: current native Android app, original game artwork/audio and checks.
- `ios-app/`: universal iPhone/iPad design preview, reference catalog and implementation handoff.
- `docs/`: design, feature validation, release notes and historical development records.
- `recognition/`, `scripts/`, `project.godot`: earlier desktop/Godot prototype and recognition lab.
- `mobile-design/`: interactive design prototype.
- `web/privacy/`: public privacy-site source; the live site is deployed from `gh-pages`.
- `store-assets/`: asset prompts/provenance; generated export files remain local.

[Project history](docs/PROJECT_HISTORY.md) ? [Earlier Android notes](docs/ANDROID_HISTORY.md)
