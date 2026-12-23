import { AppData, CareTry, DayLog } from '../state/types';
import { CARE, CareId, CareTopic, PHASE_FIRST, Tip, careById } from '../content/care';
import { PhaseId } from './cycle';
import { placeDay } from './analytics';
import { addDays, diffDays } from './dates';

export interface DatedTry extends CareTry { date: string; index: number }

/** Every try the user has recorded, oldest first. */
export function allTries(data: AppData): DatedTry[] {
  const out: DatedTry[] = [];
  for (const date of Object.keys(data.logs).sort()) {
    (data.logs[date].tries ?? []).forEach((t, index) => out.push({ ...t, date, index }));
  }
  return out;
}

/** Does this log mention the topic (its own symptom, a related one, or a matching mood)? */
export function logHasTopic(log: DayLog | undefined, topic: CareTopic): boolean {
  if (!log) return false;
  const ids = [topic.logs, ...topic.also];
  return (log.symptoms ?? []).some((s) => ids.includes(s)) || (log.moods ?? (log.mood ? [log.mood] : [])).some((m) => ids.includes(m));
}

/**
 * Topic chips in the order to show them: the ones this user logged most in this phase
 * (last ~4 months) first, then the phase's usual ones, then the rest.
 */
export function topicOrder(data: AppData, phase: PhaseId, today: string): CareId[] {
  const from = addDays(today, -120);
  const count: Record<string, number> = {};
  for (const [date, log] of Object.entries(data.logs)) {
    if (date < from || date >= today) continue;
    if (placeDay(data, date)?.phase !== phase) continue;
    for (const t of CARE) if (logHasTopic(log, t)) count[t.id] = (count[t.id] ?? 0) + 1;
  }
  const base = [...PHASE_FIRST[phase], ...CARE.map((t) => t.id).filter((id) => !PHASE_FIRST[phase].includes(id))];
  const mine = base.filter((id) => (count[id] ?? 0) >= 2).sort((a, b) => count[b] - count[a]);
  return [...mine, ...base.filter((id) => !mine.includes(id))];
}

/** What a tip has done for this user: better / tried (with an answer). */
export function tipRecord(data: AppData, topic: string, tip: string) {
  const t = allTries(data).filter((x) => x.topic === topic && x.tip === tip && x.result);
  return { better: t.filter((x) => x.result === 'better').length, worse: t.filter((x) => x.result === 'worse').length, answered: t.length };
}

/** Tips for a topic, best first for this user. Tips that helped rise; ones that didn't sink. */
export function rankedTips(data: AppData, topicId: string): Tip[] {
  const topic = careById(topicId); if (!topic) return [];
  const pcos = data.settings.conditions.includes('pcos');
  const tips = topic.tips.filter((t) => !t.onlyIf || (t.onlyIf === 'pcos' && pcos));
  const score = (t: Tip) => {
    const r = tipRecord(data, topicId, t.id);
    if (!r.answered) return 0;
    return (r.better - r.worse) / r.answered + (r.better ? 0.5 : 0) - (r.answered - r.better >= 2 && !r.better ? 1 : 0);
  };
  return tips.map((t, i) => ({ t, i, s: score(t) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.t);
}

/** The latest try from today or yesterday still waiting for "did it help?". */
export function pendingCheckIn(data: AppData, today: string): DatedTry | null {
  const recent = allTries(data).filter((t) => !t.result && (t.date === today || t.date === addDays(today, -1)));
  return recent.length ? recent[recent.length - 1] : null;
}

/** A note from the user's past self: the most recent time something helped this topic, before today. */
export function pastNote(data: AppData, topicId: string, today: string): DatedTry | null {
  const hit = allTries(data).filter((t) => t.topic === topicId && t.result === 'better' && t.date < today);
  return hit.length ? hit[hit.length - 1] : null;
}

/** Cycle days (1-based, from the last period start) on which the user tried something. */
export function careDays(data: AppData, lastStart: string | null, today: string): number[] {
  if (!lastStart) return [];
  return Object.keys(data.logs)
    .filter((d) => d >= lastStart && d <= today && (data.logs[d].tries ?? []).length > 0)
    .map((d) => diffDays(d, lastStart) + 1);
}

/** For Insights: per topic, each tip the user answered, with how often it helped. */
export function playbook(data: AppData) {
  return CARE.map((topic) => ({
    topic,
    tips: topic.tips
      .map((tip) => ({ tip, ...tipRecord(data, topic.id, tip.id) }))
      .filter((x) => x.answered > 0)
      .sort((a, b) => b.better / b.answered - a.better / a.answered || b.answered - a.answered),
  })).filter((x) => x.tips.length > 0);
}

/** The care topic a logged symptom belongs to, if there are tips for it. */
export function topicForSymptom(id: string): CareTopic | undefined {
  return CARE.find((t) => t.logs === id || t.also.includes(id));
}

/** Every try from today or yesterday still waiting for "did it help?", oldest first. */
export function pendingCheckIns(data: AppData, today: string): DatedTry[] {
  return allTries(data).filter((t) => !t.result && (t.date === today || t.date === addDays(today, -1)));
}
