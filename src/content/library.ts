import { PhaseId } from '../engine/cycle';

export type SymptomGroup = 'physical' | 'digestive' | 'emotional' | 'skin' | 'other';
export interface SymptomDef { id: string; label: string; group: SymptomGroup; icon?: string }

export const GROUPS: { id: SymptomGroup; label: string; icon: string }[] = [
  { id: 'physical', label: 'Physical', icon: 'musclepain' },
  { id: 'digestive', label: 'Digestive', icon: 'bloating' },
  { id: 'emotional', label: 'Emotional', icon: 'sensitive' },
  { id: 'skin', label: 'Skin & Hair', icon: 'oilyskin' },
  { id: 'other', label: 'Other', icon: 'custom' },
];

/** Every symptom Monthlies knows. Ids are stored in your logs, so they never change. */
export const LIBRARY: SymptomDef[] = [
  { id: 'cramps', label: 'Cramps', group: 'physical' },
  { id: 'backache', label: 'Back pain', group: 'physical' },
  { id: 'headache', label: 'Headache', group: 'physical' },
  { id: 'breast', label: 'Breast tenderness', group: 'physical' },
  { id: 'tired', label: 'Fatigue', group: 'physical' },
  { id: 'twinge', label: 'Ovulation pain', group: 'physical' },
  { id: 'musclepain', label: 'Muscle aches', group: 'physical' },
  { id: 'joint', label: 'Joint pain', group: 'physical' },
  { id: 'dizzy', label: 'Dizziness', group: 'physical' },
  { id: 'hotflash', label: 'Hot flashes', group: 'physical' },
  { id: 'bloating', label: 'Bloating', group: 'digestive' },
  { id: 'nausea', label: 'Nausea', group: 'digestive' },
  { id: 'constipation', label: 'Constipation', group: 'digestive' },
  { id: 'diarrhea', label: 'Diarrhea', group: 'digestive' },
  { id: 'cravings', label: 'Cravings', group: 'digestive' },
  { id: 'appetite', label: 'Appetite changes', group: 'digestive' },
  { id: 'moodswings', label: 'Mood swings', group: 'emotional' },
  { id: 'irritable', label: 'Irritability', group: 'emotional' },
  { id: 'anxious', label: 'Anxiety', group: 'emotional' },
  { id: 'lowmood', label: 'Low mood', group: 'emotional' },
  { id: 'tearful', label: 'Tearful', group: 'emotional' },
  { id: 'stressed', label: 'Stressed', group: 'emotional' },
  { id: 'brainfog', label: 'Brain fog', group: 'emotional' },
  { id: 'acne', label: 'Acne', group: 'skin' },
  { id: 'oilyskin', label: 'Oily skin', group: 'skin' },
  { id: 'dryskin', label: 'Dry skin', group: 'skin' },
  { id: 'hair', label: 'Hair changes', group: 'skin' },
  { id: 'insomnia', label: 'Changes in sleep', group: 'other' },
  { id: 'libido', label: 'Higher libido', group: 'other' },
  { id: 'lowlibido', label: 'Lower libido', group: 'other' },
  { id: 'discharge', label: 'Unusual discharge', group: 'other' },
];

export const DEFAULT_FAVOURITES = ['acne', 'headache', 'breast', 'cramps', 'bloating', 'tired', 'backache', 'nausea', 'cravings'];

export const SEVERITY = ['Mild', 'Moderate', 'Severe'] as const;

export interface MoodDef { id: string; label: string; icon: string }
/** Mood ids from earlier versions (sunny, cloudy…) are kept so old logs still read correctly. */
export const MOOD_LIST: MoodDef[] = [
  { id: 'sunny', label: 'Happy', icon: 'happy' },
  { id: 'calm', label: 'Calm', icon: 'calm' },
  { id: 'sparkly', label: 'Energised', icon: 'energised' },
  { id: 'tender', label: 'Sensitive', icon: 'sensitive' },
  { id: 'stormy', label: 'Irritable', icon: 'irritable' },
  { id: 'anxious', label: 'Anxious', icon: 'anxious' },
  { id: 'cloudy', label: 'Low', icon: 'lowmood' },
  { id: 'stressed', label: 'Stressed', icon: 'stressed' },
];

export const FLOW_LEVELS = [
  { v: 0, label: 'None' }, { v: 1, label: 'Spotting' }, { v: 2, label: 'Light' }, { v: 3, label: 'Medium' }, { v: 4, label: 'Heavy' },
];
export const SLEEP_LEVELS = ['Poor', 'Okay', 'Good', 'Great'];
export const ENERGY_LEVELS = ['Very low', 'Low', 'Okay', 'Good', 'High'];

