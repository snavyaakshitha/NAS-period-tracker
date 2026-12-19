import { PhaseId } from '../engine/cycle';

export interface PhaseContent {
  id: PhaseId;
  name: string;
  emoji: string;
  tagline: string;
  what: string;
  hormones: string;
  uterus: string;
  egg: string;
  mucus: string;
  common: string[];
  log: string[];
  normal: string;
  flag: string;
  short: string; // plain-language-mode one-liner
}

export const PHASES: Record<PhaseId, PhaseContent> = {
  menstrual: {
    id: 'menstrual', name: 'Menstrual phase', emoji: '🍓', tagline: 'The reset. Your lining lets go.',
    what: 'Day 1 is the first day of real bleeding. Your body sheds the uterine lining it built last cycle. It usually lasts 3 to 7 days.',
    hormones: 'Estrogen and progesterone are both at their lowest. That drop is what tells the lining to shed. Toward the end, FSH starts to rise to wake up the next group of follicles.',
    uterus: 'The lining (endometrium) is thin, around 1 to 4 mm, and is leaving as flow. The uterus gently squeezes to help. Those squeezes are cramps.',
    egg: 'In the ovary, a small group of tiny follicles is waking up. Each holds an egg. Soon one will start to lead.',
    mucus: 'Bleeding hides most mucus. Afterwards it is usually dry or sticky.',
    common: ['Cramps', 'Tiredness', 'Lower back ache', 'Headache', 'Bloating', 'Low mood or feeling tender', 'Feeling relief as PMS lifts'],
    log: ['Flow (light, medium, heavy)', 'Pain level', 'Energy', 'Clots or colour changes you notice', 'Anything that helped'],
    normal: 'Flow that changes day to day, mild to moderate cramps, and periods that are a bit shorter or longer than last time.',
    flag: 'Soaking a pad or tampon every hour for 2 or more hours, clots bigger than a coin, pain that stops you doing normal things, fainting, fever, or bleeding that lasts more than 7 days.',
    short: 'Your period. The lining leaves. Cramps and tiredness are common.',
  },
  follicular: {
    id: 'follicular', name: 'Follicular phase', emoji: '🌱', tagline: 'The grow-back. Energy often returns.',
    what: 'It starts on day 1 of your period and runs until ovulation. After bleeding stops, your body rebuilds and gets an egg ready.',
    hormones: 'FSH nudges follicles to grow. As one follicle takes the lead, it makes more and more estrogen. Estrogen climbs steadily toward its peak just before ovulation.',
    uterus: 'Estrogen tells the lining to rebuild. It grows from about 2 mm to around 8 to 10 mm, like a garden bed filling with fresh moss.',
    egg: 'One dominant follicle grows from roughly 8 mm to 18 to 24 mm. Inside it, an egg matures.',
    mucus: 'Mucus moves from dry, to sticky, to creamy, and then gets wetter as estrogen rises.',
    common: ['More energy', 'Brighter mood', 'Clearer skin', 'Feeling more social', 'Better focus', 'Some people notice little change at all'],
    log: ['Mood', 'Energy', 'Sleep', 'Discharge changes', 'Workouts or how your body feels'],
    normal: 'Feeling steady, a bit lighter, or just neutral. Every body is different.',
    flag: 'Bleeding between periods that keeps happening, sharp one-sided pain, or a very long follicular phase with no ovulation signs (talk with a clinician if cycles are always longer than 38 days).',
    short: 'Rebuilding. Estrogen rises and energy often rises too.',
  },
  ovulation: {
    id: 'ovulation', name: 'Ovulation window', emoji: '✨', tagline: 'The pearl is released.',
    what: 'Around the middle of the cycle, a ripe egg is released from the ovary. The egg lives for about 12 to 24 hours. Sperm can live up to 5 days, so the fertile window is wider than one day. This is an estimate, not a guarantee.',
    hormones: 'Estrogen peaks. This triggers a quick surge in LH about 24 to 36 hours before the egg is released. FSH has a small bump too. After ovulation, progesterone begins to rise.',
    uterus: 'The lining is about 8 to 10 mm and still growing. The cervix softens, opens slightly and sits higher.',
    egg: 'The follicle (about 18 to 24 mm) opens and releases the egg. The fallopian tube sweeps the egg inside. The empty follicle becomes the corpus luteum, a little golden lantern that makes progesterone.',
    mucus: 'Mucus turns clear, slippery and stretchy, like raw egg white. It helps sperm travel.',
    common: ['Stretchy clear mucus', 'A brief twinge on one side (mittelschmerz)', 'Higher libido', 'Light spotting for some', 'Breast tenderness', 'A slight rise in temperature after ovulation'],
    log: ['Discharge type', 'One-sided twinge', 'Libido', 'Basal temperature if you track it', 'Ovulation test result if you use one'],
    normal: 'No symptoms at all is normal. Many people never feel ovulation.',
    flag: 'Sudden severe one-sided pain, fainting, or pain with a positive pregnancy test (see a clinician urgently).',
    short: 'An egg is released. Mucus may be clear and stretchy.',
  },
  luteal: {
    id: 'luteal', name: 'Luteal phase', emoji: '🍵', tagline: 'The cozy wind-down. Progesterone leads.',
    what: 'The luteal phase begins right after ovulation and lasts until your next period starts. It is usually 10 to 16 days. Your body prepares for a possible pregnancy. If there is none, it resets.',
    hormones: 'The corpus luteum makes progesterone. It rises, peaks about a week after ovulation, then falls if there is no pregnancy. Estrogen has a smaller second rise. When both fall, your next period is triggered.',
    uterus: 'Progesterone turns the lining thick, soft and nourishing, around 10 to 15 mm. If there is no embryo, the lining starts to break down in the last days.',
    egg: 'If the egg is not fertilized, it dissolves within about a day. The corpus luteum glows for about 10 days, then fades.',
    mucus: 'Mucus becomes thick, sticky or dry again.',
    common: ['Bloating', 'Breast tenderness', 'Mood swings or feeling irritable', 'Carb or sweet cravings', 'Tiredness', 'Trouble sleeping', 'Headaches', 'Acne', 'Feeling more sensitive'],
    log: ['Mood', 'Cravings', 'Sleep', 'Breast tenderness', 'Bloating', 'Energy', 'Skin changes'],
    normal: 'These are common, not a flaw and not "being dramatic". Progesterone and estrogen change quickly and brains notice. Symptoms usually ease within a day or two of your period starting.',
    flag: 'Mood changes that feel severe, hopeless, or unsafe (reach out to a clinician or crisis line right away), or symptoms that stop you living your life every cycle (this can be PMDD and is treatable).',
    short: 'Progesterone is high. Bloating, sore breasts and mood dips are common.',
  },
};

export const PHASE_ORDER: PhaseId[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export const RED_FLAGS = [
  'Soaking a pad or tampon every hour for 2 or more hours',
  'Severe pain that is not helped by usual pain relief',
  'Fainting, dizziness, or a racing heart with bleeding',
  'Fever with pelvic pain or unusual discharge',
  'Bleeding or pain if pregnancy is possible',
  'No period for more than 90 days (and not pregnant, or not sure)',
  'Thoughts of harming yourself. Please contact local emergency services or a crisis line now.',
];
