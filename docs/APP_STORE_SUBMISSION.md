# App Store submission runbook

Target: **Face Chaos** on the Apple App Store.
Decisions: keep `com.facechaos.mobile.lab` (the app record already exists under it;
bundle ID is invisible to users — the store URL uses the numeric app ID),
EAS Submit for upload, iPad support stays on.

## State — done

- [x] ASC API key `UG9UL5827H` (issuer `fc6554d6-a8a2-4210-8bc9-82d7129a5df2`) — working
- [x] App record exists: **app id `6848316437`**, name "Face Chaos",
      sku `face-chaos`, locale `en-GB`, version `1.0` in PREPARE_FOR_SUBMISSION
- [x] App Store distribution profile `FaceChaos AppStore` created
      (uuid `4d790596-0d13-44b1-aef5-9f21cafc354f`, expires 2027-12-13)
- [x] `IOS_PROVISIONING_PROFILE_APPSTORE` secret set in GitHub Actions
- [x] Workflow exports **two** IPAs per run: `FaceChaos-iOS-adhoc.ipa` (device)
      and `FaceChaos-iOS-appstore.ipa` (submission)
- [x] `eas.json > submit.production` configured (API key + ascAppId)
- [x] `asc.py` fixed: derives `iat` from Apple's Date header (local clock skew)
- [x] app.json version `1.0.0` matches the ASC version `1.0`
- [x] **Build 17 uploaded + processed VALID** (build id
      `a2e16c8f-51c3-4dc3-8e97-1ab908fe2e39`) and linked to version 1.0.
      Build 16 was rejected by ITMS-90683 (missing
      NSPhotoLibraryUsageDescription) — fixed in app.json. ITMS-90725
      (iOS 26.2 SDK) is warning-only until April 2027.

## Upload flow

1. Wait for CI → download artifact `FaceChaos-iOS-appstore.ipa` (unzip)
2. `npx eas-cli submit -p ios --path FaceChaos.ipa` — uploads via the API key,
   no Apple ID/2FA needed.
   **First upload done** (submission `facb2bf9-3546-473e-9da1-0af1e1f0408f`).
   Builds appear in ASC → TestFlight → Builds after Apple finishes processing
   (~15-60 min). If the build never appears, check the account-holder email
   for `ITMS-*` failure messages (common cause: missing PrivacyInfo manifest).
3. In ASC: select the build for version 1.0, complete the listing, submit for review

## Store listing checklist (App Store Connect web)

- [ ] Screenshots: 6.7" iPhone (1290×2796) + 12.9" iPad (2048×2732) — up to 10 each
- [ ] App icon 1024×1024 (no alpha) — assets/icon.png is the source
- [ ] Description, keywords, promotional text (all 5 shipped languages can be added)
- [ ] Category: Games → Casual (secondary: Entertainment or Family)
- [ ] Age rating questionnaire — no objectionable content expected
- [ ] Privacy nutrition labels: Camera (used for gameplay, not collected),
      Microphone (on-device sound level only), no tracking
- [ ] Review notes: explain face/sound-controlled gameplay so the reviewer
      doesn't flag "unresponsive controls"; camera+mic are required to play
- [ ] Export compliance: ITSAppUsesNonExemptEncryption=false already set
- [ ] Content rights + contact info; support URL (topreach.github.io/facechaos)
- [ ] Share URL: swap APP_URL to apps.apple.com link once the app is live

## Before submitting

- [ ] First iPad screenshot pass (supportsTablet is ON)
- [ ] Decide on StoreKit purchase (open item — can ship without it)
- [ ] Smoke-test release build on device: language switch, quiz flow, recording

## Verify commands

```bash
python dist/signing/asc.py GET /v1/apps                      # lists apps
python dist/signing/asc.py GET /v1/bundleIds                 # registered bundle IDs
python dist/signing/asc.py GET /v1/profiles                  # provisioning profiles
bunx eas-cli submit -p ios --path FaceChaos.ipa              # upload
```
