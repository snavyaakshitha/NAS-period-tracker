import { useStore } from '../state/store';
import { effectiveParams, predict } from '../engine/predict';
import { fertileWindow, ovulationDay } from '../engine/cycle';
import { addDays, todayISO } from '../engine/dates';

/** Everything the screens need to know about "now" in the cycle. */
export function useCycle() {
  const { data } = useStore();
  const today = todayISO();
  const pr = predict(data.profile, today);
  const params = effectiveParams(data.profile);
  const rawDay = pr.cycleDay; // may run past the cycle length when a period is late
  const day = rawDay == null ? null : Math.min(rawDay, params.cycleLength);
  const late = pr.pastWindowDays > 0;
  // Fertile window and ovulation (estimates) for this cycle, or the next one if this cycle's has passed.
  let fertile: [string, string] | null = null;
  let ovulation: string | null = null;
  if (pr.lastStart && !late) { // while a period is late there's no fair guess for the next window
    const [a, b] = fertileWindow(params);
    let base = pr.lastStart;
    if (addDays(base, b - 1) < today && pr.expected) base = pr.expected;
    fertile = [addDays(base, a - 1), addDays(base, b - 1)];
    ovulation = addDays(base, ovulationDay(params) - 1);
  }
  return { data, today, pr, params, rawDay, day, late, fertile, ovulation };
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
