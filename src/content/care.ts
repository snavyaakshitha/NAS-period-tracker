import { PhaseId } from '../engine/cycle';

/**
 * "How are you feeling?" — one sourced thing to try today for common cycle symptoms.
 *
 * Rules for this file (see docs/care-research.md):
 * - Every tip says "might help", never "cure", and carries an evidence label and at least one source.
 * - Food and habits only. No supplement or medicine doses: those point to a doctor or pharmacist.
 * - Figures are quoted as the source reports them, with who was studied.
 */

export type Evidence = 'trials' | 'some' | 'early' | 'advice';
export const EVIDENCE: Record<Evidence, { label: string; note: string }> = {
  trials: { label: 'Backed by trials', note: 'Several trials or a review of trials found it helps.' },
  some: { label: 'Some evidence', note: 'Small or mixed trials suggest it helps.' },
  early: { label: 'Early evidence', note: 'Only a few small studies so far, or studies of something close to this.' },
  advice: { label: 'Doctor advice', note: 'Common advice from health services; not tested on its own in trials.' },
};

export interface Source { name: string; url: string }

export interface Tip {
  id: string;
  emoji: string;
  title: string; // what to do, one line
  short: string; // a few words for check-ins: "the heat", "a walk"
  why: string; // one line
  evidence: Evidence;
  sources: Source[];
  onlyIf?: 'pcos'; // shown only with this condition set
}

export type CareId = 'cramps' | 'tired' | 'mood' | 'acne' | 'bloating' | 'cravings' | 'headache' | 'sleep';

export interface CareTopic {
  id: CareId;
  label: string; // chip label
  icon: string; // SymptomIcon id
  logs: string; // symptom id written to the day's log
  also: string[]; // other logged ids that count as this topic
  common: string; // one line, with a figure where a good source has one
  commonSource: Source;
  tips: Tip[];
  doctor: string; // when to get checked
}

