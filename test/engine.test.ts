import assert from 'node:assert/strict';
import { gardenState, ovulationDay, normalizeParams, DEFAULT_PARAMS } from '../src/engine/cycle';
import { predict, cycleStats } from '../src/engine/predict';

const p = DEFAULT_PARAMS;
assert.equal(ovulationDay(p), 14);
// Phases on the standard 28-day cycle
assert.equal(gardenState(1, p).phase, 'menstrual');
assert.equal(gardenState(5, p).phase, 'menstrual');
assert.equal(gardenState(8, p).phase, 'follicular');
assert.equal(gardenState(14, p).phase, 'ovulation');
assert.equal(gardenState(20, p).phase, 'luteal');
// Hormone shapes
const h = (d: number) => gardenState(d, p).hormones;
assert.ok(h(13).estrogen > h(3).estrogen, 'estrogen peaks pre-ovulation');
assert.ok(h(21).progesterone > 0.85, 'progesterone high mid-luteal');
assert.ok(h(27).progesterone < h(21).progesterone, 'progesterone falls before menses');
assert.ok(h(13.2).lh > 0.8 && h(6).lh < 0.3, 'LH surge ~ovulation');
assert.ok(h(8).progesterone < 0.1, 'progesterone low in follicular');
// Endometrium ranges
const e = (d: number) => gardenState(d, p).endometriumMm;
assert.ok(e(2) <= 4.5 && e(2) >= 1, 'menses thin');
assert.ok(e(21) >= 10 && e(21) <= 15, 'luteal thick');
assert.ok(e(28) < e(21), 'lining breaks down');
// Follicle
assert.ok(gardenState(5, p).follicle.follicleMm >= 6);
assert.ok(gardenState(13, p).follicle.follicleMm >= 18 && gardenState(13, p).follicle.follicleMm <= 24);
assert.ok(gardenState(16, p).follicle.ruptured && gardenState(16, p).follicle.corpusLuteumMm > 0);
// Mucus
assert.equal(gardenState(14, p).mucus.stage, 'eggwhite');
assert.equal(gardenState(20, p).mucus.stage, 'thick');
// Determinism & other lengths
assert.deepEqual(gardenState(10.5, p), gardenState(10.5, p));
const long = normalizeParams({ cycleLength: 35 });
assert.equal(ovulationDay(long), 21);
assert.equal(gardenState(21, long).phase, 'ovulation');
for (const len of [21, 24, 28, 32, 40, 45]) for (let d = 1; d <= len; d += 0.5) {
  const g = gardenState(d, { cycleLength: len });
  for (const v of Object.values(g.hormones)) assert.ok(v >= 0 && v <= 1);
  assert.ok(g.endometriumMm >= 1 && g.endometriumMm <= 15);
}
// Predictions
const starts = ['2026-09-01', '2026-09-29', '2026-10-27', '2026-11-24'];
const prof = { periodStarts: starts, typicalCycle: null, typicalPeriod: 5, irregular: false };
assert.equal(cycleStats(starts).mean, 28);
const pr = predict(prof, '2026-12-10');
assert.equal(pr.expected, '2026-12-22');
assert.equal(pr.pastWindowDays, 0);
assert.ok(predict(prof, '2027-01-05').pastWindowDays > 0);
assert.equal(predict({ ...prof, periodStarts: [] }, '2026-12-10').expected, null);
console.log('engine tests passed');
