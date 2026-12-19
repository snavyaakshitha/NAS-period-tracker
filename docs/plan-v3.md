# monthlies v3 — plan for approval

Core idea: **Understand your body, not just your period.**
Built from your mockups and written spec. **Status:** all five phases are live: 1 (design system, Home, Log Today, Calendar), 2 (Cycle Insight, phase and hormone screens), 3 (Body: Explore, Learn, FAQs), 4 (Insights) and 5 (Health & Wellness, You, doctor summary, onboarding). Still to come: the real illustrations from `docs/image-assets.md`.

## 1. Navigation

Bottom bar (same on every main screen): **Home · Calendar · ( + ) · Insights · You**

- **+** opens **Log Today**.
- Bigger areas open from Home → *Explore*: **Log Today**, **My Cycle Insights**, **Hormones & Trends**, **Health & Wellness**.
- **Body** (Explore / Learn / FAQs) opens from Cycle Insight → Body tab, from Health & Wellness → Reproductive Health, and from any “where does this happen?” link.

| Area | Question it answers | Tabs / screens |
|---|---|---|
| Home | What is happening today? | Cycle ring (tap or drag to explore days), Hormones Today card, Next period / cycle length / fertile window, Today at a glance (7 cards), Explore |
| Cycle Insight | What happens through my cycle? | **My Cycle** · **Hormones** · **Body**; phase detail screens for Menstrual, Follicular, Ovulation, Luteal |
| Hormones | Why is it happening? | Full-cycle chart with event markers (estrogen rise, LH surge, ovulation, progesterone rise, drop before period); Today / This phase / Full cycle / Individual; detail screens for Estrogen, Progesterone, LH, FSH |
| Body | Where is it happening? | **Explore** (anatomy with numbered hotspots, changes by phase), **Learn** (4 lesson tracks), **FAQs** (searchable, ~20 questions) |
| Log Today | What am I experiencing? | **Symptoms · Flow · Mood · Sleep · Notes**; favourites, More Symptoms sheet (5 groups), severity, custom symptoms, “no symptoms” |
| Calendar | What happened when? | Month view, logged vs predicted styles, legend, day sheet with edit / mark start or end |
| Insights | What patterns are in my data? | **My Cycle · Symptoms · Trends**, 3 / 6 / 12 month filters, “not enough data yet” states |
| Health & Wellness | How do I care for myself? | Reproductive Health, Skin & Hormones, Energy & Recovery, Digestive Health, Fitness & Nutrition, Mental Wellbeing |
| You | My account and data | Profile, cycle settings, period history, favourites, reminders, privacy and app lock, backup, Apple Health import, doctor summary export, delete data, about and disclaimer |
| Onboarding | Why monthlies? | Welcome (the one strawberry matcha latte), sign-in, short chat setup with “I don’t know” everywhere, privacy note |

## 2. Look (design system)

- **Colours:** strawberry-milk pink background with frosted white glass cards; matcha emerald for growth/positive accents; berry (#8E2445-ish) for headings and primary buttons, used sparingly so screens don't turn red; phases: menstrual pink, follicular matcha, ovulation golden cream, luteal lavender.
- **Hormone colours (everywhere):** estrogen pink, progesterone lavender, LH gold, FSH matcha.
- **Type:** a high-contrast display serif for headings (like your mockups) plus a clean sans for UI text, bundled with the app so they work offline.
- **Components:** glass card, segmented tabs, cycle ring, hormone chart, symptom tile with your icon style (thin berry line icons), bottom sheet, chips, buttons, empty / loading / error states.
- **Brand:** lowercase “monthlies” wordmark and an “m” app icon on a berry tile.
- Follicular symbol is a follicle (concentric cells), not a leaf. No decorative leaves or flowers.

## 3. Accuracy rules (built into the content)

- Hormone charts are labelled **“typical pattern, not your measured levels.”**
- Ovulation and fertile window are estimates, never “day 14” by default, never contraception.
- Phase-based cards say “some people…”, “may…”, never “you will”.
- Insights only show averages and patterns once there is enough logged data, and say how many cycles support them.
- Each lesson and FAQ cites sources (ACOG, NHS, Cleveland Clinic, Office on Women’s Health). Worth a clinician review before App Store release.

## 4. What stays

All current data and logic: your logs, predictions, cloud backup and sign-in, Apple Health import, app lock and decoy PIN, export, delete, offline web app.

## 5. Build order (each phase goes live when done)

1. **Design system + Home + Log Today + Calendar** — the screens you use daily.
2. **Cycle Insight** — My Cycle, four phase screens, Hormones dashboard + four hormone screens.
3. **Body** — Explore (anatomy + hotspots + phase changes), Learn lessons, FAQs.
4. **Insights** — My Cycle, Symptoms, Trends, empty states.
5. **Health & Wellness** six areas, **You / Settings**, doctor summary, new onboarding.

## 6. Decisions needed

1. **Realistic anatomy pictures.** Code can't paint photo-real organs. Options: generate a matching set with an image generator (your mockups' style), or detailed shaded vector drawings (less photo-real, but they can animate between phases).
2. Approve the navigation in section 1 and the build order in section 5.