const S = {
  armourPrev: { name: 'Armour et al. 2019, J Women’s Health: 38 studies, 21,573 young women', url: 'https://pubmed.ncbi.nlm.nih.gov/31170024/' },
  heat2018: { name: 'Jo & Lee 2018, Scientific Reports: review of heat therapy for period pain', url: 'https://www.nature.com/articles/s41598-018-34303-z' },
  heat2026: { name: 'Heat therapy for period pain: review of trials, Frontiers in Medicine', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12876241/' },
  cochraneEx: { name: 'Cochrane review 2019: exercise for period pain (12 trials, 854 women)', url: 'https://www.cochrane.org/evidence/CD004142' },
  ginger: { name: 'Ginger for period pain: review of trials, 2024', url: 'https://pubmed.ncbi.nlm.nih.gov/38770631/' },
  nsaid: { name: 'Cochrane review: anti-inflammatory pain relievers for period pain', url: 'https://www.cochrane.org/evidence/CD001751' },
  stoll: { name: 'Stoll et al. 2001, J Am Acad Dermatol: 400 women with acne', url: 'https://pubmed.ncbi.nlm.nih.gov/11712049/' },
  lowGi: { name: 'Smith et al. 2007, Am J Clin Nutr: low-glycaemic diet trial', url: 'https://pubmed.ncbi.nlm.nih.gov/17616769/' },
  zinc: { name: 'Zinc and acne: review of 24 studies, Dermatologic Therapy 2020', url: 'https://pubmed.ncbi.nlm.nih.gov/32860489/' },
  omega3: { name: 'Omega-3 for acne: 10-week randomised trial, 2014', url: 'https://pubmed.ncbi.nlm.nih.gov/24553997/' },
  spearmint: { name: 'Spearmint tea in women with PCOS: randomised trial', url: 'https://pubmed.ncbi.nlm.nih.gov/19585478/' },
  aafpPms: { name: 'American Family Physician: premenstrual syndrome and PMDD', url: 'https://www.aafp.org/pubs/afp/issues/2011/1015/p918.html' },
  hmb: { name: 'Heavy periods, low iron and tiredness: study of women of reproductive age', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6500811/' },
  iron: { name: 'NIH Office of Dietary Supplements: iron', url: 'https://ods.od.nih.gov/factsheets/Iron-Consumer/' },
  exPms: { name: 'Exercise for PMS: review of 7 randomised trials, 2020', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7465566/' },
  calcium: { name: 'Thys-Jacobs et al. 1998: calcium and PMS, trial of 466 women', url: 'https://pubmed.ncbi.nlm.nih.gov/9731851/' },
  mayoPms: { name: 'Mayo Clinic: premenstrual syndrome, lifestyle changes', url: 'https://www.mayoclinic.org/diseases-conditions/premenstrual-syndrome/diagnosis-treatment/drc-20376787' },
  mayoWater: { name: 'Mayo Clinic: premenstrual water retention', url: 'https://www.mayoclinic.org/healthy-lifestyle/womens-health/in-depth/water-retention/art-20044983' },
  cravings: { name: 'BioCycle study, Eur J Nutr 2016: 259 women over two cycles', url: 'https://link.springer.com/article/10.1007/s00394-015-0931-0' },
  migraine: { name: 'Menstrual migraine and the drop in estrogen: review, 2023', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10512516/' },
  nhsMigraine: { name: 'NHS: migraine', url: 'https://www.nhs.uk/conditions/migraine/' },
  sleep: { name: 'Baker & Driver 2004: self-reported sleep across the cycle', url: 'https://pubmed.ncbi.nlm.nih.gov/15016584/' },
  aadAcne: { name: 'American Academy of Dermatology: acne skin care tips', url: 'https://www.aad.org/public/diseases/acne/skin-care/tips' },
};

export const CARE: CareTopic[] = [
  {
    id: 'cramps', label: 'Cramps', icon: 'cramps', logs: 'cramps', also: ['backache'],
    common: 'About 7 in 10 young women get period pain.', commonSource: S.armourPrev,
    tips: [
      { id: 'heat', emoji: '🔥', title: 'Heat on your lower belly or back for 15–20 minutes', short: 'the heat', why: 'Trials found heat eases period pain, in some about as well as common pain relievers.', evidence: 'trials', sources: [S.heat2018, S.heat2026] },
      { id: 'nsaid', emoji: '💊', title: 'Ask a pharmacist about an anti-inflammatory pain reliever', short: 'a pain reliever', why: 'These work best taken as the pain starts. A pharmacist can check what’s safe for you.', evidence: 'trials', sources: [S.nsaid] },
      { id: 'ginger', emoji: '🫚', title: 'A cup of ginger tea, or ginger in your food', short: 'ginger', why: 'Several small trials found ginger eased pain in the first days of a period.', evidence: 'some', sources: [S.ginger] },
      { id: 'move', emoji: '🚶', title: 'Gentle movement: a short walk, stretching or yoga', short: 'moving gently', why: 'Regular exercise lowered period pain in trials. Even a short walk is a start.', evidence: 'some', sources: [S.cochraneEx] },
    ],
    doctor: 'See a doctor if pain stops you doing daily things, isn’t helped by pain relievers, or is getting worse each month.',
  },
  {
    id: 'tired', label: 'Low energy', icon: 'tired', logs: 'tired', also: ['brainfog'],
    common: 'Up to 8 in 10 women notice body or mood changes before a period. Heavy periods can also lower iron, a common cause of tiredness.', commonSource: S.aafpPms,
    tips: [
      { id: 'iron', emoji: '🥬', title: 'An iron-rich meal: lentils, beans, spinach, eggs or meat, with fruit or peppers', short: 'an iron-rich meal', why: 'Periods lose iron. Vitamin C from fruit or peppers helps your body absorb iron from plants.', evidence: 'advice', sources: [S.iron, S.hmb] },
      { id: 'walk', emoji: '🌤️', title: 'A 10-minute walk outside', short: 'a walk', why: 'Exercise lowered overall PMS symptoms, including tiredness, in trials.', evidence: 'some', sources: [S.exPms] },
      { id: 'bed', emoji: '😴', title: 'Go to bed 30 minutes earlier tonight', short: 'an earlier night', why: 'Health services list good sleep as one of the first steps for PMS.', evidence: 'advice', sources: [S.mayoPms] },
    ],
    doctor: 'If you’re tired most days, or your periods are very heavy, ask a doctor to check your iron.',
  },
  {
    id: 'mood', label: 'Mood swings', icon: 'moodswings', logs: 'moodswings', also: ['lowmood', 'irritable', 'tearful', 'anxious', 'stressed', 'stormy', 'cloudy', 'tender'],
    common: 'Up to 8 in 10 women notice premenstrual changes. For 3–8% they are severe (PMDD), and that is treatable.', commonSource: S.aafpPms,
    tips: [
      { id: 'move', emoji: '🚶', title: 'Move for 20 minutes: a brisk walk, a dance, a swim', short: 'moving', why: 'Exercise lowered PMS symptoms, including mood, in a review of trials.', evidence: 'some', sources: [S.exPms] },
      { id: 'calcium', emoji: '🥛', title: 'Calcium-rich food: yogurt, milk, tofu or fortified plant milk', short: 'calcium-rich food', why: 'In a large trial, calcium cut PMS symptoms including mood. The trial used tablets; ask a doctor before taking any.', evidence: 'some', sources: [S.calcium] },
      { id: 'steady', emoji: '🍽️', title: 'Eat regular meals today and keep a steady bedtime', short: 'regular meals and sleep', why: 'Health services suggest steady meals and sleep to soften PMS swings.', evidence: 'advice', sources: [S.mayoPms] },
    ],
    doctor: 'If low mood makes daily life hard each month, talk to a doctor. If you ever think of harming yourself, call or text 988 (US) any time.',
  },
  {
    id: 'acne', label: 'Breakouts', icon: 'acne', logs: 'acne', also: ['oilyskin'],
    common: 'About 4 in 10 women with acne say it flares in the week before their period.', commonSource: S.stoll,
    tips: [
      { id: 'lowgi', emoji: '🌾', title: 'Swap sugary snacks and white bread for whole grains, fruit and nuts today', short: 'fewer sugary foods', why: 'In a 12-week trial, a low-sugar (low-glycaemic) diet reduced acne spots.', evidence: 'some', sources: [S.lowGi] },
      { id: 'gentle', emoji: '🫧', title: 'Wash gently twice a day, and try not to pick or squeeze', short: 'gentle skin care', why: 'Dermatologists say scrubbing and picking make breakouts worse and can scar.', evidence: 'advice', sources: [S.aadAcne] },
      { id: 'zinc', emoji: '🎃', title: 'Add zinc-rich food: a spoon of pumpkin seeds, chickpeas or lentils', short: 'zinc-rich food', why: 'People with acne often have lower zinc, and zinc reduced red spots in studies. Food alone hasn’t been tested.', evidence: 'early', sources: [S.zinc] },
      { id: 'omega', emoji: '🐟', title: 'Omega-3 food: oily fish, walnuts, or soaked chia or flax seeds', short: 'omega-3 food', why: 'In a small 10-week trial, omega-3 reduced acne spots.', evidence: 'early', sources: [S.omega3] },
      { id: 'spearmint', emoji: '🍵', title: 'Spearmint tea, a cup or two today', short: 'spearmint tea', why: 'In women with PCOS, spearmint tea lowered testosterone in small trials.', evidence: 'early', sources: [S.spearmint], onlyIf: 'pcos' },
    ],
    doctor: 'See a doctor or dermatologist if spots are deep, painful or leaving scars. Good treatments exist.',
  },
  {
    id: 'bloating', label: 'Bloating', icon: 'bloating', logs: 'bloating', also: [],
    common: 'Bloating in the 1–2 days before a period is very common, from water the body holds on to.', commonSource: S.mayoWater,
    tips: [
      { id: 'salt', emoji: '🧂', title: 'Go easy on salty food today: chips, instant noodles, takeaway', short: 'less salt', why: 'Salty food makes the body hold more water.', evidence: 'advice', sources: [S.mayoWater] },
      { id: 'walk', emoji: '🚶', title: 'A short walk after a meal', short: 'a walk', why: 'Regular aerobic exercise may ease water retention and other PMS symptoms.', evidence: 'advice', sources: [S.mayoWater, S.exPms] },
      { id: 'small', emoji: '🥣', title: 'Smaller meals, more often', short: 'smaller meals', why: 'Health services suggest smaller, more frequent meals to ease bloating.', evidence: 'advice', sources: [S.mayoPms] },
    ],
    doctor: 'See a doctor if bloating lasts all month, comes with pain, or you feel full very quickly.',
  },
  {
    id: 'cravings', label: 'Cravings', icon: 'cravings', logs: 'cravings', also: ['appetite'],
    common: 'In a study of 259 women, cravings for sweets and chocolate rose in the days before a period.', commonSource: S.cravings,
    tips: [
      { id: 'protein', emoji: '🥜', title: 'A filling snack with protein: yogurt, nuts, eggs or hummus', short: 'a protein snack', why: 'Health services suggest complex carbs and steady meals to keep cravings calmer.', evidence: 'advice', sources: [S.mayoPms] },
      { id: 'noskip', emoji: '🍽️', title: 'Don’t skip meals today', short: 'regular meals', why: 'Long gaps between meals make cravings harder.', evidence: 'advice', sources: [S.mayoPms] },
      { id: 'treat', emoji: '🍫', title: 'Want something sweet? Have a small amount, slowly, without guilt', short: 'a small treat', why: 'Cravings are a normal part of the cycle, not a lack of willpower.', evidence: 'advice', sources: [S.cravings] },
    ],
    doctor: 'If eating feels out of control or upsetting, a doctor can help.',
  },
  {
    id: 'headache', label: 'Headache', icon: 'headache', logs: 'headache', also: [],
    common: 'The drop in estrogen just before a period can trigger headaches and migraines.', commonSource: S.migraine,
    tips: [
      { id: 'water', emoji: '💧', title: 'A big glass of water now, and don’t skip meals', short: 'water and food', why: 'Not drinking enough and missing meals are common headache triggers.', evidence: 'advice', sources: [S.nhsMigraine] },
      { id: 'dark', emoji: '🌙', title: 'Rest in a quiet, dark room with a cool cloth on your forehead', short: 'rest in the dark', why: 'Advice from health services for easing a migraine.', evidence: 'advice', sources: [S.nhsMigraine] },
      { id: 'pharm', emoji: '💊', title: 'Ask a pharmacist about a pain reliever, taken early', short: 'a pain reliever', why: 'Pain relievers work better taken at the start of a headache.', evidence: 'advice', sources: [S.nhsMigraine] },
    ],
    doctor: 'Get help right away for a sudden, severe headache, or one with weakness, confusion or trouble speaking. If headaches come every cycle, a doctor can help prevent them.',
  },
  {
    id: 'sleep', label: 'Poor sleep', icon: 'insomnia', logs: 'insomnia', also: [],
    common: 'Many women rate their sleep as worse in the days before a period.', commonSource: S.sleep,
    tips: [
      { id: 'cool', emoji: '❄️', title: 'Keep your bedroom cool and dark tonight', short: 'a cool, dark room', why: 'Progesterone raises body temperature a little after ovulation; a cooler room can help.', evidence: 'advice', sources: [S.mayoPms] },
      { id: 'caffeine', emoji: '☕', title: 'No caffeine after lunch today', short: 'no late caffeine', why: 'Health services suggest cutting caffeine to ease PMS symptoms, including sleep.', evidence: 'advice', sources: [S.mayoPms] },
      { id: 'winddown', emoji: '📵', title: 'Put the phone away 30 minutes before bed', short: 'a screen-free wind-down', why: 'A calm wind-down helps you fall asleep.', evidence: 'advice', sources: [S.mayoPms] },
    ],
    doctor: 'If poor sleep lasts more than a few weeks, talk to a doctor.',
  },
];

export const careById = (id: string) => CARE.find((t) => t.id === id);

/** Which topics to show first in each phase (before the user's own history reorders them). */
export const PHASE_FIRST: Record<PhaseId, CareId[]> = {
  menstrual: ['cramps', 'tired', 'mood', 'headache'],
  follicular: ['tired', 'acne', 'mood', 'sleep'],
  ovulation: ['cramps', 'bloating', 'mood', 'acne'],
  luteal: ['mood', 'acne', 'bloating', 'cravings'],
};

/** Signs that need a doctor, not tips. Shown instead of everything else. */
export const RED_FLAGS = [
  'Soaking through a pad or tampon every hour for several hours',
  'Fainting, or feeling very dizzy or short of breath',
  'Severe pain that pain relievers don’t touch, or pain with a fever',
  'Pain or bleeding when you might be pregnant',
  'Thoughts of harming yourself',
];

export const FEELINGS = ['Lighter', 'Calmer', 'Worth it', 'A bit better'];
