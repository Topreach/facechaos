# Standalone iPhone test

The `preview` EAS profile creates a Release, ad hoc signed iPhone app with its JavaScript bundled. `developmentClient` is false. It does not require Expo Go or Metro to launch.

Build command, from this directory:

```powershell
npx eas-cli@latest build --platform ios --profile preview
```

The existing Apple provisioning profile must include the intended device. Newly registered devices require an updated profile and another build (or re-signing).

Open the successful build page in Safari on the registered iPhone and select Install. Open Face Chaos Lab after installation. Install over the existing copy to retain its private app data; do not uninstall it first. Keep existing clips backed up to Photos before changing test builds.

For the independence test, stop Metro on the computer, launch the app again and test camera, one reaction, the course, recording, video playback and Photos export. This is still the feasibility application with one course, not the completed 15-game product. Camera/reaction performance must be verified on the iPhone.

Build requested in this session: https://expo.dev/accounts/hiresbot/projects/face-chaos/builds/b47c9dd7-9f9a-43e3-b5b5-fde135b600df . Check its final status before attempting installation.
