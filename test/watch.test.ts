import assert from 'node:assert/strict';
import { predict } from '../src/engine/predict';
import { DEFAULT_DATA } from '../src/state/types';
import { watchMode } from '../src/engine/watch';
import { describe, hasEntry } from '../src/engine/history';

const profile = { ...DEFAULT_DATA.profile, periodStarts: ['2026-10-27', '2026-11-24'], typicalCycle: 28, typicalPeriod: 5 };
const at = (d: string) => watchMode(predict(profile, d), d, 5);
assert.equal(at('2026-11-25'), 'period');   // day 2
assert.equal(at('2026-12-10'), null);       // mid-cycle
assert.equal(at('2026-12-19'), 'due');      // 3 days before Dec 22
assert.equal(at('2026-12-24'), 'due');      // 2 days late: still asking
assert.ok(hasEntry({ flow: 0 }));
assert.equal(describe({ flow: 1 }, (x) => x)[0].text, 'Spotting');
assert.equal(describe({ flow: 0 }, (x) => x)[0].text, 'No bleeding');
console.log('watch tests passed');
