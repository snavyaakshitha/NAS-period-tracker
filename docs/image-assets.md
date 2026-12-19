# monthlies — image asset manifest

You generate these in ChatGPT; I build everything else (labels, hotspots, cycle ring, charts, icons, transitions) in code.
**63 images** across 12 groups. Labels, numbers and arrows are never part of an image.

Reference mockups (the files you sent):
- **M1** `IMG_8992.png`: Home, My Cycle Insights, Your Reproductive System.
- **M2** `IMG_8991.png`: Log Today, More Symptoms.
- **M3** `IMG_8990.webp`: Cycle Insight, Follicular Phase.
- **M4** `IMG_8989.webp`: Home, single screen.

## Status tracker

Statuses, in order: **Pending generation** → **Generated** → **Integrated** → **Visual review completed** → **Medical accuracy review completed** → **Production approved**.
An asset is only *Production approved* after a clinician (or similarly qualified reviewer) has checked it. My own anatomy check (below) counts towards the visual review, not the medical one.

### Received

| File | Batch | Status | Where it's used | Notes |
|---|---|---|---|---|
| `brand-latte.png` | 01 | Visual review completed (medical review not needed: brand image) | Welcome screen only | Cleaned: removed the hazy glow and two stray glow shapes beside the glass; cropped to the drink. |
| `system-front.png` | 01 | Visual review completed · **Medical accuracy review pending** | Body → Explore (7 hotspots, zoom), Cycle Insight → Body tab | Anatomy check passed: uterus with cavity, endometrium and myometrium; tubes from the upper corners with fimbriae over the ovaries; ovarian ligaments; cervix projecting into the vagina with fornices; vaginal folds. For the reviewer: follicles are drawn bulging on the ovary surface and larger than life (teaching style); both ovaries show several follicles, so it is a general view, not a specific phase. |
| `system-front-alt.png` | 01 | Visual review completed · **Medical accuracy review pending** | Health & Wellness → Reproductive Health header | Cleaned: removed a pale band behind the organs and a red fringe. For the reviewer: the ovaries show a net of vessels and many small follicles, which some readers could take as polycystic, so it is **not** used for the PCOS card or any condition. Not a phase image. |

Batch 01 arrived as three attachments without file names. The brief listed them as system-front, system-front-alt, brand-latte; they arrived as latte, then the two anatomy images, so I took the cleaner one with the larger, separate follicles as `system-front` (the primary). Swap the two files in `art-src/` if that's the wrong way round.

**Files:** originals as received in `art-src/original/`; cleaned masters in `art-src/` (made by `scripts/clean-cutout.py`); app images in `public/art/` as WebP (`scripts/optimize-art.py`). Hotspots are measured on the cleaned masters and stored in `src/art/registry.ts` as fractions of the image, so they stay aligned on any screen.

### Still needed, by priority

**Priority 1: core screens (they show placeholders today)**
- Body → Explore and Cycle Insight, so the anatomy changes with the phase: `system-front-menstrual.png`, `system-front-follicular.png`, `system-front-ovulation.png`, `system-front-luteal.png` (B1 phase variants: edit `system-front.png` and keep everything else identical, so the hotspots still line up).
- Body → Explore detail card, one per part: `organ-ovary.png`, `organ-follicle.png`, `organ-egg.png`, `organ-tube.png`, `organ-uterus.png`, `organ-cervix.png`, `organ-vagina.png`, `organ-corpus-luteum.png`, `brain-hp.png`.

**Priority 2: Body → Explore, "See it in your cycle" strips**
- Follicle journey: `follicle-1-early.png` … `follicle-7-corpus-albicans.png` (7).
- Uterine lining: `lining-1-menstrual.png` … `lining-5-premenstrual.png` (5).
- Cervical mucus: `mucus-dry.png`, `mucus-sticky.png`, `mucus-creamy.png`, `mucus-eggwhite.png`.
- The egg after ovulation: `event-egg-capture.png`, `event-egg-in-tube.png`, `event-egg-dissolving.png`.

**Priority 3: Health & Wellness**
- Guide headers: `skin-acne.png` (Skin & Hormones), `hw-energy.png` (Energy & Recovery), `hw-digestive.png` (Digestive Health), `hw-muscle.png` (Fitness & Nutrition), `sx-mood.png` (Mental Wellbeing).
- Reproductive Health → Common conditions: `cond-pcos.png`, `cond-endometriosis.png`, `cond-fibroids.png`, `cond-ovarian-cyst.png`.