/** How each phase is named and summed up across the app. */
export const PHASE_COPY: Record<PhaseId, { name: string; tag: string; line: string; hormones: string }> = {
  menstrual: { name: 'Menstrual Phase', tag: 'Rest & Renew', line: 'Your lining is shedding while hormones sit at their lowest.', hormones: 'Low estrogen & progesterone • Rest and recover' },
  follicular: { name: 'Follicular Phase', tag: 'Growth & Energy', line: 'Your body is building energy and preparing an egg.', hormones: 'Rising estrogen • Energy and focus often lift' },
  ovulation: { name: 'Ovulation', tag: 'Peak & Release', line: 'An egg is likely to be released around now. This is an estimate.', hormones: 'LH surge • Estrogen near its peak' },
  luteal: { name: 'Luteal Phase', tag: 'Slow & Steady', line: 'Progesterone rises to support the lining, then falls.', hormones: 'Progesterone rises • A slower, steadier stretch' },
};

export type GlanceId = 'energy' | 'focus' | 'mood' | 'skin' | 'sleep' | 'appetite' | 'comfort';
export const GLANCE_ICONS: Record<GlanceId, string> = { energy: 'energised', focus: 'focus', mood: 'happy', skin: 'skinglow', sleep: 'insomnia', appetite: 'appetite', comfort: 'cramps' };
export const GLANCE_LABEL: Record<GlanceId, string> = { energy: 'Energy', focus: 'Focus', mood: 'Mood', skin: 'Skin', sleep: 'Sleep', appetite: 'Appetite', comfort: 'Comfort' };

/** What is common in each phase. Patterns from research, not predictions about you. */
export const GLANCE: Record<PhaseId, Record<GlanceId, { word: string; more: string }>> = {
  menstrual: {
    energy: { word: 'Lower', more: 'Many people feel more tired in the first days of bleeding, when estrogen and progesterone are lowest.' },
    focus: { word: 'Steady', more: 'Focus is often fine, though pain or poor sleep can make it harder to concentrate.' },
    mood: { word: 'Quieter', more: 'Some people feel relief as premenstrual feelings lift; others feel low or tender for a day or two.' },
    skin: { word: 'Can be sensitive', more: 'Skin may feel drier or more reactive while hormones are low.' },
    sleep: { word: 'May be lighter', more: 'Cramps and a slightly higher body temperature at the end of the last cycle can disturb sleep.' },
    appetite: { word: 'Varies', more: 'Appetite can go either way. Iron-rich foods help replace what is lost in bleeding.' },
    comfort: { word: 'Cramps common', more: 'The uterus contracts to shed its lining. Heat, gentle movement and pain relief help many people.' },
  },
  follicular: {
    energy: { word: 'Rising', more: 'As estrogen rises, many people notice more energy and motivation.' },
    focus: { word: 'Sharper', more: 'Some studies link rising estrogen with better verbal memory and focus. It varies a lot between people.' },
    mood: { word: 'Lifting', more: 'Mood often feels brighter and more stable in this phase.' },
    skin: { word: 'Often clearer', more: 'Estrogen can support skin hydration, so skin often looks clearer.' },
    sleep: { word: 'Usually steady', more: 'Sleep is often at its most settled in this part of the cycle.' },
    appetite: { word: 'Often lighter', more: 'Appetite tends to be a little lower than in the second half of the cycle.' },
    comfort: { word: 'Usually easier', more: 'Most period symptoms have passed. Some people notice more cervical mucus later in this phase.' },
  },
  ovulation: {
    energy: { word: 'Often high', more: 'Estrogen is near its peak, which many people feel as energy and confidence.' },
    focus: { word: 'Clear', more: 'Many people feel sociable and clear-headed around ovulation.' },
    mood: { word: 'Social', more: 'Desire and sociability often rise around ovulation.' },
    skin: { word: 'Often glowing', more: 'High estrogen can make skin look its best; some people get a breakout as testosterone briefly rises.' },
    sleep: { word: 'Usually steady', more: 'Sleep is usually settled. Body temperature rises slightly just after ovulation.' },
    appetite: { word: 'Can dip', more: 'Some research shows appetite dips slightly around ovulation.' },
    comfort: { word: 'Maybe a twinge', more: 'A one-sided ache (mittelschmerz) and clear, stretchy mucus are common signs around ovulation.' },
  },
  luteal: {
    energy: { word: 'Easing off', more: 'Progesterone has a calming effect, so energy may dip, especially in the last few days.' },
    focus: { word: 'Can drift', more: 'Some people find focus harder in the days before their period.' },
    mood: { word: 'More sensitive', more: 'Falling hormones before a period can bring irritability or low mood for some people (PMS).' },
    skin: { word: 'Breakouts common', more: 'Oil production can rise late in this phase, so breakouts are common before a period.' },
    sleep: { word: 'Can be lighter', more: 'A higher body temperature and falling progesterone can make sleep lighter before a period.' },
    appetite: { word: 'Often bigger', more: 'Your body uses slightly more energy now, and cravings are common.' },
    comfort: { word: 'Bloating common', more: 'Bloating and tender breasts are common as progesterone peaks and then falls.' },
  },
};
