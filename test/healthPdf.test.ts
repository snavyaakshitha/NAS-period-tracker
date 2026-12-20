import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { itemsToLines, parseCycleSummary, readCycleSummaryPdf, summaryFromPeriods } from '../src/import/healthPdf';
import { applyHistory } from '../src/import/applyHistory';
import { cycles, cycleSummary } from '../src/engine/analytics';
import { DEFAULT_DATA } from '../src/state/types';
import { flowLevel, HealthScanner, learnFromHistory, summarizeHealth } from '../src/import/appleHealth';

// ---------- Flow values, old and new names ----------
assert.equal(flowLevel('HKCategoryValueMenstrualFlowLight'), 2);
assert.equal(flowLevel('HKCategoryValueVaginalBleedingHeavy'), 4);
assert.equal(flowLevel('HKCategoryValueVaginalBleedingUnspecified'), 3);
assert.equal(flowLevel('HKCategoryValueVaginalBleedingNone'), null);
assert.equal(flowLevel('HKCategoryValueMenstrualFlowNone'), null);

// An iOS 18+ export, which names flow values "VaginalBleeding".
const sc = new HealthScanner();
const r = (d: string, v: string, start: number) => `<Record type="HKCategoryTypeIdentifierMenstrualFlow" sourceName="Health" startDate="${d} 00:00:00 -0500" endDate="${d} 00:00:00 -0500" value="HKCategoryValueVaginalBleeding${v}">\n <MetadataEntry key="HKMenstrualCycleStart" value="${start}"/>\n</Record>\n`;
sc.push(r('2026-10-25', 'Light', 1) + r('2026-10-26', 'Medium', 0) + r('2026-10-27', 'None', 0) + r('2026-11-23', 'Heavy', 1));
sc.end();
const xs = summarizeHealth(sc.records);
assert.deepEqual(xs.starts, ['2026-10-25', '2026-11-23']);
assert.equal(xs.logs['2026-11-23'].flow, 4);

// ---------- Table text as Health prints it ----------
const lines = [
  'Sample Person', 'Date of Birth: Jan 1, 1999 (Age: 27)', 'Cycle Summary', 'Last Menstrual Period Nov 20, 2026',
  'Cycle History', 'YEAR CYCLE DURATION CYCLE LENGTH PERIOD LENGTH',
  '2026 Started Nov 20 26 days 5 days',
  'Oct 21 – Nov 19 30 days 5 days',
  'Jan 5 – Feb 1 28 days 4 days',
  '2025 Dec 6 – Jan 4 30 days 4 days',
  'Nov 7 – Dec 5 29 days 5 days',
  'Started November 20, 2026',
];
const p = parseCycleSummary(lines, '2026-12-16');
assert.deepEqual(p.map((x) => x.start), ['2025-11-07', '2025-12-06', '2026-01-05', '2026-10-21', '2026-11-20']);
assert.deepEqual(p.map((x) => x.days), [5, 4, 4, 5, 5]);

// Year column naming the end year ("2026" on a Dec–Jan row) still gives the right start year.
const q = parseCycleSummary(['2026 Jan 3 – Jan 30 28 days 4 days', '2026 Dec 6 – Jan 2 28 days 4 days'], '2026-12-16');
assert.deepEqual(q.map((x) => x.start), ['2025-12-06', '2026-01-03']);
// Day-first dates and hyphens.
assert.deepEqual(parseCycleSummary(['2026 3 Jan - 30 Jan 28 days 4 days'], '2026-12-16').map((x) => x.start), ['2026-01-03']);
// Nothing in other text counts as a period.
assert.equal(parseCycleSummary(['Statistics are based on your last year of data. You’ve logged 8 complete cycles from Apr 3, 2026 to today.'], '2026-12-16').length, 0);

const s = summaryFromPeriods(p);
assert.equal(s.typicalPeriod, 5);
assert.deepEqual(s.logs, {});
assert.ok(learnFromHistory(s).cycle);
// Period lengths from the PDF reach Insights.
const applied = applyHistory(DEFAULT_DATA, s).data;
assert.equal(applied.profile.periodDays?.['2026-10-21'], 5);
const sum2 = cycleSummary(cycles(applied, '2026-12-16', 0));
assert.equal(sum2.periodN, 3); // the 9-month gap is not a cycle
assert.ok(sum2.periodMean && sum2.periodMean > 4 && sum2.periodMean < 5);

// ---------- Text pieces into lines ----------
assert.deepEqual(itemsToLines([
  { str: '29 days', x: 300, y: 500, w: 40 }, { str: 'Oct 25 – Nov 22', x: 150, y: 500.5, w: 90 }, { str: 'Header', x: 10, y: 600, w: 50 },
]), ['Header', 'Oct 25 – Nov 22 29 days']);

// ---------- A real PDF through PDF.js ----------
(async () => {
  const lib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = new Blob([readFileSync('test/fixtures/cycle-summary-sample.pdf')]);
  const sum = await readCycleSummaryPdf(pdf, lib, '2026-12-16');
  assert.equal(sum.starts.length, 14);
  assert.equal(sum.starts[0], '2025-11-07');
  assert.equal(sum.starts[13], '2026-11-20');
  assert.equal(sum.typicalPeriod, 4);
  const l = learnFromHistory(sum);
  assert.equal(l.cycle?.mean, 29);
  console.log('healthPdf tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
