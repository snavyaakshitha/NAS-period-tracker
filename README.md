# Monthlies: a free, private period tracker

Explains your cycle day by day, with a living "Body View" scene (hormones, lining, follicle and egg, cervical mucus, symptom weather) you can scrub through. iPhone-first. Data is saved on the phone and, after Sign in with Apple, backed up to the person's own Firebase document so a reinstall restores it. No ads, no analytics.

```bash
npm install --legacy-peer-deps
npm run ios        # run on an iPhone via a development build
npm test           # engine, notification-plan, backup-merge and Apple Health import tests
npm run typecheck
```

## What is in it
- **Onboarding** with no account; gender, goals and condition presets are optional.
- **Today**: body-weather card, Body View, "How are you feeling about it today?" quick log, plain-language "what is happening today".
- **Body View** (`src/engine/cycle.ts` + `src/components/Scene.tsx`, `Tides.tsx`, `Scrubber.tsx`): deterministic `gardenState(day, params)`; day scrubber eases all layers; tap uterus, ovary, egg, cervix or a hormone ribbon for an explanation.
- **Calendar** with phase bands, dashed predicted-period window, projected days faded, logged markers.
- **Logging** (flow, mood, symptoms, pain, energy, sleep, cravings, discharge, meds, note) with a "common in this phase because…" response.
- **Phase pages** for menstrual, follicular, ovulation, luteal; **Delay Decoder**; **Insights** and a doctor question-list export.
- **Notifications** (phone app): phase-aware, neutral text by default, quiet hours, 4-week schedule rebuilt when data changes.
- **Discretion**: PIN lock, optional biometrics, decoy PIN (separate empty profile), discreet in-app name, quick-lock button.
- **Accessibility**: text scale, reduce motion, plain-language mode, labelled controls, adjustable scrubber.
- **Data**: JSON export (PIN hashes excluded); delete-all with a read-back check.
- **Apple Health import** (`src/import/`, `src/v2/HealthImport.tsx`): choose the `export.zip` (or `export.xml`) from Health → Export All Health Data, during setup or from the You tab. It is read on the phone in small pieces (multi-GB and ZIP64 exports work), and only cycle data is kept: period days and flow, spotting, cervical mucus and cycle symptoms. Predictions then learn from up to the last 12 cycles, skipping gaps that look like an unlogged period. What you logged in Monthlies always wins over imported days.

## Web app (iPhone, no App Store)
- Live at https://snavyaakshitha.github.io/NAS-period-tracker/ — in Safari, Share → Add to Home Screen. Pushes to `main` deploy via `.github/workflows/pages.yml`.
- Works offline (service worker in `public/sw.js`). Sign-in is by email on the web; Sign in with Apple, reminders and reading Health directly need the App Store build.

## Honest notes and gaps
- **Rendering stack.** The spec suggested React Three Fiber + Skia. This build uses `react-native-svg` with a requestAnimationFrame clock, which runs on iOS, Android and web with one code path and is easy to test. A GL/Skia scene could replace `Scene.tsx` without touching the engine.
- **Storage.** AsyncStorage (JSON) rather than SQLite, to keep the web target simple. Data is not encrypted at rest; the PIN lock hides the app but is not encryption.
- **Neutral launcher icon** needs native alternate-icon configuration at build time. Only the in-app discreet name and neutral notification text are implemented.
- **Not yet verified on a device.** Verified: type-check, engine/notification tests, web export, and manual browser walkthrough. Notifications, biometrics and sharing on iOS/Android are untested here.
- **Content** is written for education and should get a clinician review before release. Localization/RTL: strings are plain and short, but are not yet extracted into a translation layer.
- The app does not diagnose, is not contraception, and shows predictions as ranges.

## Cloud backup (Firebase)
- `src/cloud/`: Sign in with Apple → Firebase Auth; one Firestore document per person at `users/{uid}`; `merge.ts` combines phone and cloud copies (tested in `test/merge.test.ts`).
- Fill in `src/cloud/config.ts` from the Firebase console, enable the Apple provider in Authentication, create Firestore, and publish `firestore.rules`.
- App-lock PIN never leaves the phone. "Delete all my data" also deletes the cloud copy and the sign-in account.
- Not yet tested on a real iPhone.
