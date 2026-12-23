import assert from 'node:assert/strict';
import { DEFAULT_DATA, AppData } from '../src/state/types';
import { addDays } from '../src/engine/dates';
import { careDays, pastNote, pendingCheckIn, playbook, rankedTips, topicOrder } from '../src/engine/care';
import { CARE } from '../src/content/care';

const today = '2026-12-20';
const starts = ['2026-09-01', '2026-09-29', '2026-10-27', '2026-11-24'];
const mk = (logs: AppData['logs'], conditions: string[] = []): AppData => ({ ...DEFAULT_DATA, onboarded: true, profile: { ...DEFAULT_DATA.profile, periodStarts: starts, typicalCycle: 28, typicalPeriod: 5 }, logs, settings: { ...DEFAULT_DATA.settings, conditions } });

// Every tip is sourced and labelled; no topic is empty.
for (const t of CARE) {
  assert.ok(t.tips.length >= 3, t.id);
  for (const tip of t.tips) { assert.ok(tip.sources.length > 0 && tip.sources.every((s) => s.url.startsWith('https://')), tip.id); assert.ok(!/cure/i.test(tip.title + tip.why), tip.id); }
}

// Default order follows the phase; the user's own luteal breakouts move acne first.
assert.equal(topicOrder(mk({}), 'menstrual', today)[0], 'cramps');
const acneLogs: AppData['logs'] = {};
for (const s of starts.slice(1)) { acneLogs[addDays(s, -4)] = { symptoms: ['acne'] }; acneLogs[addDays(s, -3)] = { symptoms: ['acne'] }; }
assert.equal(topicOrder(mk(acneLogs), 'luteal', today)[0], 'acne');

// Ranking: a tip that helped rises to the top; a tip that failed twice sinks.
const d = mk({
  '2026-11-24': { tries: [{ topic: 'cramps', tip: 'ginger', result: 'better', feel: 'Lighter' }] },
  '2026-11-25': { tries: [{ topic: 'cramps', tip: 'heat', result: 'worse' }] },
  '2026-11-26': { tries: [{ topic: 'cramps', tip: 'heat', result: 'same' }] },
  [addDays(today, -1)]: { tries: [{ topic: 'acne', tip: 'lowgi' }] },
});
const r = rankedTips(d, 'cramps').map((t) => t.id);
assert.equal(r[0], 'ginger');
assert.equal(r[r.length - 1], 'heat');

// Spearmint only appears with PCOS set.
assert.ok(!rankedTips(mk({}), 'acne').some((t) => t.id === 'spearmint'));
assert.ok(rankedTips(mk({}, ['pcos']), 'acne').some((t) => t.id === 'spearmint'));

// Check-in waits on yesterday's unanswered try; note from past self finds the ginger.
assert.equal(pendingCheckIn(d, today)?.tip, 'lowgi');
assert.equal(pendingCheckIn(d, addDays(today, 2)), null);
assert.equal(pastNote(d, 'cramps', today)?.feel, 'Lighter');
assert.deepEqual(careDays(d, '2026-11-24', '2026-11-30'), [1, 2, 3]);
assert.equal(playbook(d).find((p) => p.topic.id === 'cramps')!.tips[0].tip.id, 'ginger');

console.log('care tests passed');
import { pendingCheckIns, topicForSymptom } from '../src/engine/care';
assert.equal(topicForSymptom('backache')?.id, 'cramps');
assert.equal(topicForSymptom('nausea'), undefined);
{
  const two = mk({ [today]: { tries: [{ topic: 'cramps', tip: 'heat' }, { topic: 'acne', tip: 'lowgi', result: 'better' }, { topic: 'tired', tip: 'walk' }] } });
  assert.deepEqual(pendingCheckIns(two, today).map((t) => t.tip), ['heat', 'walk']);
}
console.log('care multi tests passed');
