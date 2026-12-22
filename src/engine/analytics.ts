import { AppData, DayLog, moodsOf } from '../state/types';
import { effectiveParams } from './predict';
import { normalizeParams, phaseOf, PhaseId } from './cycle';
import { addDays, diffDays } from './dates';

// Patterns from your own logs, for Insights. Nothing here is shown until there is enough data,
// and every result says how much data it rests on.

export const PHASES: PhaseId[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export interface Cycle { start: string; length: number; periodDays: number | null }

/** Months back from today; 0 = all time. */
export function rangeStart(today: string, months: number): string {
  if (!months) return '0000-01-01';
  const [y, m, d] = today.split('-').map(Number);
  const dt = new Date(y, m - 1 - months, d, 12);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

/** Finished cycles (start to the next start) that began in the range. */
export function cycles(data: AppData, today: string, months: number): Cycle[] {
  const from = rangeStart(today, months);
  const s = [...new Set(data.profile.periodStarts)].filter((x) => x <= today).sort();
  const out: Cycle[] = [];
  for (let i = 0; i + 1 < s.length; i++) {
    const length = diffDays(s[i + 1], s[i]);
    if (s[i] < from || length < 15 || length > 90) continue;
    out.push({ start: s[i], length, periodDays: periodLength(data.logs, s[i], length) ?? data.profile.periodDays?.[s[i]] ?? null });
  }
  return out;
}

/** Days of bleeding logged from a start (spotting at the end counts); null if no flow was logged. */
function periodLength(logs: Record<string, DayLog>, start: string, max: number): number | null {
  if (!((logs[start]?.flow ?? 0) >= 1)) return null;
  let n = 0;
  while (n < Math.min(max, 14) && (logs[addDays(start, n)]?.flow ?? 0) >= 1) n++;
  return n;
}

export function cycleSummary(cs: Cycle[]) {
  const L = cs.map((c) => c.length);
  const n = L.length;
  const mean = n ? L.reduce((a, b) => a + b, 0) / n : 0;
  const sd = n > 1 ? Math.sqrt(L.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0;
  const periods = cs.map((c) => c.periodDays).filter((x): x is number => x != null);
  const periodMean = periods.length ? periods.reduce((a, b) => a + b, 0) / periods.length : null;
  const regularity = n < 3 ? null : sd <= 2 ? 'Very regular' : sd <= 4 ? 'Fairly regular' : 'Variable';
  return { n, mean, sd, min: n ? Math.min(...L) : 0, max: n ? Math.max(...L) : 0, periodMean, periodN: periods.length, regularity, outside: L.filter((l) => l < 21 || l > 35).length };
}

/** Where a logged date falls: its phase, and days before the next period (when that is known). */
export function placeDay(data: AppData, date: string): { phase: PhaseId; beforeNext: number | null } | null {
  const s = [...data.profile.periodStarts].sort();
  const prev = s.filter((x) => x <= date).pop();
  if (!prev) return null;
  const next = s.find((x) => x > date);
  const base = effectiveParams(data.profile);
  const len = next ? diffDays(next, prev) : base.cycleLength;
  const p = len >= 15 && len <= 90 ? normalizeParams({ cycleLength: Math.min(45, len), periodLength: base.periodLength }) : base;
  const cd = diffDays(date, prev) + 1;
  // In long cycles the extra days are in the follicular phase; count luteal days back from the next period.
  const dayForPhase = next && len > p.cycleLength ? Math.max(1, p.cycleLength - (len - cd)) : Math.min(cd, p.cycleLength);
  return { phase: cd <= p.periodLength ? 'menstrual' : phaseOf(dayForPhase, p), beforeNext: next ? diffDays(next, date) : null };
}

export interface SymptomStat { id: string; days: number; byPhase: Record<PhaseId, number>; topPhase: PhaseId | null; severity: [number, number, number]; beforeNext: number | null }

export function symptomStats(data: AppData, today: string, months: number) {
  const from = rangeStart(today, months);
  const map = new Map<string, SymptomStat>();
  const before = new Map<string, number[]>();
  let logged = 0;
  for (const [date, log] of Object.entries(data.logs)) {
    if (date < from || date > today) continue;
    if (log.symptoms?.length || log.noSymptoms) logged++;
    const where = placeDay(data, date);
    for (const id of log.symptoms ?? []) {
      const e = map.get(id) ?? { id, days: 0, byPhase: { menstrual: 0, follicular: 0, ovulation: 0, luteal: 0 }, topPhase: null, severity: [0, 0, 0] as [number, number, number], beforeNext: null };
      e.days++;
      if (where) e.byPhase[where.phase]++;
      const sv = log.severity?.[id]; if (sv && sv >= 1 && sv <= 3) e.severity[sv - 1]++;
      if (where?.beforeNext != null && where.phase !== 'menstrual') before.set(id, [...(before.get(id) ?? []), where.beforeNext]);
      map.set(id, e);
    }
  }
  for (const e of map.values()) {
    const [p, k] = (Object.entries(e.byPhase) as [PhaseId, number][]).sort((a, b) => b[1] - a[1])[0];
    e.topPhase = e.days >= 3 && k / e.days >= 0.5 ? p : null; // only call it a pattern when it clearly leans one way
    const b = (before.get(e.id) ?? []).sort((x, y) => x - y);
    e.beforeNext = b.length >= 3 ? b[b.length >> 1] : null;
  }
  return { logged, list: [...map.values()].sort((a, b) => b.days - a.days) };
}

export interface PhaseTrend { phase: PhaseId; n: number; avg: number | null }
function byPhase(data: AppData, today: string, months: number, pick: (l: DayLog) => number | undefined): PhaseTrend[] {
  const from = rangeStart(today, months);
  const acc: Record<PhaseId, number[]> = { menstrual: [], follicular: [], ovulation: [], luteal: [] };
  for (const [date, log] of Object.entries(data.logs)) {
    if (date < from || date > today) continue;
    const v = pick(log); if (v == null) continue;
    const w = placeDay(data, date); if (w) acc[w.phase].push(v);
  }
  return PHASES.map((phase) => ({ phase, n: acc[phase].length, avg: acc[phase].length ? acc[phase].reduce((a, b) => a + b, 0) / acc[phase].length : null }));
}

export function trends(data: AppData, today: string, months: number) {
  const from = rangeStart(today, months);
  const moods: Record<PhaseId, Record<string, number>> = { menstrual: {}, follicular: {}, ovulation: {}, luteal: {} };
  const days: Record<PhaseId, number> = { menstrual: 0, follicular: 0, ovulation: 0, luteal: 0 };
  let moodN = 0;
  for (const [date, log] of Object.entries(data.logs)) {
    const ms = moodsOf(log);
    if (date < from || date > today || !ms.length) continue;
    const w = placeDay(data, date); if (!w) continue;
    for (const m of ms) moods[w.phase][m] = (moods[w.phase][m] ?? 0) + 1;
    days[w.phase]++; moodN++;
  }
  const topMood = PHASES.map((phase) => {
    const e = Object.entries(moods[phase]).sort((a, b) => b[1] - a[1]);
    const n = days[phase]; // days with a mood logged; a day can hold several moods
    return { phase, n, mood: n >= 3 ? e[0][0] : null, share: n ? e[0][1] / n : 0 };
  });
  const cs = cycles(data, today, months);
  const flow = cs.map((c) => {
    const v = [0, 1, 2].map((i) => data.logs[addDays(c.start, i)]?.flow ?? 0).filter((x) => x > 0);
    return { start: c.start, peak: v.length ? Math.max(...v) : null };
  }).filter((x) => x.peak != null) as { start: string; peak: number }[];
  return {
    energy: byPhase(data, today, months, (l) => l.energy),
    sleep: byPhase(data, today, months, (l) => l.sleep),
    hours: byPhase(data, today, months, (l) => l.sleepHours),
    moods: topMood, moodN, flow,
  };
}

/** Minimum data before a trend is shown. */
export const ENOUGH = { phaseDays: 3, cycles: 2 };
