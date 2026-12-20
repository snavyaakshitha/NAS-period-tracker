// Every illustration in the app, by ID (see docs/image-assets.md).
// Images hold no text: names, numbers and hotspots are drawn in code on top, so they stay
// tappable, readable by VoiceOver and translatable. To replace an image, drop the new optimized
// files in public/art/ (scripts/optimize-art.py) and update its entry here; no screen changes.

export type PhaseKey = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

/**
 * A tappable point, as fractions of the image's width and height (0..1), so it stays aligned at any size.
 * rx/ry (fractions of width/height) outline the structure when it's selected; part links to a body part.
 */
export interface Hotspot { id: string; x: number; y: number; label: string; rx?: number; ry?: number; part?: string }

export interface ArtEntry {
  file: string; // file stem in public/art (optimized as <stem>-m.webp and <stem>-l.webp)
  aspect: number; // width / height
  alt: string; // spoken description
  ready: boolean; // true once the image is in public/art (it may still await medical review: see docs/image-assets.md)
  hotspots?: Hotspot[];
  variants?: Partial<Record<PhaseKey, string>>; // phase -> file stem with the same framing
}

const SQ = 1, WIDE = 1.5, TALL = 2 / 3;

// Measured on the delivered images (batch 01, Dec 2026). The person's right side is on the viewer's left.
const SYSTEM_SPOTS: Hotspot[] = [
  { id: 'uterus', x: 0.5, y: 0.085, label: 'Uterus', rx: 0.17, ry: 0.11, part: 'uterus' },
  { id: 'endometrium', x: 0.5, y: 0.26, label: 'Uterine lining', rx: 0.1, ry: 0.15, part: 'uterus' },
  { id: 'tube', x: 0.24, y: 0.13, label: 'Fallopian tube', rx: 0.2, ry: 0.11, part: 'tube' },
  { id: 'follicle', x: 0.2, y: 0.36, label: 'Follicles', rx: 0.06, ry: 0.07, part: 'follicle' },
  { id: 'ovary', x: 0.84, y: 0.36, label: 'Ovary', rx: 0.1, ry: 0.09, part: 'ovary' },
  { id: 'cervix', x: 0.51, y: 0.57, label: 'Cervix', rx: 0.08, ry: 0.08, part: 'cervix' },
  { id: 'vagina', x: 0.51, y: 0.82, label: 'Vaginal canal', rx: 0.07, ry: 0.15, part: 'vagina' },
];
const SYSTEM_ALT_SPOTS: Hotspot[] = [
  { id: 'uterus', x: 0.5, y: 0.085, label: 'Uterus', rx: 0.16, ry: 0.1, part: 'uterus' },
  { id: 'endometrium', x: 0.5, y: 0.28, label: 'Uterine lining', rx: 0.1, ry: 0.15, part: 'uterus' },
  { id: 'tube', x: 0.22, y: 0.12, label: 'Fallopian tube', rx: 0.2, ry: 0.1, part: 'tube' },
  { id: 'follicle', x: 0.19, y: 0.37, label: 'Follicles', rx: 0.09, ry: 0.08, part: 'follicle' },
  { id: 'ovary', x: 0.84, y: 0.35, label: 'Ovary', rx: 0.1, ry: 0.09, part: 'ovary' },
  { id: 'cervix', x: 0.51, y: 0.57, label: 'Cervix', rx: 0.08, ry: 0.07, part: 'cervix' },
  { id: 'vagina', x: 0.51, y: 0.8, label: 'Vaginal canal', rx: 0.07, ry: 0.15, part: 'vagina' },
];

