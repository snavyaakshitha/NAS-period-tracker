import { AppData } from '../state/types';
import { cycleStats, effectiveParams, predict, cycleDayFor } from './predict';
import { PhaseId, phaseOf } from './cycle';
import { diffDays } from './dates';
import { SYMPTOMS } from '../content/symptoms';

export interface SymptomByPhase { id: string; label: string; counts: Record<PhaseId, number>; total: number }

export function symptomsByPhase(data: AppData): SymptomByPhase[] {
  const params = effectiveParams(data.profile);
  const map: Record<string, SymptomByPhase> = {};
  for (const [date, log] of Object.entries(data.logs)) {
    const cd = cycleDayFor(date, data.profile);
    if (cd == null) continue;
    const phase = phaseOf(Math.min(cd, params.cycleLength), params);
    for (const id of log.symptoms ?? []) {
      const e = (map[id] ??= { id, label: SYMPTOMS.find((s) => s.id === id)?.label ?? id, counts: { menstrual: 0, follicular: 0, ovulation: 0, luteal: 0 }, total: 0 });
      e.counts[phase]++; e.total++;
    }
  }
  return Object.values(map).sort((a, b) => b.total - a.total);
}

export function insights(data: AppData, today: string) {
  const st = cycleStats(data.profile.periodStarts);
  const pr = predict(data.profile, today);
  const mean = st.mean;
  const lateCycles = st.lengths.filter((l) => l > Math.max(35, mean + 5)).length;
  const range = st.n ? [Math.min(...st.lengths), Math.max(...st.lengths)] : null;
  return { st, pr, lateCycles, range, bySym: symptomsByPhase(data) };
}

export function doctorSummary(data: AppData, today: string): string {
  const i = insights(data, today);
  const lines: string[] = [];
  lines.push('CYCLE SUMMARY FOR MY APPOINTMENT');
  lines.push('(Self-tracked. This is a list of questions and notes, not a diagnosis.)');
  lines.push('');
  lines.push(`Tracked cycles: ${i.st.n}`);
  if (i.st.n) {
    lines.push(`Average cycle length: ${i.st.mean.toFixed(1)} days (range ${i.range![0]} to ${i.range![1]}, variation about ${i.st.sd.toFixed(1)} days)`);
    lines.push(`Recent cycle lengths: ${i.st.lengths.slice(-8).join(', ')}`);
    if (i.lateCycles) lines.push(`Cycles longer than usual: ${i.lateCycles}`);
  }
  if (i.pr.lastStart) lines.push(`Last period start: ${i.pr.lastStart}${i.pr.daysSinceLastStart != null ? ` (${i.pr.daysSinceLastStart} days ago)` : ''}`);
  lines.push(`Typical period length: ${data.profile.typicalPeriod} days`);
  if (data.settings.conditions.length) lines.push(`Conditions I noted: ${data.settings.conditions.join(', ')}`);
  lines.push('');
  lines.push('Most logged symptoms:');
  for (const s of i.bySym.slice(0, 6)) {
    const top = (Object.entries(s.counts) as [PhaseId, number][]).sort((a, b) => b[1] - a[1])[0];
    lines.push(`- ${s.label}: ${s.total} days, most in the ${top[0]} phase`);
  }
  if (!i.bySym.length) lines.push('- (none logged yet)');
  lines.push('');
  lines.push('Questions I could ask:');
  [
    'Is my cycle length and period length within a healthy range for me?',
    'Should I have any tests (for example thyroid, iron, hormones) based on these patterns?',
    'Could anything I take or do (medicines, stress, sleep, exercise) be affecting my cycle?',
    'Are my period pain or heavy bleeding something to treat?',
    'What symptoms would mean I should come back sooner?',
  ].forEach((q) => lines.push(`- ${q}`));
  void diffDays;
  return lines.join('\n');
}

export function exportJSON(data: AppData): string {
  // Never export the PIN hashes.
  const clean = { ...data, settings: { ...data.settings, pinHash: null, decoyPinHash: null } };
  return JSON.stringify({ app: 'strawberry-matcha-tracker', version: 1, exportedAt: new Date().toISOString(), data: clean }, null, 2);
}
