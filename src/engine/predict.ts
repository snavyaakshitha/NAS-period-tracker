import { CycleParams, normalizeParams, clamp } from './cycle';
import { addDays, diffDays } from './dates';

export interface Profile {
  periodStarts: string[]; // ISO dates, ascending
  typicalCycle: number | null; // user supplied, null = not sure
  typicalPeriod: number;
  irregular: boolean;
  periodDays?: Record<string, number>; // period start → days it lasted, when known from an import
}

export interface CycleStats {
  lengths: number[];
  mean: number;
  sd: number;
  n: number;
}

export function cycleStats(starts: string[]): CycleStats {
  const s = [...new Set(starts)].sort();
  const raw: number[] = [];
  for (let i = 1; i < s.length; i++) {
    const len = diffDays(s[i], s[i - 1]);
    if (len >= 15 && len <= 90) raw.push(len);
  }
  // A gap far longer than usual most often means a period wasn't logged, not a real cycle.
  const sorted = [...raw].sort((a, b) => a - b);
  const med = sorted.length ? sorted[sorted.length >> 1] : 0;
  const lengths = raw.length >= 3 ? raw.filter((l) => l <= Math.max(med * 1.6, med + 12)) : raw;
  const n = lengths.length;
  const mean = n ? lengths.reduce((a, b) => a + b, 0) / n : 0;
  const sd = n > 1 ? Math.sqrt(lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0;
  return { lengths, mean, sd, n };
}

/** How many past starts to learn from: up to a year of cycles, so the newest pattern counts most. */
export const HISTORY_STARTS = 13;

/** Cycle length used to draw the garden: observed mean, else user's guess, else 28. */
export function effectiveParams(profile: Profile): CycleParams {
  const st = cycleStats([...profile.periodStarts].sort().slice(-HISTORY_STARTS));
  const len = st.n >= 2 ? st.mean : profile.typicalCycle ?? (st.n === 1 ? st.mean : 28);
  return normalizeParams({ cycleLength: Math.min(45, Math.round(len)), periodLength: profile.typicalPeriod });
}

export interface Prediction {
  lastStart: string | null;
  cycleDay: number | null; // 1-based; may exceed cycle length when late
  windowStart: string | null; // earliest likely next start
  windowEnd: string | null; // latest likely next start
  expected: string | null;
  confidence: 'low' | 'medium' | 'high';
  halfWidth: number; // days either side
  pastWindowDays: number; // >0 when today is after windowEnd
  daysSinceLastStart: number | null;
}

export function predict(profile: Profile, today: string): Prediction {
  const starts = [...profile.periodStarts].sort().filter((s) => s <= today);
  const lastStart = starts.length ? starts[starts.length - 1] : null;
  if (!lastStart) {
    return { lastStart: null, cycleDay: null, windowStart: null, windowEnd: null, expected: null, confidence: 'low', halfWidth: 0, pastWindowDays: 0, daysSinceLastStart: null };
  }
  const st = cycleStats(starts.slice(-HISTORY_STARTS));
  const base = st.n >= 2 ? st.mean : profile.typicalCycle ?? (st.n === 1 ? st.mean : 28);
  let half: number;
  let confidence: Prediction['confidence'];
  if (st.n >= 4 && st.sd <= 2) { half = Math.max(2, Math.ceil(st.sd * 1.5)); confidence = 'high'; }
  else if (st.n >= 2) { half = clamp(Math.ceil(st.sd * 1.5) + 1, 3, 10); confidence = st.sd <= 3 ? 'medium' : 'low'; }
  else { half = profile.typicalCycle ? 4 : 6; confidence = 'low'; }
  if (profile.irregular) { half = Math.max(half, 7); confidence = 'low'; }
  const expected = addDays(lastStart, Math.round(base));
  const windowStart = addDays(expected, -half);
  const windowEnd = addDays(expected, half);
  const daysSince = diffDays(today, lastStart);
  return {
    lastStart, cycleDay: daysSince + 1, windowStart, windowEnd, expected, confidence, halfWidth: half,
    pastWindowDays: Math.max(0, diffDays(today, windowEnd)), daysSinceLastStart: daysSince,
  };
}

/** Phase info for a given calendar date relative to the latest known start. */
export function cycleDayFor(date: string, profile: Profile): number | null {
  const starts = [...profile.periodStarts].sort().filter((s) => s <= date);
  if (!starts.length) return null;
  return diffDays(date, starts[starts.length - 1]) + 1;
}
