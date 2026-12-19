import { CycleParams, ovulationDay, PhaseId } from '../engine/cycle';
import type { ArtId } from '../art/registry';

// Body explorer, lessons and FAQs. Typical facts for education, not a diagnosis.
// Sources: ACOG, NHS, Cleveland Clinic, US Office on Women's Health (womenshealth.gov), MedlinePlus.

export interface Stage { art: ArtId; label: string; days: [number, number] }
export interface BodyPart {
  id: string; name: string; art: ArtId; what: string; does: string;
  byPhase: Record<PhaseId, string>;
  stages?: (p: CycleParams) => Stage[];
  spot?: string; // hotspot id on the system-front illustration
}

const ov = (p: CycleParams) => ovulationDay(p);
const clampR = (a: number, b: number): [number, number] => [a, Math.max(a, b)];

export const PARTS: BodyPart[] = [
  {
    id: 'ovary', name: 'Ovary', art: 'organ-ovary', spot: 'ovary',
    what: 'Two almond-sized glands, one on each side of the uterus. Each holds thousands of immature eggs, each inside a tiny sac called a follicle.',
    does: 'Each cycle, a group of follicles starts to grow and usually one releases an egg. The ovaries also make estrogen and progesterone.',
    byPhase: {
      menstrual: 'A new group of small follicles is starting to wake up, prompted by FSH.',
      follicular: 'One follicle takes the lead and grows, making more and more estrogen.',
      ovulation: 'The lead follicle opens and releases its egg.',
      luteal: 'The empty follicle has become the corpus luteum, making progesterone.',
    },
    stages: (p) => [
      { art: 'follicle-1-early', label: 'Early follicles', days: clampR(1, 5) },
      { art: 'follicle-2-growing', label: 'Growing', days: clampR(6, ov(p) - 4) },
      { art: 'follicle-4-mature', label: 'Mature follicle', days: clampR(ov(p) - 3, ov(p) - 1) },
      { art: 'follicle-6-corpus-luteum', label: 'Corpus luteum', days: clampR(ov(p) + 1, p.cycleLength - 3) },
    ],
  },
  {
    id: 'follicle', name: 'Follicle', art: 'organ-follicle', spot: 'follicle',
    what: 'A tiny fluid-filled sac in the ovary that holds one immature egg.',
    does: 'During the follicular phase, follicles grow and one becomes dominant, reaching about 18 to 24 mm before it releases the egg.',
    byPhase: {
      menstrual: 'Several follicles of 2 to 9 mm are starting to grow.',
      follicular: 'The dominant follicle grows by roughly 1 to 2 mm a day.',
      ovulation: 'The mature follicle bursts open and releases the egg.',
      luteal: 'What is left of the follicle turns into the corpus luteum.',
    },
    stages: (p) => [
      { art: 'follicle-1-early', label: 'Early follicle', days: clampR(p.periodLength + 1, Math.round((p.periodLength + ov(p)) / 2)) },
      { art: 'follicle-3-antral', label: 'Growing', days: clampR(Math.round((p.periodLength + ov(p)) / 2) + 1, ov(p) - 2) },
      { art: 'follicle-4-mature', label: 'Mature', days: clampR(ov(p) - 1, ov(p) - 1) },
      { art: 'follicle-5-release', label: 'Releases egg', days: clampR(ov(p), ov(p)) },
    ],
  },
  {
    id: 'egg', name: 'Egg', art: 'organ-egg',
    what: 'The egg (ovum) is one of the largest cells in the body, about 0.1 mm across, just visible to the eye.',
    does: 'After release, it lives for about 12 to 24 hours. If sperm meet it in the fallopian tube, it can be fertilised.',
    byPhase: {
      menstrual: 'Eggs are resting inside their follicles.',
      follicular: 'One egg is maturing inside the lead follicle.',
      ovulation: 'The egg is released and swept into the fallopian tube.',
      luteal: 'If it was not fertilised, the egg has broken down and is absorbed.',
    },
    stages: (p) => [
      { art: 'event-egg-capture', label: 'Captured by the tube', days: clampR(ov(p), ov(p)) },
      { art: 'event-egg-in-tube', label: 'Travels the tube', days: clampR(ov(p), ov(p) + 1) },
      { art: 'event-egg-dissolving', label: 'Breaks down if not fertilised', days: clampR(ov(p) + 1, ov(p) + 2) },
    ],
  },
  {
    id: 'tube', name: 'Fallopian tube', art: 'organ-tube', spot: 'tube',
    what: 'Two thin tubes, about 10 to 12 cm long, running from the uterus towards each ovary. Their fringed ends (fimbriae) sit close to the ovary.',
    does: 'The fimbriae sweep the released egg inside. Fertilisation usually happens here, and tiny hairs move the egg towards the uterus.',
    byPhase: {
      menstrual: 'Quiet.', follicular: 'Quiet, getting ready.', ovulation: 'The fimbriae sweep over the ovary to catch the egg.', luteal: 'Any egg passes along or breaks down within a day or two.',
    },
  },
  {
    id: 'uterus', name: 'Uterus & lining', art: 'organ-uterus', spot: 'uterus',
    what: 'A pear-sized, muscular organ. Its inner lining is called the endometrium.',
    does: 'The lining thickens each cycle to be ready for a pregnancy. If there is none, it is shed as your period. The muscle wall contracts to shed it, which you feel as cramps.',
    byPhase: {
      menstrual: 'The lining is being shed. It is thin, around 1 to 4 mm.',
      follicular: 'Estrogen rebuilds the lining, from about 2 mm towards 8 to 10 mm.',
      ovulation: 'The lining is around 8 to 10 mm and still growing.',
      luteal: 'Progesterone makes the lining thick and soft, around 10 to 15 mm, then it starts to break down if there is no pregnancy.',
    },
    stages: (p) => [
      { art: 'lining-1-menstrual', label: 'Shedding', days: clampR(1, p.periodLength) },
      { art: 'lining-2-early-follicular', label: 'Rebuilding', days: clampR(p.periodLength + 1, Math.round((p.periodLength + ov(p)) / 2)) },
      { art: 'lining-3-late-follicular', label: 'Thickening', days: clampR(Math.round((p.periodLength + ov(p)) / 2) + 1, ov(p)) },
      { art: 'lining-4-luteal', label: 'Thick and soft', days: clampR(ov(p) + 1, p.cycleLength - 3) },
      { art: 'lining-5-premenstrual', label: 'Breaking down', days: clampR(p.cycleLength - 2, p.cycleLength) },
    ],
  },
  {
    id: 'cervix', name: 'Cervix & mucus', art: 'organ-cervix', spot: 'cervix',
    what: 'The lower, narrow part of the uterus that opens into the vagina.',
    does: 'It makes cervical mucus, which changes through the cycle. Around ovulation it becomes clear and stretchy, which helps sperm travel.',
    byPhase: {
      menstrual: 'Period blood flows out through the cervix.',
      follicular: 'Mucus moves from dry, to sticky, to creamy as estrogen rises.',
      ovulation: 'Mucus is clear, slippery and stretchy, like raw egg white. The cervix sits higher and softer.',
      luteal: 'Mucus becomes thick or dry again under progesterone.',
    },
    stages: (p) => [
      { art: 'mucus-dry', label: 'Dry', days: clampR(p.periodLength + 1, ov(p) - 8) },
      { art: 'mucus-sticky', label: 'Sticky', days: clampR(ov(p) - 7, ov(p) - 5) },
      { art: 'mucus-creamy', label: 'Creamy', days: clampR(ov(p) - 4, ov(p) - 3) },
      { art: 'mucus-eggwhite', label: 'Egg-white', days: clampR(ov(p) - 2, ov(p)) },
    ],
  },
  {
    id: 'corpus-luteum', name: 'Corpus luteum', art: 'organ-corpus-luteum',
    what: 'A temporary yellow gland that forms from the empty follicle after ovulation.',
    does: 'It makes progesterone (and some estrogen) for about 10 to 14 days. If there is no pregnancy it shrinks, hormones fall and the next period starts.',
    byPhase: {
      menstrual: 'Last cycle’s corpus luteum has faded to a small scar (corpus albicans).', follicular: 'Not present yet.', ovulation: 'Forming from the follicle that just released the egg.', luteal: 'Active and making progesterone, then fading in the last days.',
    },
    stages: (p) => [
      { art: 'follicle-6-corpus-luteum', label: 'Active', days: clampR(ov(p) + 1, p.cycleLength - 4) },
      { art: 'follicle-7-corpus-albicans', label: 'Fading', days: clampR(p.cycleLength - 3, p.cycleLength) },
    ],
  },
  {
    id: 'vagina', name: 'Vagina', art: 'organ-vagina', spot: 'vagina',
    what: 'A stretchy muscular canal, about 7 to 10 cm long, from the cervix to the outside of the body.',
    does: 'Period blood and discharge leave the body through it. Its natural bacteria keep it slightly acidic, which helps prevent infections.',
    byPhase: {
      menstrual: 'Period blood passes through.', follicular: 'Discharge often increases as estrogen rises.', ovulation: 'Discharge is usually at its wettest.', luteal: 'Discharge is usually thicker or less.',
    },
  },
  {
    id: 'brain', name: 'Hypothalamus & pituitary', art: 'brain-hp',
    what: 'Two small areas at the base of the brain that run the cycle.',
    does: 'The hypothalamus sends GnRH to the pituitary gland, which releases FSH and LH to tell the ovaries what to do. Stress, illness, sleep and weight changes can affect these signals, which is why cycles sometimes shift.',
    byPhase: {
      menstrual: 'FSH rises to start a new group of follicles.', follicular: 'FSH eases as estrogen rises.', ovulation: 'High estrogen triggers a surge of LH.', luteal: 'Progesterone quietens FSH and LH.',
    },
  },
];