**Priority 4: planned, but no screen shows them yet** (generate last; I'll add each one to its screen when it arrives)
- Home corner art: `ovary-tube-hero.png` and its phase versions `ovary-tube-hero-menstrual.png`, `-ovulation.png`, `-luteal.png`.
- Symptom explainers: `sx-cramps.png`, `sx-bloating.png`, `sx-breast.png`, `sx-headache.png`, `sx-fatigue.png`, `sx-digestion.png`, `sx-sleep.png`.
- Hormone sources: `pituitary.png`, `hormone-sources.png`.
- Skin: `skin-healthy.png`, `skin-oily.png`. Food: `hw-food-iron.png`, `hw-food-protein.png`.
- Others: `mucus-watery.png`, `event-implantation.png`, `organ-endometrium.png`.

**Tips for the next batch:** ask ChatGPT for a transparent PNG with **no glow, shadow, halo or backdrop** behind the subject (the cleanup removes these, but it's cleaner without them), keep the subject fully inside the frame, and for the four `system-front` phase variants give it `system-front.png` as the image to edit, so the framing matches.

---

## How to generate (read once)

1. **Paste the style block** below at the start of every prompt, then the asset prompt.
2. **Settings in ChatGPT:**
   - Pick the size listed for each asset. Only 1024×1024 (square), 1536×1024 (landscape) or 1024×1536 (portrait).
   - Ask for **"transparent background, PNG"** where the asset says *transparent*.
   - Prefer the high-quality setting.
3. **Phase variants must match their base exactly**, so hotspots line up.
   - Generate the base first.
   - In the same chat, upload or select that base and use **edit**: *"Keep the composition, camera angle, scale and position of every structure exactly the same. Only change: …"*.
   - Don't regenerate variants from scratch.
4. **Name each file exactly as listed** and send the PNGs back to me (batches are fine).
5. **What I do with them:**
   - Convert to optimized WebP in two sizes (phone and large phone/tablet), keeping transparency.
   - Calibrate the hotspot positions on each image.
   - Run the anatomy check below.
   - Keep your PNG originals yourself (Files/Drive): they are your masters for future edits.
6. **Retry rule.** If an image has text, labels or extra organs baked in, regenerate it. These are the common AI anatomy mistakes:
   - ovaries fused to the tube ends
   - three tubes
   - a heart-shaped uterus
   - an egg bigger than its follicle

### Style block (prefix for every prompt)

> Premium realistic medical illustration, modern anatomy-atlas quality, soft diffused studio lighting, gentle 3D rendering with subtle subsurface scattering, natural tissue colours in soft strawberry-milk pinks and warm coral (not neon, not dark blood-red, not cartoon, not gory), clean refined edges, calm and educational. Anatomically accurate. No text, no labels, no numbers, no arrows, no lines pointing at anything, no watermark, no leaves, no flowers, no decorative props. Subject isolated and centred with generous even margin on all sides.

Background column key:
- **T** = transparent PNG.
- **S** = soft blurred strawberry-milk pink studio background (only where noted).

### Anatomy check I do on every image before it goes live

Per asset:
- Every structure in *Must show* is present, in the right place and the right number.
- Nothing from *Must not* appears.
- Proportions are plausible.
- No baked-in text.

Anything I'm unsure about, I flag to you rather than ship. This catches clear errors, but it isn't a substitute for a clinician's review: get one before the App Store release.

### Orientation convention

Front view, as if facing the person. So the person's **right** ovary appears on the **image's left**. Hotspot IDs use the person's side (`ovary-right` = image left).

---

## Group A — Brand and onboarding (1)

**A1 · `brand-latte.png`** · 1024×1536 · T
- **Used in:** Welcome / onboarding hero, the only place it appears. Ref: the latte in M2 and M3, done properly.
- **Must show:** tall clear glass; bottom layer strawberry purée with visible fruit texture; middle creamy milk; top vibrant emerald ceremonial-grade matcha with a fine foam; one halved fresh strawberry on the rim; a pale pink paper straw. Soft natural highlights on the glass.
- **Must not:** muddy, olive or yellow matcha; leaves; flowers; table; hands.
- **Prompt:** *A tall clear glass of iced strawberry matcha latte, photographed in a premium editorial style. Three clean layers: bottom, real strawberry purée with tiny seeds; middle, creamy white milk; top, vibrant emerald-green ceremonial-grade matcha with a fine microfoam, the green bright and rich like high-grade uji matcha, not olive or yellow. A few ice cubes, gentle condensation, a halved fresh strawberry on the rim and a pale pink paper straw. Soft light from the upper left. Transparent background, product cutout, no shadow on the ground.*

(The app icon, wordmark and all UI icons are drawn in code, so they are not on this list.)

---

## Group B — Whole reproductive system (5 + 4)

**B1 · `system-front.png`** · 1536×1024 · T
- **Used in:**
  - Body → Explore main view, with numbered hotspots.
  - Cycle Insight → Body tab.
  - Phase detail screens (header).
  - Health & Wellness → Reproductive Health header.
- Ref: M1 right screen, M3 right screen.
- **Must show** (front coronal view, slightly cut-away so the inside of the uterus is visible):
  - uterus (fundus, body, cavity)
  - endometrium lining the cavity
  - myometrium wall
  - both fallopian tubes leaving the upper corners (cornua)
  - fimbriae fanning near each ovary
  - both ovaries, each held by a short ovarian ligament to the uterus (not glued to the tube)
  - cervix with the cervical canal
  - upper part of the vagina
- **Composition** (keep it so hotspots fit):
  - uterus centred, fundus top at ~25% height
  - ovaries at ~18% and ~82% width, ~45% height
  - cervix ~72% height
  - vagina ends at the bottom margin (~92%)
- **Must not:** bladder, bones, external genitalia, labels, a third tube.
- **Prompt:** *Front view of the female reproductive system as in a modern anatomy atlas, the uterus shown in a gentle cut-away so the uterine cavity and its soft pink lining are visible inside the muscular wall. The uterus is centred with its rounded top a quarter of the way down the image. Two fallopian tubes curve outward from the upper corners of the uterus, each ending in delicate finger-like fimbriae that drape near an oval ovary. Each ovary sits at the sides at mid-height, connected to the uterus by a short ovarian ligament, not fused to the tube. The ovaries show a few small follicles beneath their surface. Below, the cervix with its narrow canal, then the upper vagina reaching the bottom edge. Balanced, symmetrical, calm.*
- **Hotspots** (placed in code, measured on the delivered image): `uterus`, `endometrium`, `tube`, `follicle`, `ovary`, `cervix`, `vagina`.

**Phase variants of B1** (edit B1; keep everything identical):

- **B1-m · `system-front-menstrual.png`**
  - *Change only:* the lining inside the uterus is thin and partly detaching in soft deep-rose fragments, with a small amount of menstrual flow moving down through the cervical canal. Both ovaries show only small early follicles.
  - Hotspots: + `flow`.
- **B1-f · `system-front-follicular.png`**
  - *Change only:* the lining is noticeably thicker and fresh pink. The ovary on the image's left shows one larger growing follicle (a fluid-filled sac) bulging slightly at its surface, among smaller ones.
  - Hotspots: + `follicle` on `ovary-right`.
- **B1-o · `system-front-ovulation.png`**
  - *Change only:* the large follicle on the image-left ovary has just opened at the surface and a tiny egg surrounded by a soft cloud of cells is being swept toward the fimbriae, which are curved closely over the ovary. Lining thick.
  - Hotspots: + `egg`, `follicle`.
- **B1-l · `system-front-luteal.png`**
  - *Change only:* where the follicle opened, the ovary now shows a small yellow-gold corpus luteum. The uterine lining is at its thickest, soft and velvety. A tiny egg is partway along the image-left tube.
  - Hotspots: + `corpus-luteum`, `egg`.

**B2 · `ovary-tube-hero.png`** · 1024×1024 · T, with 4 phase variants (B2-m, B2-f, B2-o, B2-l, named `ovary-tube-hero-<phase>.png`)
- **Used in:** Home dashboard, top-right corner, the decorative-but-meaningful anatomy in M4. It fades behind the "Hormones Today" card and changes with the selected day.
- **Must show:** one ovary, the end of the fallopian tube with fimbriae draping over it, a short length of tube curving up-right out of frame (it should look like it continues to the uterus off-image).
- **Must not:** the uterus fully in frame, labels.
- **Prompt (base = follicular):** *Close three-quarter view of a single ovary with the end of the fallopian tube and its fine fimbriae draping over it. The tube curves up and out of the top-right of the frame. The ovary shows one larger glowing growing follicle near its surface and several small ones. Soft pink and peach tissue, a warm golden glow from the large follicle.*
- **Variants** (edit, change only):
  - **m:** small follicles only, no glow.
  - **o:** the large follicle has opened, releasing a tiny egg in a cloud of cells toward the fimbriae.
  - **l:** a yellow-gold corpus luteum where the follicle was.
- **Hotspots:** `ovary`, `fimbriae`, `follicle` / `egg` / `corpus-luteum` by phase.

---

## Group C — Organ close-ups for Body → Explore detail sheets (9)

All 1024×1024 · T. Each opens when a hotspot is tapped ("closer anatomical view").

- **C1 · `organ-ovary.png`**
  - **Must show:** an ovary cut in half: outer cortex with follicles at several stages (many tiny, a few medium, one large fluid-filled antral follicle), inner medulla with blood vessels, a small pale corpus albicans.
  - **Prompt:** *Cross-section of a human ovary, cut in half to show the inside: the outer cortex packed with follicles at different stages from tiny to one large fluid-filled follicle, the inner medulla with fine blood vessels, and a small pale scar-like corpus albicans.*
  - **Hotspots:** `cortex`, `medulla`, `follicle-small`, `follicle-large`, `corpus-albicans`.
- **C2 · `organ-follicle.png`**
  - **Must show:** a mature (Graafian) follicle in cross-section: fluid-filled antrum, the egg (oocyte) on a mound of cells (cumulus), granulosa cell layer lining it, outer theca layers.
  - **Prompt:** *Microscopic-style 3D cross-section of a mature ovarian follicle: a round sac filled with clear fluid, lined by a layer of granulosa cells, wrapped in outer theca layers, with the egg cell sitting on a small hill of cells on one side.*
  - **Hotspots:** `antrum`, `oocyte`, `cumulus`, `granulosa`, `theca`.
- **C3 · `organ-egg.png`**
  - **Must show:** oocyte with clear zona pellucida ring and the corona radiata cells around it; nucleus visible.
  - **Prompt:** *A human egg cell (oocyte) as seen under a microscope, rendered in soft 3D: a round cell with a visible nucleus, surrounded by a clear glassy shell (zona pellucida) and a halo of small cells (corona radiata).*
  - **Hotspots:** `nucleus`, `zona`, `corona`.
- **C4 · `organ-tube.png`**
  - **Must show:** one fallopian tube from the uterine end to the fimbriae: narrow isthmus, wider ampulla, funnel (infundibulum) with fimbriae; a cut-away window showing the folded inner lining with tiny hair-like cilia.
  - **Prompt:** *A single fallopian tube lying horizontally, narrow at the left where it would join the uterus, widening to the right into a funnel with delicate fimbriae. A small cut-away window shows the folded inner lining covered with tiny hair-like cilia.*
  - **Hotspots:** `isthmus`, `ampulla`, `infundibulum`, `fimbriae`, `cilia`.
- **C5 · `organ-uterus.png`**
  - **Must show:** uterus in coronal cut-away: thick muscular myometrium, endometrium lining, cavity, the openings where the tubes join, internal os leading into cervix.
  - **Prompt:** *Front cut-away of the human uterus alone: the thick muscular wall, the soft pink lining inside the triangular cavity, small openings at the two upper corners where the tubes join, narrowing at the bottom into the cervix.*
  - **Hotspots:** `fundus`, `myometrium`, `endometrium`, `cavity`, `tube-opening`, `cervix`.
- **C6 · `organ-cervix.png`**
  - **Must show:** cervix: its canal from internal to external os, the outer surface facing the vagina, a little clear mucus in the canal.
  - **Prompt:** *Cut-away of the cervix, the narrow lower neck of the uterus: a canal running from the uterus down to a small opening, with a little clear mucus inside the canal; the rounded outer end of the cervix sits at the top of the vagina.*
  - **Hotspots:** `internal-os`, `canal`, `external-os`, `mucus`.
- **C7 · `organ-vagina.png`**
  - **Must show:** internal view only: the vaginal canal from the cervix downward, soft folded wall (rugae). Educational and non-explicit.
  - **Must not:** any external anatomy, body, skin.
  - **Prompt:** *Front cut-away of the vaginal canal as an internal organ only: a soft muscular tube with gently folded inner walls, the rounded end of the cervix visible at the top. Clinical, non-explicit, no external anatomy.*
  - **Hotspots:** `cervix-end`, `wall`, `rugae`.
- **C8 · `organ-corpus-luteum.png`**
  - **Must show:** half-cut ovary with a prominent yellow-gold corpus luteum, its folded wall, a few small follicles elsewhere.
  - **Prompt:** *An ovary cut in half showing a prominent yellow-gold corpus luteum, a rounded body with a folded wall formed from the follicle after the egg was released, rich with fine blood vessels. A few small follicles elsewhere in the ovary.*
  - **Hotspots:** `corpus-luteum`, `follicle-small`.
- **C9 · `organ-endometrium.png`**: base for Group E (see there).

---

## Group D — Follicle journey strip (7)

All 1024×1024 · T, **same camera, scale and lighting for all seven** so they line up in a row.
- **Used in:**
  - "See it in your cycle" row (M1, right screen).
  - Follicle and Ovary detail sheets.
  - Follicular and Ovulation phase screens.
  - FSH and LH hormone screens.
- Make **D1** first, then edit it for each next stage.

| ID | File | Stage | Must show / change |
|---|---|---|---|
| D1 | `follicle-1-early.png` | Early follicle (days ~1–5) | tiny egg wrapped in a single thin layer of flat cells, small |
| D2 | `follicle-2-growing.png` | Growing (days ~6–8) | egg with several layers of cells, slightly larger |
| D3 | `follicle-3-antral.png` | Fluid space forming (days ~9–12) | a crescent of fluid appears beside the egg |
| D4 | `follicle-4-mature.png` | Mature, dominant (just before ovulation) | large fluid-filled sac, egg on its mound of cells, warm golden glow |
| D5 | `follicle-5-release.png` | Ovulation | the wall has opened at one point; egg with its cloud of cells drifting out |
| D6 | `follicle-6-corpus-luteum.png` | Corpus luteum (after ovulation) | collapsed, folded, yellow-gold body |
| D7 | `follicle-7-corpus-albicans.png` | End of cycle, no pregnancy | small pale whitish scar-like body |

- **D1 prompt:** *Soft 3D microscopic illustration of a single early ovarian follicle: a tiny round egg cell wrapped in one thin layer of flat cells, floating isolated, centred, small in the frame with plenty of space around it.*
- **D2–D7:** edit the previous image with the change in the table: *"Same camera, scale, lighting and centring. Only change: …"*. The size grows from D1 to D4, D5 is the same size as D4, and D6–D7 shrink.

---

## Group E — Uterine lining through the cycle (5)

All 1536×1024 · T, the **same tissue block** at the same angle.
- **Used in:**
  - Endometrium hotspot sheet.
  - Phase detail screens.
  - Uterus lesson.
  - "Uterine lining" card in My Cycle Insights (M1, middle).
- Base = E2. Edit for the others.
- **Must show:** a rectangular block of the uterine wall seen from the side. The bottom ~40% is muscle (myometrium); above it the lining (endometrium) with glands and spiral blood vessels; the top surface faces the cavity.

| ID | File | Phase | Change |
|---|---|---|---|
| E1 | `lining-1-menstrual.png` | Menstrual | lining thin, top layer breaking away in soft deep-rose fragments, a little blood at the surface (not gory) |
| E2 | `lining-2-early-follicular.png` | Early follicular | thin, fresh, rebuilding, straight simple glands |
| E3 | `lining-3-late-follicular.png` | Late follicular | clearly thicker, glands longer, more vessels |
| E4 | `lining-4-luteal.png` | Luteal | thickest, plush and velvety, coiled glands, coiled spiral arteries |
| E5 | `lining-5-premenstrual.png` | Late luteal | still thick but vessels narrowing, slightly paler, the surface starting to loosen |

- **E2 prompt:** *A rectangular 3D block of the uterine wall seen from the side like a textbook tissue diagram: the bottom part is pink muscle fibres, above it a thin fresh layer of soft lining with a few straight small glands and fine blood vessels, the top surface smooth. Clean cut edges, soft lighting.*
- **Hotspots:** `myometrium`, `basal-layer`, `functional-layer`, `glands`, `spiral-arteries`.

---

## Group F — Cervical mucus (5)

All 1024×1024 · **S** (soft pink background; a clear glass slide macro, no hands).
- **Used in:**
  - Log → Discharge options (as thumbnails).
  - Cervix lesson.
  - FAQ "What is cervical mucus?".
- **Same slide, angle and light for all five.**

| ID | File | Type | Prompt (after style block) |
|---|---|---|---|
| F1 | `mucus-dry.png` | Dry / none | *Macro of a clean clear glass slide with only a faint damp sheen, almost nothing on it.* |
| F2 | `mucus-sticky.png` | Sticky | *Same slide with a small amount of thick, white, crumbly, paste-like fluid.* |
| F3 | `mucus-creamy.png` | Creamy | *Same slide with a smooth white lotion-like creamy fluid.* |
| F4 | `mucus-watery.png` | Watery | *Same slide with thin clear watery fluid spreading out.* |
| F5 | `mucus-eggwhite.png` | Egg-white | *Same slide with clear, glossy, stretchy fluid lifted into a thin strand like raw egg white.* |

---

## Group G — Ovulation and what happens after (4)

All 1536×1024 · T.

- **G1 · `event-egg-capture.png`**
  - **Used in:** Ovulation phase screen, LH screen.
  - **Must show:** ovary with an opened follicle; egg with cumulus cloud being swept into the fimbriae of the tube.
  - **Prompt:** *Close view of the moment after ovulation: on the ovary's surface a follicle has just opened, and a tiny egg surrounded by a soft cloud of cells is drawn into the delicate fringe-like fimbriae at the open end of the fallopian tube.*
  - **Hotspots:** `follicle`, `egg`, `fimbriae`.
- **G2 · `event-egg-in-tube.png`**
  - **Used in:** Ovulation and Luteal screens, "What happens to the egg" lesson.
  - **Must show:** cut-away tube with the egg inside the wider ampulla, cilia visible.
  - **Prompt:** *Cut-away of a fallopian tube with a single tiny egg travelling inside its wider section, the inner folds lined with fine hair-like cilia gently moving it toward the uterus.*
  - **Hotspots:** `egg`, `cilia`, `ampulla`.
- **G3 · `event-egg-dissolving.png`**
  - **Used in:** Luteal screen, FAQ "Is the egg visible in menstrual blood?".
  - **Must show:** the same tube view; the egg faded, partly dissolved.
  - Edit G2: *Only change: the egg is faint and breaking down, partly dissolved.*
- **G4 · `event-implantation.png`**
  - **Used in:** Luteal screen, "What happens if pregnancy occurs" section only (small).
  - **Must show:** an early embryo (blastocyst) settling into a thick uterine lining.
  - **Prompt:** *An early embryo, a tiny hollow ball of cells, settling into the thick soft lining of the uterus. Educational textbook style.*

---

## Group H — Hormones: where they come from (3)

- **H1 · `brain-hp.png`** · 1024×1024 · T
  - **Used in:** Hormones dashboard ("brain talks to ovaries"), LH and FSH screens, "How the brain communicates with the ovaries" lesson.
  - **Must show:** side (sagittal) view of the head, translucent and pale, with the brain softly visible; the hypothalamus and the pituitary gland just below it are the only bright, highlighted structures.
  - **Must not:** skull gore, face details.
  - **Prompt:** *Side view of a human head rendered as a soft translucent glass-like silhouette with the brain faintly visible inside; only the small hypothalamus at the base of the brain and the pea-sized pituitary gland hanging just below it glow softly in warm pink. Calm and minimal.*
  - **Hotspots:** `hypothalamus`, `pituitary`.
- **H2 · `pituitary.png`** · 1024×1024 · T
  - **Used in:** LH and FSH detail screens.
  - **Must show:** pituitary gland close-up on its stalk under the hypothalamus; front lobe (anterior) slightly emphasized.
  - **Prompt:** *Close-up 3D illustration of the pituitary gland, a small pea-sized gland hanging on a thin stalk below the base of the brain, its front lobe gently glowing.*
  - **Hotspots:** `anterior-lobe`, `stalk`.
- **H3 · `hormone-sources.png`** · 1024×1536 · T
  - **Used in:** Hormones dashboard top ("where each hormone is made").
  - **Must show:** a full-height translucent female body silhouette, very soft and elegant, with only three glowing points: the pituitary (head), the ovaries (pelvis), and the uterus (pelvis, faint). Lines between them are drawn by me in code.
  - **Prompt:** *An elegant full-length translucent glass-like silhouette of a woman standing front-on, featureless and modest, softly glowing at three places only: a small point at the base of the brain, the two ovaries and the uterus in the pelvis. Minimal and calm.*
  - **Hotspots:** `pituitary`, `ovary-right`, `ovary-left`, `uterus`.

(Estrogen and progesterone screens reuse C2 follicle and C8 corpus luteum, where they are made.)

---

## Group I — Symptom explainers (8)

All 1024×1024 · T.
- **Used in:**
  - Learn → "Understand your symptoms" lessons.
  - Symptom detail screens in Insights.
  - FAQ answers.
- Symptom **icons** in Log Today stay code-drawn line icons, as in M2.

| ID | File | Must show | Prompt (after style block) |
|---|---|---|---|
| I1 | `sx-cramps.png` | uterus with the muscle wall subtly tightening (gentle warm-red pulse in the myometrium) | *Front view of the uterus alone, its muscular wall gently tightening, shown by a soft warm glow in the muscle, calm, not painful-looking.* |
| I2 | `sx-bloating.png` | lower abdomen silhouette with intestines softly visible, slightly distended | *Soft translucent side-front silhouette of a woman's torso with the intestines softly visible inside and the belly gently rounded, calm and modest.* |
| I3 | `sx-breast.png` | breast tissue cross-section: milk ducts, glandular lobules, fat, connective tissue. Medical, non-sexual | *Medical cross-section diagram of breast tissue showing branching milk ducts, small glandular lobules, fatty tissue and supportive connective tissue, textbook style, non-sexual, no nipple detail beyond the anatomical outline.* |
| I4 | `sx-headache.png` | side head silhouette with faint blood vessels across the brain coverings, a soft glow at the temple | *Translucent side view of a head with fine blood vessels over the brain softly visible and a gentle warm glow at the temple.* |
| I5 | `sx-fatigue.png` | red blood cells flowing in a vessel, a few paler cells (iron/hemoglobin) | *Inside a small blood vessel, round red blood cells flowing, some rich red and some paler, educational microscopic style.* |
| I6 | `sx-digestion.png` | front torso view of stomach, small intestine and colon | *Front view of the human digestive tract: stomach, coiled small intestine and the surrounding large intestine, soft and clean.* |
| I7 | `sx-sleep.png` | brain side view with a gentle cool glow deep in the centre (sleep regulation), no face | *Side view of the brain with a soft cool lavender glow deep in its centre, calm, suggesting rest.* |
| I8 | `sx-mood.png` | brain side view with the limbic structures (amygdala, hippocampus) softly glowing | *Side view of the human brain, translucent, with the deep emotional centres (amygdala and hippocampus) glowing softly in warm pink.* |

- **Hotspots:** I1 `myometrium`; I3 `ducts`, `lobules`; I8 `amygdala`, `hippocampus`. Others have none.

---

## Group J — Skin and hormones (3)

All 1024×1024 · T. Used in Health & Wellness → Skin & Hormones and the acne lesson.

- **J1 · `skin-healthy.png`**
  - **Must show:** a cube cross-section of skin: epidermis, dermis, a hair follicle with its sebaceous (oil) gland, a sweat gland, fat layer below.
  - **Prompt:** *3D cross-section cube of human skin: the thin outer epidermis, the thicker dermis with a hair follicle and its small oil gland, a coiled sweat gland, and fatty tissue beneath. Clean textbook style.*
  - **Hotspots:** `epidermis`, `dermis`, `oil-gland`, `hair-follicle`, `sweat-gland`.
- **J2 · `skin-oily.png`**: edit J1. *Only change: the oil gland is larger and the pore is filled with glossy oil reaching the surface.*
- **J3 · `skin-acne.png`**: edit J1. *Only change: the pore is blocked with oil and skin cells, slightly inflamed and pink-red around it, a small raised bump at the surface.*

---

## Group K — Health & Wellness headers (5)

All 1536×1024. Background noted per row. Each heads its own category screen. Reproductive Health reuses B1, Skin reuses J1 and Mental Wellbeing reuses I8.

| ID | File | Category | Bg | Must show | Prompt (after style block) |
|---|---|---|---|---|---|
| K1 | `hw-energy.png` | Energy & Recovery | T | red blood cells and iron (hemoglobin) motif | *Close view of healthy red blood cells flowing, vivid and bright, a calm sense of energy.* |
| K2 | `hw-digestive.png` | Digestive Health | T | reuse framing of I6 but wider | *Wide front view of the digestive tract, stomach to colon, soft pink, clean.* |
| K3 | `hw-muscle.png` | Fitness | T | skeletal muscle with fibre bundles | *3D cut-away of a skeletal muscle showing bundles of fibres, healthy and strong, soft pink.* |
| K4 | `hw-food-iron.png` | Nutrition (iron) | S | real food: lentils, spinach, tofu, pumpkin seeds, a small piece of lean red meat, orange slices (vitamin C) | *Overhead premium food photo on a soft pale pink surface: small bowls of lentils, fresh spinach, tofu, pumpkin seeds, a small portion of lean red meat and orange slices, natural light, minimal, no props.* |
| K5 | `hw-food-protein.png` | Nutrition (balanced) | S | eggs, Greek yogurt, chickpeas, salmon, oats, berries, water glass | *Overhead premium food photo on a soft pale pink surface: boiled eggs, Greek yogurt with berries, chickpeas, a salmon fillet, oats and a glass of water, natural light, minimal.* |

---

## Group L — Conditions (for education and FAQs) (4)

All 1536×1024 · T, **same framing as B1** (edit B1) so they compare side by side.
- **Used in:** Reproductive Health → Conditions; FAQs on PCOS, endometriosis, fibroids, cysts. Always shown with "Only a clinician can diagnose this."

| ID | File | Change from B1 |
|---|---|---|
| L1 | `cond-pcos.png` | both ovaries slightly larger with many small follicles arranged around the edge like a string of pearls |
| L2 | `cond-endometriosis.png` | small dark-red patches of lining-like tissue on the outside of the uterus, the ovaries and the pelvic lining |
| L3 | `cond-fibroids.png` | two or three smooth rounded growths in the uterine muscle wall |
| L4 | `cond-ovarian-cyst.png` | one ovary with a single large smooth fluid-filled cyst |

- **Hotspots:** L1 `follicles-ring`; L2 `implant-1..3`; L3 `fibroid-1..3`; L4 `cyst`.

---

## Count

| Group | Images |
|---|---|
| A | 1 |
| B | 10 (B1 + 4 variants, B2 + 4 variants) |
| C | 8 (C9 = E) |
| D | 7 |
| E | 5 |
| F | 5 |
| G | 4 |
| H | 3 |
| I | 8 |
| J | 3 |
| K | 5 |
| L | 4 |
| **Total** | **63 files** |

**Suggested order** (unblocks screens in build order):
1. A1, B1 + variants, B2 + variants (Home, phase 1).
2. D, E, G, H (Cycle Insight and Hormones, phase 2).
3. C, F, I, L (Body, phase 3).
4. J, K (Health & Wellness, phase 5).

---

## What stays in code (not images)

- Every label, number, hotspot dot, leader line and caption.
- Cycle ring, phase timeline, hormone charts and their event markers.
- Symptom, flow, mood and sleep icons (the M2 line style).
- Tab bar and UI icons, the wordmark and the "m" app icon.
- Transitions between phase variants: cross-fades of the matching images; hotspots move with the data.
- Empty, loading and error state illustrations: light line art in the same icon style.
- Until an image arrives, each slot shows a soft glass placeholder, so the app works at every stage. Replacing an image never needs a UI change: it's one entry in `src/art/registry.ts` (file, size, hotspots, alt text).
