import { GardenState, PhaseId } from '../engine/cycle';

// How Monthlies talks to you: what is happening, then why you might feel it. Plain, warm, never alarmist.
export interface DayVoice { happening: string; why: string; feelings: { id: string; label: string }[] }

const F = (ids: string[]) => ids.map((id) => ({ id, label: LABEL[id] }));
const LABEL: Record<string, string> = {
  good: 'Good', tired: 'Tired', cramps: 'Crampy', bloating: 'Bloated', irritable: 'Moody', lowmood: 'Low', cravings: 'Cravings',
  sunny: 'Energetic', libido: 'Frisky', twinge: 'A twinge', breast: 'Sore breasts', headache: 'Headache', anxious: 'Anxious',
};

export function dayVoice(g: GardenState, cycleLength: number): DayVoice {
  const d = Math.round(g.day), ov = g.ovulationDay;
  const toGo = cycleLength - d + 1;
  const p: PhaseId = g.phase;
  if (p === 'menstrual') return {
    happening: `Your lining is shedding, and estrogen and progesterone are at their lowest.`,
    why: `That's why you may feel tired, crampy, or just want to be cozy.`,
    feelings: F(['good', 'cramps', 'tired', 'headache', 'lowmood']),
  };
  if (p === 'follicular') return d < ov - 4 ? {
    happening: `Estrogen is starting to climb, and your lining is rebuilding.`,
    why: `That's why energy and mood often lift around now.`,
    feelings: F(['good', 'sunny', 'tired', 'anxious', 'bloating']),
  } : {
    happening: `Estrogen is rising fast and an egg is getting ready.`,
    why: `That's why you may feel more social, confident and energetic.`,
    feelings: F(['good', 'sunny', 'libido', 'tired', 'anxious']),
  };
  if (p === 'ovulation') return {
    happening: `Estrogen just peaked and LH is surging. An egg may be released in the next day or two.`,
    why: `You might notice clear, stretchy discharge or a small twinge on one side.`,
    feelings: F(['good', 'libido', 'twinge', 'bloating', 'breast']),
  };
  if (d < ov + 5) return {
    happening: `You've likely ovulated. The empty follicle now makes progesterone.`,
    why: `That's why you may feel calmer, sleepier, or hungrier than last week.`,
    feelings: F(['good', 'tired', 'cravings', 'bloating', 'breast']),
  };
  if (toGo > 4) return {
    happening: `Progesterone is at its peak, keeping your lining thick and soft.`,
    why: `That's why you may feel bloated, sleepy, or crave carbs.`,
    feelings: F(['good', 'bloating', 'tired', 'irritable', 'cravings']),
  };
  return {
    happening: `Progesterone and estrogen are dropping before your period.`,
    why: `That drop is why moods can swing and patience runs thin. It's chemistry, not you.`,
    feelings: F(['good', 'irritable', 'bloating', 'lowmood', 'cravings']),
  };
}

/** One-line reply after a check-in. */
export function checkInReply(id: string, p: PhaseId): string {
  const r: Record<string, string> = {
    good: 'Love that. Noted.',
    tired: p === 'luteal' ? 'Makes sense. Progesterone is a natural sedative.' : p === 'menstrual' ? 'Makes sense. Your hormones are at their lowest.' : 'Noted. Sleep and stress count too.',
    cramps: p === 'menstrual' ? 'Makes sense. Your uterus is contracting to shed the lining. Warmth helps many people.' : 'Noted. Cramps outside your period are worth tracking.',
    bloating: p === 'luteal' || p === 'menstrual' ? 'Makes sense. Progesterone slows digestion and you hold a bit more water.' : 'Noted. Food and stress play a part too.',
    irritable: p === 'luteal' ? 'Makes sense. Falling hormones affect serotonin. It passes.' : 'Noted. You are allowed to feel this.',
    lowmood: p === 'luteal' || p === 'menstrual' ? 'Makes sense with low hormones. Be gentle with yourself today.' : 'Noted. If it lasts, talking to someone helps.',
    cravings: p === 'luteal' ? 'Makes sense. Your body burns a little more energy now.' : 'Noted.',
    sunny: 'That is estrogen at work. Enjoy it.',
    libido: 'Very common near ovulation. Estrogen and testosterone peak.',
    twinge: 'Could be your ovary releasing the egg. Usually brief.',
    breast: 'Common after ovulation. Progesterone makes breast tissue sensitive.',
    headache: 'The estrogen drop can trigger headaches. Water and rest help.',
    anxious: 'Noted. Hormone shifts can make worries louder.',
  };
  return r[id] ?? 'Noted.';
}