export interface Lesson { id: string; title: string; minutes: number; body: string[]; takeaway: string }
export interface Track { id: string; title: string; line: string; lessons: Lesson[] }

export const TRACKS: Track[] = [
  {
    id: 'basics', title: 'Your cycle basics', line: 'What a cycle is and what’s normal.',
    lessons: [
      { id: 'what-is-a-cycle', title: 'What is a menstrual cycle?', minutes: 2, body: [
        'Your menstrual cycle is the monthly series of changes your body goes through to prepare for a possible pregnancy.',
        'Day 1 is the first day of real bleeding (not spotting). The cycle ends the day before your next period starts.',
        'Over that time, hormones from your brain and ovaries rise and fall in a pattern. They grow an egg, release it, and build up the lining of the uterus. If there is no pregnancy, the lining is shed as your period and the cycle starts again.',
      ], takeaway: 'Day 1 is the first day of bleeding. Everything else in the cycle is counted from there.' },
      { id: 'four-phases', title: 'The four phases', minutes: 3, body: [
        'Menstrual: the lining is shed. Hormones are at their lowest. Usually 3 to 7 days.',
        'Follicular: from day 1 until ovulation. A follicle grows and estrogen rises. This is the part of the cycle that varies most in length.',
        'Ovulation: an egg is released, usually about 10 to 16 days before the next period.',
        'Luteal: from ovulation to the next period, usually 10 to 16 days. Progesterone rises then falls.',
      ], takeaway: 'When cycles are longer or shorter, it’s usually because the follicular phase changed.' },
      { id: 'how-long-is-normal', title: 'How long is normal?', minutes: 2, body: [
        'For adults, cycles between 21 and 35 days are common. In the first years after periods start, 21 to 45 days is common.',
        'It’s normal for cycle length to vary by a few days from month to month. Periods usually last 2 to 7 days.',
        'Cycles that are regularly shorter than 21 days, longer than 35, or vary by more than about 7 to 9 days are worth mentioning to a doctor.',
      ], takeaway: 'A few days’ difference between cycles is normal.' },
      { id: 'late-periods', title: 'Why periods can be late', minutes: 3, body: [
        'The brain controls the timing of ovulation, so anything that affects the brain’s signals can delay it: stress, illness, travel, poor sleep, big changes in weight or exercise.',
        'If ovulation is late, the period is late too. Pregnancy, breastfeeding, some medicines and hormonal contraception also change cycles.',
        'Conditions such as polycystic ovary syndrome (PCOS) and thyroid problems can cause irregular cycles.',
        'If there’s any chance of pregnancy, a test is the first step. If periods stop for 3 months or more, see a doctor.',
      ], takeaway: 'A late period usually means ovulation happened later than usual.' },
    ],
  },
  {
    id: 'hormones', title: 'Hormones 101', line: 'The messengers behind how you feel.',
    lessons: [
      { id: 'four-hormones', title: 'Meet the four hormones', minutes: 3, body: [
        'FSH (follicle-stimulating hormone) from the pituitary gland wakes up follicles at the start of each cycle.',
        'Estrogen from the growing follicle rebuilds the lining and peaks just before ovulation.',
        'LH (luteinising hormone) surges to trigger the release of the egg.',
        'Progesterone from the corpus luteum keeps the lining thick after ovulation, then falls before your period.',
      ], takeaway: 'Estrogen builds, LH releases, progesterone holds, FSH starts it all.' },
      { id: 'brain-ovary', title: 'The brain–ovary conversation', minutes: 2, body: [
        'Your cycle is a feedback loop. The hypothalamus signals the pituitary, the pituitary signals the ovaries, and hormones from the ovaries signal back to the brain.',
        'Rising estrogen eventually flips a switch in the brain that releases the LH surge. After ovulation, progesterone tells the brain to hold off on new follicles.',
        'This is why stress and illness, which affect the brain, can change the timing of your cycle.',
      ], takeaway: 'Your brain and ovaries are in constant conversation.' },
      { id: 'hormones-mood', title: 'Hormones, mood and energy', minutes: 3, body: [
        'Estrogen and progesterone act on the brain as well as the uterus. Many people notice more energy as estrogen rises, and feel calmer or more tired when progesterone is high.',
        'Premenstrual symptoms (PMS) such as irritability, low mood, bloating and tender breasts are common in the days before a period, when both hormones fall.',
        'For a small number of people, mood symptoms before a period are severe (PMDD). This is a recognised condition and it is treatable.',
      ], takeaway: 'Mood changes across the cycle are real and common. Severe ones deserve support.' },
    ],
  },
  {
    id: 'body', title: 'Your body, part by part', line: 'Ovaries, uterus and cervix up close.',
    lessons: [
      { id: 'ovaries-eggs', title: 'Ovaries and eggs', minutes: 2, body: [
        'You’re born with all the eggs you’ll ever have, around 1 to 2 million. By the first period about 300,000 to 400,000 remain, and only around 400 to 500 are ever released.',
        'Each cycle a group of follicles starts to grow, but usually only one releases an egg. The rest stop growing and are reabsorbed.',
        'It’s a myth that ovaries take turns each month; either ovary can release the egg.',
      ], takeaway: 'Usually one egg is released per cycle, from either ovary.' },
      { id: 'uterus-lining', title: 'The uterus and its lining', minutes: 2, body: [
        'The lining (endometrium) grows from about 2 mm after a period to 10 to 15 mm after ovulation.',
        'When progesterone falls, the blood vessels in the lining tighten and the lining breaks away. The uterus muscle contracts to push it out, which causes cramps.',
        'Chemicals called prostaglandins drive these contractions. Anti-inflammatory painkillers such as ibuprofen lower them, which is why they help period pain.',
      ], takeaway: 'Cramps come from the uterus muscle contracting to shed the lining.' },
      { id: 'cervix-discharge', title: 'Cervix and discharge', minutes: 2, body: [
        'Healthy discharge changes through the cycle: little or sticky after a period, creamy, then clear and stretchy around ovulation, then thicker again.',
        'Discharge with a strong smell, a green or grey colour, itching or pain may be an infection and is worth checking with a doctor or nurse.',
      ], takeaway: 'Changing discharge is normal. Smell, itching or unusual colour is worth a check.' },
    ],
  },
  {
    id: 'fertility', title: 'Fertility facts', line: 'What apps can and can’t tell you.',
    lessons: [
      { id: 'fertile-window', title: 'The fertile window', minutes: 2, body: [
        'Sperm can survive up to 5 days in the body and the egg lives for about a day. That makes about 6 days each cycle when sex could lead to pregnancy: the 5 days before ovulation and the day of ovulation.',
        'Ovulation doesn’t happen on day 14 for most people. It moves with cycle length and can change from cycle to cycle.',
      ], takeaway: 'The fertile window is about 6 days, and its timing moves.' },
      { id: 'signs-of-ovulation', title: 'Signs of ovulation', minutes: 2, body: [
        'Clear, stretchy cervical mucus. A slight rise in resting body temperature after ovulation. A one-sided twinge (mittelschmerz) for some. A positive LH test strip.',
        'Many people notice none of these, and that’s normal.',
      ], takeaway: 'Body signs can hint at ovulation, but none is certain on its own.' },
      { id: 'apps-and-contraception', title: 'Why an app isn’t contraception', minutes: 2, body: [
        'monthlies estimates ovulation from your period dates. It can’t see when you actually ovulate, and cycles can shift without warning.',
        'Calendar-only methods have high failure rates. If you want to avoid pregnancy, talk to a doctor, nurse or pharmacist about contraception that suits you.',
      ], takeaway: 'Predicted fertile days are estimates. Don’t rely on them to prevent pregnancy.' },
    ],
  },
];

