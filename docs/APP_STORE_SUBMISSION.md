# App Store submission runbook

Target: **Face Chaos** `com.facechaos.mobile` on the Apple App Store.
Decisions: clean bundle ID (not `.lab`), EAS Submit for upload, iPad support stays on.

## Blocked on: new App Store Connect API key

Key `3B899558FB` (issuer `fc6554d6-...`) returns `NOT_AUTHORIZED` — revoked or no access.
Create: App Store Connect → Users and Access → Integrations → App Store Connect API → +.
Role: **Admin** (needed to create the app record; App Manager suffices for uploads only).
Download the `.p8` — Apple only lets you fetch it once.

Provide to the agent: key ID, issuer ID, and the `.p8` file path.

## Once the key works (agent-automated via dist/signing/asc.py)

1. `POST /v1/bundleIds` — register `com.facechaos.mobile` (platform IOS).
2. `POST /v1/profiles` — create **App Store** distribution profile for the new ID
   (plus an AdHoc one if device installs should keep working before release).
3. `POST /v1/apps` — create the app record:
   name "Face Chaos", bundleId from step 1, sku `face-chaos`, primaryLocale en.
   Returns `ascAppId` (numeric) → fill `eas.json > submit.production.ios.ascAppId`
   and update the share URL (open item: final App Store link needs this ID).
4. One atomic commit:
   - `app.json`: `bundleIdentifier` → `com.facechaos.mobile`, version `1.0.0` (done)
   - `.github/workflows/ios-device-build.yml`: second export lane with
     `method=app-store`, new profile name/UUID in export.plist + specifier
   - GitHub secrets: `IOS_PROVISIONING_PROFILE` replaced/added for the new profile
5. Upload: `bunx eas-cli submit -p ios --path <ipa>` (uses ascApiKey fields in
   eas.json — no Apple ID / 2FA needed).

## Store listing checklist (App Store Connect web)

- [ ] Screenshots: 6.7" iPhone (1290×2796) + 12.9" iPad (2048×2732) — up to 10 each
- [ ] App icon 1024×1024 (no alpha) — assets/icon.png is the source
- [ ] Description, keywords, promotional text (all 5 shipped languages can be added)
- [ ] Category: Games → Casual (secondary: Entertainment or Family)
- [ ] Age rating questionnaire — no objectionable content expected
- [ ] Privacy nutrition labels: Camera (used for gameplay, not collected),
      Microphone (on-device sound level only), no tracking
- [ ] Review notes: explain face/sound-controlled gameplay so the reviewer
      doesn't flag "unresponsive controls"; mention camera+mic are required
- [ ] Export compliance: ITSAppUsesNonExemptEncryption=false already set
- [ ] Content rights + contact info; support URL (topreach.github.io/facechaos)

## Before submitting

- [ ] First iPad screenshot pass (supportsTablet is ON)
- [ ] Decide on StoreKit purchase (open item — can ship without it)
- [ ] Guided first-run tour (open item — not required for review)
- [ ] Smoke-test release build on device: language switch, quiz flow, recording

## Verify commands

```bash
python dist/signing/asc.py GET /v1/apps                      # lists apps when key works
python dist/signing/asc.py GET /v1/bundleIds                 # list registered bundle IDs
bunx eas-cli submit -p ios --path build.ipa                  # upload
```
