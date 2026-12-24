import { Prediction } from './predict';
import { diffDays } from './dates';

/** When Home should ask about bleeding today: around the expected date, or during a period. */
export function watchMode(pr: Prediction, today: string, periodLength: number): 'due' | 'period' | null {
  if (!pr.lastStart || pr.cycleDay == null) return null;
  if (pr.cycleDay <= periodLength + 2) return 'period';
  if (pr.expected && diffDays(pr.expected, today) <= 3 && pr.cycleDay > periodLength + 7) return 'due';
  return null;
}