export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons.map((l) => ({ ...l, track: t.id })));

export const FAQS: { q: string; a: string }[] = [
  { q: 'Is it normal for my cycle length to change?', a: 'Yes. A difference of a few days between cycles is normal. Stress, illness, travel and sleep can shift ovulation and with it your period. Variation of more than about 7 to 9 days, regularly, is worth mentioning to a doctor.' },
  { q: 'Does everyone ovulate on day 14?', a: 'No. Day 14 is only typical for a 28-day cycle. Ovulation usually happens about 10 to 16 days before the next period, so in a 35-day cycle it may be around day 21.' },
  { q: 'How heavy is too heavy?', a: 'See a doctor if you soak through a pad or tampon every hour for several hours, pass clots larger than a coin, bleed for more than 7 days, or feel dizzy or very tired. Heavy periods are common and treatable.' },
  { q: 'Are bad period cramps normal?', a: 'Mild to moderate cramps are common. Pain that stops you doing everyday things, isn’t helped by usual painkillers, or is getting worse can be a sign of conditions such as endometriosis or fibroids, and is worth checking.' },
  { q: 'What helps with cramps?', a: 'Heat on the lower belly, gentle movement, and anti-inflammatory painkillers such as ibuprofen (if they’re safe for you) help many people. Hormonal contraception can also reduce period pain. Ask a pharmacist or doctor what’s right for you.' },
  { q: 'What is spotting?', a: 'Light bleeding outside your period. It can happen around ovulation, with hormonal contraception, or in early pregnancy. Spotting that keeps happening, or bleeding after sex, should be checked.' },
  { q: 'Can I get pregnant on my period?', a: 'It’s less likely but possible, especially with short cycles, because sperm can survive up to 5 days and ovulation can come early.' },
  { q: 'Can monthlies tell me when I’m safe from pregnancy?', a: 'No. Fertile window predictions are estimates from your period dates, not a method of contraception.' },
  { q: 'Why is my period late?', a: 'Most often because ovulation happened later than usual, from stress, illness, travel, changes in weight or exercise. Pregnancy, breastfeeding, some medicines and conditions such as PCOS or thyroid problems can also delay periods. If pregnancy is possible, take a test.' },
  { q: 'What is PMS?', a: 'Premenstrual syndrome is a group of physical and emotional symptoms in the days before a period, such as bloating, tender breasts, irritability and low mood. They usually ease once the period starts.' },
  { q: 'What is PMDD?', a: 'Premenstrual dysphoric disorder is a severe form of PMS where mood symptoms seriously affect daily life. It is a recognised condition and treatments are available, so it’s worth talking to a doctor.' },
  { q: 'What is PCOS?', a: 'Polycystic ovary syndrome is a common hormonal condition that can cause irregular or missing periods, excess hair, acne and weight changes. It’s diagnosed by a doctor using symptoms, blood tests and sometimes an ultrasound.' },
  { q: 'What is endometriosis?', a: 'A condition where tissue similar to the uterine lining grows outside the uterus. It can cause severe period pain, pain during sex and difficulty getting pregnant. It often takes years to diagnose, so tell a doctor if your pain is severe.' },
  { q: 'Is discharge normal?', a: 'Yes. Discharge keeps the vagina healthy and changes through the cycle. See a doctor or nurse if it smells strong, changes colour (green, grey), or comes with itching, burning or pain.' },
  { q: 'Why do I get acne before my period?', a: 'Late in the luteal phase, as estrogen and progesterone fall, the relative effect of androgens can increase oil production, which can lead to breakouts.' },
  { q: 'Why am I so hungry before my period?', a: 'Your body uses slightly more energy in the luteal phase and hormones affect appetite, so cravings and bigger appetite are common.' },
  { q: 'Does exercise affect my cycle?', a: 'Regular moderate exercise is good for periods and mood. Very intense training, especially with not enough food, can stop ovulation and periods. That’s worth discussing with a doctor.' },
  { q: 'Do hormonal contraceptives change my cycle?', a: 'Yes. Most hormonal methods stop or reduce ovulation, so the bleeds you have are usually withdrawal bleeds, not true periods. Phase predictions in monthlies won’t match your body on these methods.' },
  { q: 'When should I see a doctor about my periods?', a: 'If periods stop for 3 months (and you’re not pregnant), are very heavy or painful, come more often than every 21 days, you bleed between periods or after sex, or you have bleeding after menopause.' },
  { q: 'Are the hormone charts my real levels?', a: 'No. They show the typical pattern of a cycle like yours, based on your period dates. Only blood or urine tests can measure your hormone levels.' },
];