export const ART = {
  'brand-latte': { file: 'brand-latte', aspect: 904 / 1084, alt: 'A layered iced strawberry matcha latte with fresh strawberries', ready: true },

  'system-front': {
    file: 'system-front', aspect: 1122 / 848, ready: true, hotspots: SYSTEM_SPOTS,
    alt: 'Illustration: front cut-away view of the uterus, fallopian tubes, ovaries, cervix and vagina',
    // Phase versions (system-front-menstrual, -follicular, -ovulation, -luteal) are planned; add them to
    // `variants` here once their files are in public/art, so a missing file is never requested.
  },
  'system-front-alt': {
    file: 'system-front-alt', aspect: 1122 / 901, ready: true, hotspots: SYSTEM_ALT_SPOTS,
    alt: 'Illustration: another front cut-away view of the uterus, tubes, ovaries, cervix and vagina',
  },
  'ovary-tube-hero': {
    file: 'ovary-tube-hero', aspect: SQ, ready: false, alt: 'An ovary with the end of the fallopian tube over it',
    hotspots: [{ id: 'ovary', x: 0.45, y: 0.6, label: 'Ovary' }, { id: 'fimbriae', x: 0.6, y: 0.35, label: 'Fimbriae' }, { id: 'follicle', x: 0.5, y: 0.58, label: 'Follicle' }],
    variants: { menstrual: 'ovary-tube-hero-menstrual', follicular: 'ovary-tube-hero-follicular', ovulation: 'ovary-tube-hero-ovulation', luteal: 'ovary-tube-hero-luteal' },
  },

  'organ-ovary': { file: 'organ-ovary', aspect: SQ, ready: false, alt: 'An ovary cut in half showing follicles at different stages', hotspots: [
    { id: 'cortex', x: 0.25, y: 0.5, label: 'Cortex' }, { id: 'medulla', x: 0.5, y: 0.5, label: 'Medulla' }, { id: 'follicle-small', x: 0.35, y: 0.3, label: 'Small follicles' },
    { id: 'follicle-large', x: 0.7, y: 0.4, label: 'Large follicle' }, { id: 'corpus-albicans', x: 0.6, y: 0.72, label: 'Corpus albicans' }] },
  'organ-follicle': { file: 'organ-follicle', aspect: SQ, ready: false, alt: 'A mature follicle with the egg on a mound of cells', hotspots: [
    { id: 'antrum', x: 0.5, y: 0.45, label: 'Fluid (antrum)' }, { id: 'oocyte', x: 0.35, y: 0.6, label: 'Egg' }, { id: 'cumulus', x: 0.3, y: 0.68, label: 'Cumulus cells' },
    { id: 'granulosa', x: 0.72, y: 0.4, label: 'Granulosa cells' }, { id: 'theca', x: 0.85, y: 0.5, label: 'Theca layers' }] },
  'organ-egg': { file: 'organ-egg', aspect: SQ, ready: false, alt: 'A human egg cell with its clear shell and halo of cells', hotspots: [
    { id: 'nucleus', x: 0.5, y: 0.48, label: 'Nucleus' }, { id: 'zona', x: 0.66, y: 0.5, label: 'Zona pellucida' }, { id: 'corona', x: 0.82, y: 0.45, label: 'Corona radiata' }] },
  'organ-tube': { file: 'organ-tube', aspect: SQ, ready: false, alt: 'A fallopian tube from the uterus end to the fimbriae', hotspots: [
    { id: 'isthmus', x: 0.2, y: 0.5, label: 'Isthmus' }, { id: 'ampulla', x: 0.5, y: 0.5, label: 'Ampulla' }, { id: 'infundibulum', x: 0.75, y: 0.5, label: 'Infundibulum' },
    { id: 'fimbriae', x: 0.88, y: 0.5, label: 'Fimbriae' }, { id: 'cilia', x: 0.5, y: 0.62, label: 'Cilia' }] },
  'organ-uterus': { file: 'organ-uterus', aspect: SQ, ready: false, alt: 'A cut-away uterus showing its muscle wall and lining', hotspots: [
    { id: 'fundus', x: 0.5, y: 0.18, label: 'Fundus' }, { id: 'myometrium', x: 0.28, y: 0.4, label: 'Muscle wall' }, { id: 'endometrium', x: 0.42, y: 0.4, label: 'Lining' },
    { id: 'cavity', x: 0.5, y: 0.42, label: 'Cavity' }, { id: 'tube-opening', x: 0.3, y: 0.24, label: 'Tube opening' }, { id: 'cervix', x: 0.5, y: 0.82, label: 'Cervix' }] },
  'organ-cervix': { file: 'organ-cervix', aspect: SQ, ready: false, alt: 'A cut-away cervix with its canal and mucus', hotspots: [
    { id: 'internal-os', x: 0.5, y: 0.2, label: 'Inner opening' }, { id: 'canal', x: 0.5, y: 0.45, label: 'Cervical canal' },
    { id: 'external-os', x: 0.5, y: 0.75, label: 'Outer opening' }, { id: 'mucus', x: 0.55, y: 0.5, label: 'Mucus' }] },
  'organ-vagina': { file: 'organ-vagina', aspect: SQ, ready: false, alt: 'The vaginal canal as an internal organ', hotspots: [
    { id: 'cervix-end', x: 0.5, y: 0.15, label: 'Cervix' }, { id: 'wall', x: 0.32, y: 0.5, label: 'Vaginal wall' }, { id: 'rugae', x: 0.6, y: 0.55, label: 'Folds (rugae)' }] },
  'organ-corpus-luteum': { file: 'organ-corpus-luteum', aspect: SQ, ready: false, alt: 'An ovary with a yellow corpus luteum', hotspots: [
    { id: 'corpus-luteum', x: 0.55, y: 0.45, label: 'Corpus luteum' }, { id: 'follicle-small', x: 0.3, y: 0.62, label: 'Small follicles' }] },

  'follicle-1-early': { file: 'follicle-1-early', aspect: SQ, ready: false, alt: 'An early follicle' },
  'follicle-2-growing': { file: 'follicle-2-growing', aspect: SQ, ready: false, alt: 'A growing follicle' },
  'follicle-3-antral': { file: 'follicle-3-antral', aspect: SQ, ready: false, alt: 'A follicle forming its fluid space' },
  'follicle-4-mature': { file: 'follicle-4-mature', aspect: SQ, ready: false, alt: 'A mature follicle' },
  'follicle-5-release': { file: 'follicle-5-release', aspect: SQ, ready: false, alt: 'A follicle releasing its egg' },
  'follicle-6-corpus-luteum': { file: 'follicle-6-corpus-luteum', aspect: SQ, ready: false, alt: 'The corpus luteum after ovulation' },
  'follicle-7-corpus-albicans': { file: 'follicle-7-corpus-albicans', aspect: SQ, ready: false, alt: 'The corpus albicans, what remains at the end of the cycle' },

  'lining-1-menstrual': { file: 'lining-1-menstrual', aspect: WIDE, ready: false, alt: 'Thin uterine lining shedding during the period' },
  'lining-2-early-follicular': { file: 'lining-2-early-follicular', aspect: WIDE, ready: false, alt: 'Thin uterine lining starting to rebuild' },
  'lining-3-late-follicular': { file: 'lining-3-late-follicular', aspect: WIDE, ready: false, alt: 'Thicker uterine lining before ovulation' },
  'lining-4-luteal': { file: 'lining-4-luteal', aspect: WIDE, ready: false, alt: 'Thick, plush uterine lining after ovulation' },
  'lining-5-premenstrual': { file: 'lining-5-premenstrual', aspect: WIDE, ready: false, alt: 'Uterine lining starting to loosen before the period' },

  'mucus-dry': { file: 'mucus-dry', aspect: SQ, ready: false, alt: 'Little or no cervical mucus' },
  'mucus-sticky': { file: 'mucus-sticky', aspect: SQ, ready: false, alt: 'Sticky cervical mucus' },
  'mucus-creamy': { file: 'mucus-creamy', aspect: SQ, ready: false, alt: 'Creamy cervical mucus' },
  'mucus-watery': { file: 'mucus-watery', aspect: SQ, ready: false, alt: 'Watery cervical mucus' },
  'mucus-eggwhite': { file: 'mucus-eggwhite', aspect: SQ, ready: false, alt: 'Clear, stretchy egg-white cervical mucus' },

  'event-egg-capture': { file: 'event-egg-capture', aspect: WIDE, ready: false, alt: 'An egg being swept into the fallopian tube after ovulation' },
  'event-egg-in-tube': { file: 'event-egg-in-tube', aspect: WIDE, ready: false, alt: 'An egg travelling along the fallopian tube' },
  'event-egg-dissolving': { file: 'event-egg-dissolving', aspect: WIDE, ready: false, alt: 'An unfertilized egg breaking down in the tube' },
  'event-implantation': { file: 'event-implantation', aspect: WIDE, ready: false, alt: 'An early embryo settling into the uterine lining' },

  'brain-hp': { file: 'brain-hp', aspect: SQ, ready: false, alt: 'Side view of the head with the hypothalamus and pituitary highlighted', hotspots: [
    { id: 'hypothalamus', x: 0.5, y: 0.45, label: 'Hypothalamus' }, { id: 'pituitary', x: 0.5, y: 0.55, label: 'Pituitary gland' }] },
  'pituitary': { file: 'pituitary', aspect: SQ, ready: false, alt: 'The pituitary gland on its stalk', hotspots: [
    { id: 'anterior-lobe', x: 0.42, y: 0.6, label: 'Front lobe' }, { id: 'stalk', x: 0.5, y: 0.3, label: 'Stalk' }] },
  'hormone-sources': { file: 'hormone-sources', aspect: TALL, ready: false, alt: 'A body silhouette showing the pituitary gland, ovaries and uterus', hotspots: [
    { id: 'pituitary', x: 0.5, y: 0.08, label: 'Pituitary gland' }, { id: 'ovary-right', x: 0.43, y: 0.5, label: 'Ovary' },
    { id: 'ovary-left', x: 0.57, y: 0.5, label: 'Ovary' }, { id: 'uterus', x: 0.5, y: 0.52, label: 'Uterus' }] },

  'sx-cramps': { file: 'sx-cramps', aspect: SQ, ready: false, alt: 'The uterus muscle tightening' },
  'sx-bloating': { file: 'sx-bloating', aspect: SQ, ready: false, alt: 'A torso silhouette with the intestines visible' },
  'sx-breast': { file: 'sx-breast', aspect: SQ, ready: false, alt: 'Cross-section of breast tissue with ducts and lobules' },
  'sx-headache': { file: 'sx-headache', aspect: SQ, ready: false, alt: 'Side view of the head with blood vessels' },
  'sx-fatigue': { file: 'sx-fatigue', aspect: SQ, ready: false, alt: 'Red blood cells in a vessel' },
  'sx-digestion': { file: 'sx-digestion', aspect: SQ, ready: false, alt: 'The digestive tract' },
  'sx-sleep': { file: 'sx-sleep', aspect: SQ, ready: false, alt: 'Side view of the brain at rest' },
  'sx-mood': { file: 'sx-mood', aspect: SQ, ready: false, alt: 'The brain with its emotional centres highlighted' },

  'skin-healthy': { file: 'skin-healthy', aspect: SQ, ready: false, alt: 'Cross-section of healthy skin', hotspots: [
    { id: 'epidermis', x: 0.5, y: 0.15, label: 'Epidermis' }, { id: 'dermis', x: 0.3, y: 0.45, label: 'Dermis' }, { id: 'oil-gland', x: 0.55, y: 0.4, label: 'Oil gland' },
    { id: 'hair-follicle', x: 0.5, y: 0.55, label: 'Hair follicle' }, { id: 'sweat-gland', x: 0.75, y: 0.6, label: 'Sweat gland' }] },
  'skin-oily': { file: 'skin-oily', aspect: SQ, ready: false, alt: 'Cross-section of skin with a large oil gland' },
  'skin-acne': { file: 'skin-acne', aspect: SQ, ready: false, alt: 'Cross-section of skin with a blocked, inflamed pore' },

  'hw-energy': { file: 'hw-energy', aspect: WIDE, ready: false, alt: 'Healthy red blood cells' },
  'hw-digestive': { file: 'hw-digestive', aspect: WIDE, ready: false, alt: 'The digestive tract' },
  'hw-muscle': { file: 'hw-muscle', aspect: 1511 / 1024, ready: true, alt: 'Illustration: a thigh with the skin cut away to show the muscle and a cross-section of its fibre bundles' },
  'skin-pore': { file: 'skin-pore', aspect: 806 / 839, ready: true, alt: 'Illustration: a block of skin cut away to show a hair follicle (pore) and its oil gland' },
  'hw-gut': { file: 'hw-gut', aspect: 736 / 864, ready: true, alt: 'Illustration: the stomach and intestines in a female torso, with the uterus below' },
  'hw-blood-vessel': { file: 'hw-blood-vessel', aspect: 1514 / 465, ready: true, alt: 'Illustration: a blood vessel cut open along its length' },
  'brain-mood': { file: 'brain-mood', aspect: 1234 / 1088, ready: true, alt: 'Illustration: the brain seen from the side, cut down the middle, showing its inner structures' },
  'hw-food-iron': { file: 'hw-food-iron', aspect: WIDE, ready: false, alt: 'Iron-rich foods: lentils, spinach, tofu, seeds, lean meat and oranges' },
  'hw-food-protein': { file: 'hw-food-protein', aspect: WIDE, ready: false, alt: 'Balanced foods: eggs, yogurt, chickpeas, salmon, oats and water' },

  'cond-pcos': { file: 'cond-pcos', aspect: WIDE, ready: false, alt: 'Ovaries with many small follicles around the edge, as seen in PCOS' },
  'cond-endometriosis': { file: 'cond-endometriosis', aspect: WIDE, ready: false, alt: 'Patches of lining-like tissue outside the uterus, as in endometriosis' },
  'cond-fibroids': { file: 'cond-fibroids', aspect: WIDE, ready: false, alt: 'Rounded growths in the uterine wall, as in fibroids' },
  'cond-ovarian-cyst': { file: 'cond-ovarian-cyst', aspect: WIDE, ready: false, alt: 'An ovary with a fluid-filled cyst' },
} satisfies Record<string, ArtEntry>;

export type ArtId = keyof typeof ART;

/** The file stem to show for a phase (falls back to the base image). */
export function artFile(id: ArtId, phase?: PhaseKey): string {
  const e: ArtEntry = ART[id];
  return (phase && e.variants?.[phase]) || e.file;
}
