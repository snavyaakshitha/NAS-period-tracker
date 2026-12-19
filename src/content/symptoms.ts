import { PhaseId } from '../engine/cycle';

export type Flow = 0 | 1 | 2 | 3 | 4; // none, spotting, light, medium, heavy
export const FLOW_LABELS = ['None', 'Spotting', 'Light', 'Medium', 'Heavy'];

export const MOODS = [
  { id: 'sunny', label: 'Sunny', emoji: '☀️' },
  { id: 'calm', label: 'Calm', emoji: '🍃' },
  { id: 'cloudy', label: 'Cloudy', emoji: '☁️' },
  { id: 'stormy', label: 'Stormy', emoji: '⛈️' },
  { id: 'tender', label: 'Tender', emoji: '🌧️' },
  { id: 'sparkly', label: 'Sparkly', emoji: '✨' },
];

export const SYMPTOMS = [
  { id: 'cramps', label: 'Cramps' }, { id: 'bloating', label: 'Bloating' }, { id: 'headache', label: 'Headache' },
  { id: 'backache', label: 'Back ache' }, { id: 'breast', label: 'Sore breasts' }, { id: 'acne', label: 'Acne' },
  { id: 'nausea', label: 'Nausea' }, { id: 'tired', label: 'Tired' }, { id: 'irritable', label: 'Irritable' },
  { id: 'anxious', label: 'Anxious' }, { id: 'lowmood', label: 'Low mood' }, { id: 'twinge', label: 'Ovulation twinge' },
  { id: 'libido', label: 'High libido' }, { id: 'insomnia', label: 'Poor sleep' },
];

export const CRAVINGS = [
  { id: 'sweet', label: 'Sweet' }, { id: 'salty', label: 'Salty' }, { id: 'carbs', label: 'Carbs' }, { id: 'chocolate', label: 'Chocolate' }, { id: 'none', label: 'None' },
];

export const DISCHARGE = [
  { id: 'dry', label: 'Dry' }, { id: 'sticky', label: 'Sticky' }, { id: 'creamy', label: 'Creamy' },
  { id: 'eggwhite', label: 'Clear and stretchy' }, { id: 'thick', label: 'Thick' }, { id: 'unusual', label: 'Unusual smell or colour' },
];

export const MEDS = [
  { id: 'painrelief', label: 'Pain relief' }, { id: 'heat', label: 'Heat pad' }, { id: 'birthcontrol', label: 'Contraception' }, { id: 'supplement', label: 'Supplements' }, { id: 'other', label: 'Other medicine' },
];

/** Symptom ids that are especially common in each phase (for the "weather" overlay). */
export const PHASE_SYMPTOMS: Record<PhaseId, string[]> = {
  menstrual: ['cramps', 'tired', 'backache', 'headache', 'bloating'],
  follicular: ['libido'],
  ovulation: ['twinge', 'libido', 'breast'],
  luteal: ['bloating', 'breast', 'irritable', 'tired', 'acne', 'insomnia', 'lowmood'],
};

export const WEATHER_BY_PHASE: Record<PhaseId, { icon: string; label: string }[]> = {
  menstrual: [{ icon: '🌧️', label: 'Soft rain: cramps are common' }, { icon: '🫖', label: 'Cozy and slow' }, { icon: '💤', label: 'Low-battery day' }],
  follicular: [{ icon: '🌤️', label: 'Brightening up' }, { icon: '🌱', label: 'Fresh energy' }, { icon: '🧠', label: 'Clear focus' }],
  ovulation: [{ icon: '☀️', label: 'Sunny and social' }, { icon: '💧', label: 'Clear, stretchy mucus' }, { icon: '✨', label: 'Maybe a twinge' }],
  luteal: [{ icon: '☁️', label: 'Cloudy: bloating is common' }, { icon: '🍫', label: 'Cravings are common' }, { icon: '🌬️', label: 'Feelings may feel louder' }],
};