/** What each body part connects to elsewhere in the app: hormones, lessons and FAQs. */
export const RELATED: Record<string, { hormones: ('estrogen' | 'progesterone' | 'lh' | 'fsh')[]; lessons: string[]; faqs: string[] }> = {
  ovary: { hormones: ['fsh', 'lh', 'estrogen', 'progesterone'], lessons: ['ovaries-eggs', 'brain-ovary'], faqs: ['Does everyone ovulate on day 14?', 'What is PCOS?'] },
  follicle: { hormones: ['fsh', 'estrogen', 'lh'], lessons: ['ovaries-eggs', 'signs-of-ovulation'], faqs: ['Does everyone ovulate on day 14?'] },
  egg: { hormones: ['lh'], lessons: ['fertile-window', 'ovaries-eggs'], faqs: ['Can I get pregnant on my period?'] },
  tube: { hormones: ['lh'], lessons: ['fertile-window'], faqs: ['Can monthlies tell me when I’m safe from pregnancy?'] },
  uterus: { hormones: ['estrogen', 'progesterone'], lessons: ['uterus-lining', 'four-phases'], faqs: ['Are bad period cramps normal?', 'How heavy is too heavy?', 'What is endometriosis?'] },
  cervix: { hormones: ['estrogen', 'progesterone'], lessons: ['cervix-discharge', 'signs-of-ovulation'], faqs: ['Is discharge normal?', 'What is spotting?'] },
  'corpus-luteum': { hormones: ['progesterone', 'lh'], lessons: ['four-hormones'], faqs: ['Why is my period late?'] },
  vagina: { hormones: ['estrogen'], lessons: ['cervix-discharge'], faqs: ['Is discharge normal?'] },
  brain: { hormones: ['fsh', 'lh'], lessons: ['brain-ovary', 'four-hormones'], faqs: ['Are the hormone charts my real levels?'] },
};
