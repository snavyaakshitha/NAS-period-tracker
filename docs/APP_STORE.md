# Getting Strawberry Matcha onto the App Store (no Mac needed)

EAS Build compiles iOS in Expo's cloud. You only need a browser and a terminal on any computer (Windows is fine).

## One-time setup
1. **Apple Developer Program**: enroll at https://developer.apple.com/programs ($99/year, individual is fine).
2. **Expo account**: https://expo.dev (free). Then `npm i -g eas-cli` and `eas login`.
3. **Create the app record**: App Store Connect → Apps → "+" → New App. Bundle ID `app.strawberrymatcha.tracker` (register it under Certificates, Identifiers & Profiles if it is not listed; pick a different ID everywhere, including `app.json`, if it is taken). Copy the numeric **Apple ID** of the app into `eas.json` → `submit.production.ios.ascAppId`.
4. **Host the privacy policy**: `public/privacy.html` is served at `/privacy.html` when the web build is hosted. Put that URL in App Store Connect → App Privacy → Privacy Policy URL. Fill in the support email in the file first.

## Build and submit
```bash
npm install --legacy-peer-deps
eas build:configure          # first time only
eas build -p ios --profile production     # EAS creates certificates for you; sign in with your Apple ID when asked
eas submit -p ios --profile production    # uploads to App Store Connect / TestFlight
```
Test through **TestFlight** on a real iPhone first (notifications, Face ID, sharing).

## App Privacy questionnaire (App Store Connect)
- Data collection: **"Data Not Collected"** (nothing leaves the device; no analytics, no ads, no accounts).
- Tracking: **No**.

## Listing text (draft)
- **Name:** Strawberry Matcha: Cycle Garden  *(30-char limit; check availability)*
- **Subtitle:** Free, private period tracker
- **Promotional text:** See what is happening in your body each day: hormones, lining, egg and more, in a cozy illustrated garden. No account. Your data stays on your phone.
- **Description:** Strawberry Matcha explains your cycle in plain language. Scrub through the days of your cycle in the Inner Garden and watch hormones, the uterine lining, the follicle and egg, and cervical mucus change. Log how you feel in about ten seconds and learn why it is common for your phase. Learn each phase (menstrual, follicular, ovulation, luteal), understand late periods with the Delay Decoder, and make a question list for your doctor. Free, with no ads and no account. Your data never leaves your device. Discreet notifications, app lock and decoy PIN included.
  *For cycle awareness and education. Not medical advice, not contraception.*
- **Keywords:** period,cycle,tracker,menstrual,luteal,ovulation,PMS,symptoms,fertility awareness,private
- **Category:** Health & Fitness. **Age rating:** answer the questionnaire honestly; expect 12+ (medical/health information).
- **Screenshots:** 6.9" iPhone size (1320 x 2868) and 6.5". Capture Today, Inner Garden, Calendar, Learn (luteal), Delay Decoder.

## Review notes
- Health and medical apps get extra scrutiny: keep the disclaimers (Settings → About, onboarding footer) visible.
- Guideline 5.1.3 (health data): state in review notes that data stays on device and is never shared.

## Before public release
- [ ] Clinician reads the health content in `src/content/`.
- [ ] Support email added to the privacy policy and App Store Connect.
- [ ] Tested on a real iPhone via TestFlight.
- [ ] Decide about the neutral launcher icon (needs a native alternate-icon plugin).
