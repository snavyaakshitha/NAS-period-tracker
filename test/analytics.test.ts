import assert from 'node:assert/strict';
import { cycles, cycleSummary, placeDay, symptomStats, trends, rangeStart } from '../src/engine/analytics';
import { DEFAULT_DATA, AppData, moodsOf } from '../src/state/types';
import { addDays } from '../src/engine/dates';

const today = '2026-12-19';
const starts = ['2026-06-01', '2026-06-29', '2026-07-27', '2026-08-24', '2026-09-21', '2026-10-19', '2026-11-16', '2026-12-14'];
const logs: AppData['logs'] = {};
for (const s of starts) for (let i = 0; i < 5; i++) logs[addDays(s, i)] = { flow: i < 2 ? 3 : 2 };
// cramps on day 1-2 each cycle, bloating 3 days before each next start
for (const s of starts) { logs[s].symptoms = ['cramps']; logs[s].severity = { cramps: 2 }; logs[addDays(s, 1)].symptoms = ['cramps']; }
for (const s of starts.slice(1)) logs[addDays(s, -3)] = { symptoms: ['bloating'], mood: 'stormy', energy: 1 };
const data: AppData = { ...DEFAULT_DATA, onboarded: true, profile: { ...DEFAULT_DATA.profile, periodStarts: starts }, logs };

assert.equal(rangeStart(today, 3), '2026-09-19');
const cs = cycles(data, today, 0);
assert.equal(cs.length, 7);
assert.ok(cs.every((c) => c.length === 28 && c.periodDays === 5));
const sum = cycleSummary(cs);
assert.equal(sum.mean, 28); assert.equal(sum.regularity, 'Very regular'); assert.equal(sum.periodMean, 5);
assert.equal(cycles(data, today, 3).length, 3); // cycles starting since Sep 19: Sep 21, Oct 19, Nov 16

assert.equal(placeDay(data, '2026-06-01')!.phase, 'menstrual');
assert.equal(placeDay(data, '2026-06-26')!.phase, 'luteal');
assert.equal(placeDay(data, '2026-06-26')!.beforeNext, 3);

const ss = symptomStats(data, today, 0);
const cramps = ss.list.find((x) => x.id === 'cramps')!;
assert.equal(cramps.days, 16); assert.equal(cramps.topPhase, 'menstrual'); assert.equal(cramps.severity[1], 8);
const bloat = ss.list.find((x) => x.id === 'bloating')!;
assert.equal(bloat.topPhase, 'luteal'); assert.equal(bloat.beforeNext, 3);

const tr = trends(data, today, 0);
assert.equal(tr.moods.find((m) => m.phase === 'luteal')!.mood, 'stormy');
assert.equal(tr.energy.find((e) => e.phase === 'luteal')!.avg, 1);
assert.equal(tr.flow.length, 7);

// A long cycle: extra days count as follicular, luteal stays before the next period.
const long: AppData = { ...data, profile: { ...data.profile, periodStarts: ['2026-01-01', '2026-02-15'] }, logs: {} };
assert.equal(placeDay(long, '2026-01-20')!.phase, 'follicular');
assert.equal(placeDay(long, '2026-02-10')!.phase, 'luteal');
console.log('analytics tests passed');

// Several moods in one day: each counts, and the share is per logged day.
{
  const d2 = { ...data, logs: { ...data.logs } };
  for (const s of starts.slice(1)) d2.logs[addDays(s, -3)] = { moods: ['irritable', 'low'], energy: 1 };
  const t2 = trends(d2, today, 0).moods.find((m) => m.phase === 'luteal')!;
  assert.ok(t2.mood === 'irritable' || t2.mood === 'low');
  assert.equal(t2.share, 1); // every logged day had both moods
  assert.deepEqual(moodsOf({ mood: 'calm' }), ['calm']);
  assert.deepEqual(moodsOf({ moods: ['happy', 'calm'], mood: 'low' }), ['happy', 'calm']);
}
