import type { AppData, DayLog } from '../state/types';
import { diffDays } from '../engine/dates';

export interface History { starts: string[]; logs: Record<string, DayLog>; typicalPeriod: number | null; periods?: { start: string; days: number }[] }
export interface ApplyResult { data: AppData; added: number; replaced: number; days: number }

/**
 * Adds imported history to what's already in Monthlies.
 * - Period starts: added. An existing start within a week of an imported one is the same period:
 *   kept if you logged bleeding that day in Monthlies, otherwise it was a guess and the imported date replaces it.
 * - Days: anything you logged in Monthlies wins; imported symptoms are added to yours.
 * - Usual period length: taken from the history when it has one.
 */
export function applyHistory(d: AppData, h: History): ApplyResult {
  const own = [...d.profile.periodStarts];
  const starts = new Set(own);
  const removed = new Set(d.meta.removedStarts);
  const bled = (date: string) => (d.logs[date]?.flow ?? 0) >= 2;
  let added = 0, replaced = 0;
  for (const s of h.starts) {
    if (starts.has(s)) { removed.delete(s); continue; }
    const near = own.find((e) => starts.has(e) && Math.abs(diffDays(e, s)) <= 7);
    if (near && bled(near)) continue;
    if (near) { starts.delete(near); removed.add(near); replaced++; } else added++;
    starts.add(s); removed.delete(s);
  }

  const logs = { ...d.logs };
  let days = 0;
  for (const [date, imp] of Object.entries(h.logs)) {
    const mine = logs[date];
    const merged: DayLog = { ...imp };
    if (mine) for (const [k, v] of Object.entries(mine)) if (v !== undefined) (merged as any)[k] = v;
    if (mine?.symptoms && imp.symptoms) merged.symptoms = [...new Set([...mine.symptoms, ...imp.symptoms])];
    if (!mine || JSON.stringify(merged) !== JSON.stringify(mine)) { logs[date] = merged; days++; }
  }

  // How long each imported period lasted (the Health PDF gives this; flow days you logged still win in Insights).
  let periodDays: Record<string, number> | undefined;
  const lens = (h.periods ?? []).filter((p) => p.days >= 1 && p.days <= 15 && starts.has(p.start));
  if (lens.length) { periodDays = { ...(d.profile.periodDays ?? {}) }; for (const p of lens) periodDays[p.start] = p.days; }

  return {
    data: {
      ...d,
      meta: { ...d.meta, removedStarts: [...removed] },
      profile: { ...d.profile, periodStarts: [...starts].sort(), typicalPeriod: h.typicalPeriod ?? d.profile.typicalPeriod, ...(periodDays ? { periodDays } : {}) },
      logs,
    },
    added, replaced, days,
  };
}
