import { addDays, diffDays, formatShort, toISO } from './dates';
import { gardenState, normalizeParams, phaseOf } from './cycle';
import { phaseNotification } from '../content/explain';
import { AppData } from '../state/types';
import { effectiveParams, predict } from './predict';

/** Plan the next 28 days of phase-aware notifications. Pure so it can be unit tested. */
export interface PlannedNote { date: string; hour: number; title: string; body: string }

export function adjustHour(hour: number, qs: number, qe: number): number {
  const inQuiet = qs === qe ? false : qs < qe ? hour >= qs && hour < qe : hour >= qs || hour < qe;
  return inQuiet ? qe : hour;
}

export function planNotifications(data: AppData, today: string, days = 28): PlannedNote[] {
  const { profile, settings } = data;
  const pr = predict(profile, today);
  if (!pr.lastStart || !pr.expected) return [];
  const p = effectiveParams(profile);
  const hour = adjustHour(settings.notifyHour, settings.quietStart, settings.quietEnd);
  const out: PlannedNote[] = [];
  for (let i = 1; i <= days; i++) {
    const date = addDays(today, i);
    const since = diffDays(date, pr.lastStart);
    const day = (since % p.cycleLength) + 1;
    const g = gardenState(day, p);
    // Late-period nudge: the day after the window closes, if the period hasn't been logged.
    if (pr.windowEnd && date === addDays(pr.windowEnd, 1) && diffDays(date, today) > 0) {
      const n = phaseNotification(g, settings.neutralNotifications, { late: { range: `${formatShort(pr.windowStart!)} to ${formatShort(pr.windowEnd)}` } });
      out.push({ date, hour, ...n });
      continue;
    }
    // Quiet reminders: only on days where the phase changes or at key days, to avoid fatigue.
    const prevPhase = phaseOf(((since - 1 + p.cycleLength) % p.cycleLength) + 1, p);
    const key = g.phase !== prevPhase || day === g.ovulationDay || (g.phase === 'luteal' && day === g.ovulationDay + 6) || (g.phase === 'menstrual' && day === 1);
    if (!key) continue;
    out.push({ date, hour, ...phaseNotification(g, settings.neutralNotifications) });
  }
  void normalizeParams; void toISO;
  return out;
}

