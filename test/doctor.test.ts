import assert from 'node:assert/strict';
import { buildReport, reportHTML, reportText } from '../src/engine/doctor';
import { DEFAULT_DATA, AppData } from '../src/state/types';
import { addDays } from '../src/engine/dates';

const today = '2026-12-19';
const starts = ['2026-06-01', '2026-06-29', '2026-07-27', '2026-08-24', '2026-09-21', '2026-10-19', '2026-11-16', '2026-12-14'];
const logs: AppData['logs'] = {};
for (const s of starts) for (let i = 0; i < 5; i++) logs[addDays(s, i)] = { flow: i < 2 ? 4 : 2 };
for (const s of starts) { logs[s].symptoms = ['cramps']; logs[s].severity = { cramps: 3 }; logs[addDays(s, 1)].symptoms = ['cramps']; }
for (const s of starts.slice(1)) logs[addDays(s, -3)] = { symptoms: ['bloating'] };
logs['2026-12-14'].meds = ['ibuprofen'];
const data: AppData = { ...DEFAULT_DATA, onboarded: true, profile: { ...DEFAULT_DATA.profile, periodStarts: starts }, logs, settings: { ...DEFAULT_DATA.settings, conditions: ['endo'] } };

const r = buildReport(data, today, 0);
assert.equal(r.summary.n, 7);
assert.equal(r.heavyDays, 16);
assert.equal(r.conditions[0], 'Endometriosis');
assert.deepEqual(r.meds, ['ibuprofen']);
const cramps = r.symptoms.find((x) => x.label === 'Cramps')!;
assert.equal(cramps.worst, 'Severe'); assert.equal(cramps.phase, 'menstrual');
assert.ok(r.questions.some((q) => q.includes('iron')));
assert.ok(r.questions.some((q) => q.includes('severe period pain')));
assert.ok(r.questions.some((q) => q.includes('bloating')));
const t = reportText(r);
assert.ok(t.includes('not a diagnosis') && t.includes('Cramps: 16 days, mostly during periods, up to severe'));
const h = reportHTML({ ...r, meds: ['<script>'] });
assert.ok(!h.includes('<script>') && h.includes('&lt;script&gt;'));

// Empty data: no invented numbers.
const e = buildReport({ ...DEFAULT_DATA, onboarded: true }, today, 6);
assert.equal(e.summary.n, 0); assert.equal(e.symptoms.length, 0);
assert.ok(!reportText(e).includes('Average cycle'));
console.log('doctor tests passed');
