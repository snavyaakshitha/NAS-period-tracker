# Image batch 02: Health & Wellness (5 images)

These five pictures sit at the top of the Health & Wellness guides. Like the body animation, each is a
**still base image**; the app draws the movement on top in code (oil building in a pore, blood cells
flowing, a gut wave, muscle working, hormones reaching the brain), following your cycle day.
So the images must be **empty of the moving parts** described in each prompt.

## Rules for every image (paste these with each prompt)

- Same style as the anatomy image already in the app: realistic medical illustration, soft
  strawberry-milk pinks and warm creams, gentle lighting, clean edges. Not cartoon, not 3D plastic.
- **Transparent background** PNG. No glow, halo, shadow on the ground, or vignette around the subject.
- **No text, labels, arrows, numbers or logos** anywhere in the image.
- No leaves, flowers, sparkles or decorative elements.
- Subject centred with a little empty margin on every side; nothing cut off at the edges.
- At least 2048 px on the long side.

## 1. `skin-pore.png` (square, 1:1) — Skin & Hormones

> A realistic medical cross-section illustration of a small block of human skin, viewed from the
> side: the epidermis on top, the dermis below, with one hair follicle (pore) and its oil gland
> (sebaceous gland) clearly visible in the middle. The pore is open and healthy, not inflamed, not
> blocked, with no oil inside it. Soft pinks and warm creams, transparent background, no text or labels.

What the app will animate: oil filling the gland and pore, more in the days before a period; a pore
clogging and a small red inflammation glow when breakouts are more common; calmer skin after.

## 2. `hw-blood-vessel.png` (wide, 3:2) — Energy & Recovery

> A realistic medical illustration of a single blood vessel shown lengthwise and cut open along its
> length, so you can see inside it like a tunnel running left to right across the image. The inside
> of the vessel is **empty, with no blood cells in it**. Soft pinks and reds, transparent background,
> no text or labels.

What the app will animate: red blood cells flowing through, carrying oxygen; a gentle note about iron
on period days.

## 3. `hw-gut.png` (wide, 3:2) — Digestive Health

> A realistic, gentle medical illustration of the front view of the human digestive tract in a softly
> outlined torso: stomach, small intestine and large intestine, with the uterus faintly visible
> behind and below them. Calm, not graphic. Soft pinks and creams, transparent background, no text or
> labels.

What the app will animate: a slow wave moving through the intestines (digestion), slower and a little
swollen when bloating is more common in the luteal phase; a soft glow showing period cramps nearby.

## 4. `hw-muscle.png` (wide, 3:2) — Fitness & Movement

> A realistic medical illustration of a human thigh shown from the side with the skin cut away to
> reveal the muscle underneath, and a small cut-out showing the bundles of muscle fibres inside.
> Relaxed, not flexed. Soft pinks and reds, transparent background, no text or labels.

What the app will animate: the muscle contracting and a strength glow that follows the typical
pattern through the cycle.

## 5. `brain-mood.png` (square, 1:1) — Mood & Mind

> A realistic medical illustration of the human brain seen from the side (sagittal view, cut down the
> middle), showing the inner structures. Soft pinks and lavenders, calm and gentle, transparent
> background, no text or labels.

What the app will animate: estrogen and progesterone dots reaching the brain, and calm or more
sensitive areas glowing in the phases when many people notice mood changes.

## After you generate them

Send all five in one message, in the order above, and say which is which if the order changes.
Each one gets the same checks as batch 01: clean edges, visual review, then a medical accuracy
review before the App Store.

## Later (not needed yet)

The four condition pictures for Reproductive Health (PCOS, endometriosis, fibroids, ovarian cysts)
are listed in `docs/image-assets.md`, Group L.

## Status (received so far)

| File | Status | Notes |
|---|---|---|
| `brain-mood.png` | Integrated, visual review completed. Medical accuracy review pending | Mid-sagittal view; pituitary ring and hormone routes measured on it |
| `hw-muscle.png` | Integrated, visual review completed. Medical accuracy review pending | The leg runs off the top and bottom edges of the image, which is fine for this layout |
| `hw-blood-vessel.png` | Integrated, visual review completed. Medical accuracy review pending | Empty lumen, as asked; cells are animated in code |
| `skin-pore.png` | Integrated, visual review done, medical review pending | Split from a combined image; about 800px, not 2048. |
| `hw-gut.png` | Integrated, visual review done, medical review pending | Split from a combined image; about 800px. Check: the sigmoid colon looks like it joins the top of the uterus (it should pass behind it). |

Originals are in `art-src/original/`, cleaned masters in `art-src/`, phone sizes in `public/art/`.
