import { PhaseId } from '../engine/cycle';
import type { ArtId } from '../art/registry';

/**
 * Health & Wellness: six short guides. General education written to the app's accuracy rules:
 * "some people… may…", no diagnosis, no promises, and a clear "when to see a doctor" in each.
 * Sources: ACOG, NHS, Cleveland Clinic, US Office on Women's Health (OASH), NIH Office of Dietary Supplements.
 */
export type WellnessId = 'repro' | 'skin' | 'energy' | 'digest' | 'fitness' | 'mind';

export interface Condition { id: string; name: string; art: ArtId; what: string; signs: string[]; note: string }

export interface WellnessArea {
  id: WellnessId;
  title: string;
  line: string;
  art?: ArtId;
  intro: string;
  byPhase: Record<PhaseId, string>;
  help: string[];
  doctor: string[];
  /** Related screens elsewhere in the app. */
  links: { label: string; route: string }[];
  conditions?: Condition[];
}

export const WELLNESS: WellnessArea[] = [
  {
    id: 'repro',
    title: 'Reproductive Health',
    line: 'Your ovaries, uterus and cervix, and what changes each cycle.',
    art: 'system-front-alt',
    intro: 'Each cycle, hormones from your brain and ovaries ripen a follicle, release an egg, and build and then shed the lining of the uterus. A cycle anywhere from 21 to 35 days is common for adults, and it can vary by a few days from month to month.',
    byPhase: {
      menstrual: 'The lining of the uterus sheds. The uterus contracts to push it out, which is what cramps are.',
      follicular: 'Follicles in the ovary grow and make estrogen, and the lining starts to rebuild.',
      ovulation: 'A surge of LH releases an egg from the ripest follicle. Cervical fluid may become clear and stretchy.',
      luteal: 'The empty follicle becomes the corpus luteum and makes progesterone, which keeps the lining stable.',
    },
    help: [
      'Keep up with cervical screening (a Pap or HPV test) as your clinician advises.',
      'Log your periods even when they are irregular. A record helps any appointment.',
      'Use condoms with new partners: they lower the risk of sexually transmitted infections.',
      'The fertile-window estimate in this app is not contraception. Ask a clinician about options that suit you.',
    ],
    doctor: [
      'No period for 3 months (and you are not pregnant), or periods suddenly change.',
      'Bleeding between periods, after sex, or after menopause.',
      'Very heavy bleeding: soaking a pad or tampon every 1–2 hours, or clots bigger than a quarter.',
      'Pelvic pain that stops you doing everyday things, or pain during sex.',
    ],
    links: [{ label: 'Explore your body', route: 'body' }, { label: 'Learn lessons', route: 'body:learn' }, { label: 'Why a period can be late', route: 'delay' }],
    conditions: [
      { id: 'pcos', name: 'PCOS', art: 'cond-pcos', what: 'Polycystic ovary syndrome is a common hormone condition. Ovulation happens less often, and androgen levels can be higher.',
        signs: ['Irregular or missed periods', 'Extra hair on the face or body', 'Acne or oily skin', 'Difficulty getting pregnant'], note: 'Many follicles can show on a scan, but a scan alone does not mean PCOS. It is diagnosed by a clinician from several signs together.' },
      { id: 'endo', name: 'Endometriosis', art: 'cond-endometriosis', what: 'Tissue similar to the lining of the uterus grows outside it, for example on the ovaries or the lining of the pelvis.',
        signs: ['Period pain that stops you doing things', 'Pain during or after sex', 'Pain when peeing or pooing during your period', 'Difficulty getting pregnant'], note: 'It often takes years to diagnose. Bad period pain is worth raising: it is not something you just have to live with.' },
      { id: 'fibroids', name: 'Fibroids', art: 'cond-fibroids', what: 'Non-cancerous growths of muscle in or around the uterus. They are very common and often cause no symptoms.',
        signs: ['Heavy or long periods', 'A feeling of pressure or fullness in the belly', 'Needing to pee often', 'Constipation'], note: 'Many people need no treatment. A clinician can check for them with an exam or ultrasound.' },
      { id: 'cyst', name: 'Ovarian cysts', art: 'cond-ovarian-cyst', what: 'Fluid-filled sacs on an ovary. Most form as a normal part of the cycle and go away on their own within a few cycles.',
        signs: ['Often none', 'A dull ache on one side of the pelvis', 'Bloating'], note: 'Sudden, severe pelvic pain, especially with fever or vomiting, needs urgent care.' },
    ],
  },
  {
    id: 'skin',
    title: 'Skin & Hormones',
    line: 'Why skin changes across the month, and what helps.',
    art: 'skin-acne',
    intro: 'Skin responds to hormones. Androgens make oil glands more active, while estrogen tends to support moisture and collagen. Many people notice their skin follows their cycle.',
    byPhase: {
      menstrual: 'Hormones are at their lowest. Skin can feel drier or more sensitive.',
      follicular: 'Rising estrogen. Many people find their skin looks calmer and clearer now.',
      ovulation: 'Estrogen peaks and a little testosterone rises. Some people notice more glow, others a little more oil.',
      luteal: 'Progesterone and androgens can increase oil, so breakouts on the chin and jaw are more common before a period.',
    },
    help: [
      'Use a gentle cleanser twice a day, and a non-comedogenic moisturiser.',
      'Products with salicylic acid or benzoyl peroxide can help with breakouts. Patch-test them first.',
      'Use sunscreen every day; some acne treatments make skin more sensitive to the sun.',
      'Try not to pick or squeeze spots: it can leave marks.',
    ],
    doctor: [
      'Painful, deep or scarring acne.',
      'Acne together with irregular periods or extra hair growth (these can be signs of PCOS).',
      'Acne that has not improved after about 2–3 months of over-the-counter care.',
    ],
    links: [{ label: 'Hormones through your cycle', route: 'cycle:hormones' }, { label: 'Log skin changes', route: 'log' }],
  },
  {
    id: 'energy',
    title: 'Energy & Recovery',
    line: 'Rest, iron and working with your energy, not against it.',
    art: 'hw-blood-vessel',
    intro: 'Energy can rise and fall through the cycle. Blood loss, sleep, stress and what you eat all play a part, and everyone’s pattern is different. Your Insights show your own pattern once you have logged enough days.',
    byPhase: {
      menstrual: 'Energy is often lower. Blood loss means iron matters more now.',
      follicular: 'Rising estrogen. Many people feel more energetic and motivated.',
      ovulation: 'Energy is often at its highest around now.',
      luteal: 'Progesterone raises body temperature slightly and can make some people feel more tired, especially in the last few days.',
    },
    help: [
      'Aim for 7–9 hours of sleep, with a regular bedtime.',
      'Eat iron-rich foods (beans, lentils, leafy greens, red meat, fortified cereals), with vitamin C to help absorb it.',
      'Plan lighter days when your own logs show your energy usually dips.',
      'Drink water through the day; mild dehydration can feel like tiredness.',
    ],
    doctor: [
      'Tiredness that doesn’t go away with rest, especially with heavy periods (it can be a sign of low iron).',
      'Feeling short of breath, dizzy, or very pale.',
      'Don’t take iron supplements without advice: too much iron can be harmful.',
    ],
    links: [{ label: 'See your energy trends', route: 'insights' }],
  },
  {
    id: 'digest',
    title: 'Digestive Health',
    line: 'Bloating, gut changes and the hormones behind them.',
    art: 'hw-digestive',
    intro: 'The gut responds to cycle hormones too. Progesterone can slow digestion, and prostaglandins, the chemicals behind period cramps, can speed it up.',
    byPhase: {
      menstrual: 'Prostaglandins can cause looser stools or more frequent trips to the toilet.',
      follicular: 'Digestion often settles.',
      ovulation: 'Some people notice mild bloating around ovulation.',
      luteal: 'Progesterone slows the gut, so bloating and constipation are more common before a period.',
    },
    help: [
      'Eat regular meals with fibre (vegetables, fruit, whole grains, beans).',
      'Drink water, especially when you eat more fibre.',
      'Cutting back on salt and fizzy drinks before your period may ease bloating for some people.',
      'Gentle movement, like a walk, can help digestion.',
    ],
    doctor: [
      'Blood in your poo, or black, tarry poo.',
      'Bloating most days for 3 weeks or more (this is worth checking at any age).',
      'Severe belly pain, or changes in bowel habits that last for weeks.',
      'Losing weight without trying.',
    ],
    links: [{ label: 'Log bloating', route: 'log' }],
  },
  {
    id: 'fitness',
    title: 'Fitness & Nutrition',
    line: 'Moving and eating in a way that suits each phase.',
    art: 'hw-muscle',
    intro: 'Research on training by cycle phase is still limited and results are mixed. The best guide is how you feel. Regular movement helps cramps, mood and sleep across the whole cycle.',
    byPhase: {
      menstrual: 'Gentle movement like walking, stretching or yoga may ease cramps. Rest when you need to.',
      follicular: 'Many people feel ready for harder workouts or learning new skills.',
      ovulation: 'Strength may feel high. Warm up well: some studies suggest a slightly higher risk of knee ligament injury around now.',
      luteal: 'You may feel warmer and tire sooner. Hunger can rise a little, by roughly 100–300 calories a day for some people.',
    },
    help: [
      'Adults are advised to get about 150 minutes of moderate activity a week, plus strength exercises twice a week.',
      'Eat protein at each meal (eggs, fish, beans, tofu, yoghurt, meat) to support muscles.',
      'Get enough calcium and vitamin D for strong bones.',
      'Cravings are normal before a period. Pairing sweet foods with protein or fibre can keep energy steadier.',
    ],
    doctor: [
      'Periods stop or become irregular after a big increase in exercise or a drop in eating. This can affect bone health.',
      'Feeling faint, chest pain, or unusual shortness of breath during exercise.',
    ],
    links: [{ label: 'Your cycle phases', route: 'cycle' }],
  },
  {
    id: 'mind',
    title: 'Mental Wellbeing',
    line: 'Mood, PMS and when to ask for support.',
    art: 'brain-mood',
    intro: 'Mood changes across the cycle are common. PMS affects many people in the days before a period. For a smaller number, symptoms are severe enough to disrupt life: this is called PMDD, and it is treatable.',
    byPhase: {
      menstrual: 'Mood often lifts as your period starts and hormones reset.',
      follicular: 'Rising estrogen. Many people feel more optimistic and social.',
      ovulation: 'Mood and confidence are often at their highest.',
      luteal: 'In the last week or so, falling hormones can bring irritability, low mood, anxiety or tearfulness for some people.',
    },
    help: [
      'Log your mood. Seeing it follow your cycle can make it easier to plan for and to explain.',
      'Regular exercise, sleep and daylight can ease PMS symptoms.',
      'Talk to someone you trust when things feel heavy.',
      'Cut back on alcohol and caffeine before your period if they make anxiety worse for you.',
    ],
    doctor: [
      'Mood symptoms that affect work, school or relationships every cycle.',
      'Low mood or anxiety that lasts most of the month, not just before your period.',
      'If you have thoughts of harming yourself, get help now: in the US, call or text 988 (Suicide & Crisis Lifeline), or call 911 in an emergency.',
    ],
    links: [{ label: 'See your mood by phase', route: 'insights' }, { label: 'Log your mood', route: 'log' }],
  },
];

export const WELLNESS_SOURCES = 'Sources: ACOG, NHS, Cleveland Clinic, US Office on Women’s Health, NIH Office of Dietary Supplements, CDC physical activity guidelines. General information, not medical advice.';
