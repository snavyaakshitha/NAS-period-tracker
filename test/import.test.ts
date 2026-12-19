import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { deflateSync, zipSync, strToU8 } from 'fflate';
import { HealthScanner, learnFromHistory, readHealthExport, summarizeHealth, HealthRecord } from '../src/import/appleHealth';
import { addDays } from '../src/engine/dates';
import { cycleStats } from '../src/engine/predict';
import { applyHistory } from '../src/import/applyHistory';
import { mergeData } from '../src/cloud/merge';
import { AppData, DEFAULT_DATA } from '../src/state/types';

// ---------- A realistic fake Health export ----------
const NL = '\n';
const head = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE HealthData [
<!-- HealthKit Export Version: 14 -->
<!ELEMENT HealthData (ExportDate,Me,(Record|Correlation|Workout|ActivitySummary)*)>
<!ATTLIST Record
  type          CDATA #REQUIRED
  value         CDATA #IMPLIED
>
]>
<HealthData locale="en_US">
 <ExportDate value="2026-12-18 10:00:00 -0800"/>
 <Me HKCharacteristicTypeIdentifierBiologicalSex="HKBiologicalSexFemale"/>
`;
const ts = (d: string, t = '00:00:00') => `${d} ${t} -0800`;
const rec = (type: string, date: string, value: string, meta: string[] = [], source = 'Health') =>
  meta.length
    ? ` <Record type="${type}" sourceName="${source}" sourceVersion="17.1" creationDate="${ts(date, '08:00:00')}" startDate="${ts(date)}" endDate="${ts(date, '23:59:59')}" value="${value}">${NL}${meta.map((m) => `  ${m}`).join(NL)}${NL} </Record>`
    : ` <Record type="${type}" sourceName="${source}" sourceVersion="17.1" creationDate="${ts(date, '08:00:00')}" startDate="${ts(date)}" endDate="${ts(date, '23:59:59')}" value="${value}"/>`;
const noise = (date: string, i: number) =>
  ` <Record type="HKQuantityTypeIdentifierHeartRate" sourceName="Apple Watch" sourceVersion="10.1" device="&lt;&lt;HKDevice: 0x28&gt;, name:Apple Watch, manufacturer:Apple Inc., model:Watch&gt;" unit="count/min" creationDate="${ts(date, '09:00:00')}" startDate="${ts(date, '09:00:00')}" endDate="${ts(date, '09:00:00')}" value="${60 + (i % 40)}">${NL}  <MetadataEntry key="HKMetadataKeyHeartRateMotionContext" value="0"/>${NL} </Record>`;
const flowStart = ['<MetadataEntry key="HKMenstrualCycleStart" value="1"/>', '<MetadataEntry key="HKWasUserEntered" value="1"/>'];
const flowMore = ['<MetadataEntry key="HKMenstrualCycleStart" value="0"/>', '<MetadataEntry key="HKWasUserEntered" value="1"/>'];

// 13 tracked cycles plus one period that was never logged (a 57-day gap).
const lengths = [28, 29, 27, 30, 28, 57, 31, 28, 29, 27, 28, 30, 29];
const starts: string[] = ['2025-11-01'];
for (const l of lengths) starts.push(addDays(starts[starts.length - 1], l));
const lines: string[] = [];
let n = 0;
for (const s of starts) {
  const levels = ['HKCategoryValueMenstrualFlowMedium', 'HKCategoryValueMenstrualFlowHeavy', 'HKCategoryValueMenstrualFlowMedium', 'HKCategoryValueMenstrualFlowLight', 'HKCategoryValueMenstrualFlowUnspecified'];
  levels.forEach((v, i) => {
    const d = addDays(s, i);
    lines.push(noise(d, n++));
    lines.push(rec('HKCategoryTypeIdentifierMenstrualFlow', d, v, i === 0 ? flowStart : flowMore));
  });
  lines.push(rec('HKCategoryTypeIdentifierMenstrualFlow', addDays(s, 5), 'HKCategoryValueMenstrualFlowNone', flowMore)); // explicitly no flow
  lines.push(rec('HKCategoryTypeIdentifierAbdominalCramps', s, 'HKCategoryValueSeverityModerate'));
  lines.push(rec('HKCategoryTypeIdentifierAbdominalCramps', addDays(s, 1), 'HKCategoryValueSeverityMild'));
  lines.push(rec('HKCategoryTypeIdentifierHeadache', addDays(s, -3), 'HKCategoryValueSeverityMild'));
  lines.push(rec('HKCategoryTypeIdentifierBreastPain', addDays(s, -2), 'HKCategoryValueSeverityNotPresent')); // logged as "not present"
  lines.push(rec('HKCategoryTypeIdentifierCervicalMucusQuality', addDays(s, 13), 'HKCategoryValueCervicalMucusQualityEggWhite'));
  lines.push(rec('HKCategoryTypeIdentifierSexualActivity', addDays(s, 14), 'HKCategoryValueNotApplicable')); // must be ignored
  lines.push(noise(addDays(s, 10), n++));
}
// The same first day also written by another app, and one mid-cycle spotting day.
lines.push(rec('HKCategoryTypeIdentifierMenstrualFlow', starts[3], 'HKCategoryValueMenstrualFlowLight', flowStart, 'Flo'));
lines.push(rec('HKCategoryTypeIdentifierIntermenstrualBleeding', addDays(starts[2], 15), 'HKCategoryValueNotApplicable'));
const XML = head + lines.join(NL) + NL + '</HealthData>' + NL;

// ---------- Scanner: whole text, tiny random pieces, Windows line endings ----------
const scanAll = (text: string, sizes: () => number) => {
  const sc = new HealthScanner();
  for (let i = 0; i < text.length;) { const k = sizes(); sc.push(text.slice(i, i + k)); i += k; }
  sc.end();
  return sc.records;
};
const whole = scanAll(XML, () => XML.length);
let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const tiny = scanAll(XML, () => 1 + Math.floor(rnd() * 40));
const crlf = scanAll(XML.replace(/\n/g, '\r\n'), () => 997);
const key = (r: HealthRecord) => `${r.kind}|${r.date}|${r.value}|${r.cycleStart ? 1 : 0}`;
assert.deepEqual(tiny.map(key), whole.map(key), 'same records however the text is split');
assert.deepEqual(crlf.map(key), whole.map(key), 'Windows line endings');
assert.equal(whole.filter((r) => r.kind === 'flow' && r.cycleStart).length, starts.length + 1, 'every first day is flagged (one twice, from two apps)');
assert.ok(!whole.some((r) => r.value.includes('None')), 'explicit "no flow" is not a flow day');
assert.ok(!whole.some((r) => r.date === addDays(starts[0], -2) && r.kind === 'symptom'), '"not present" symptoms are skipped');

// ---------- Summary and what the app learns ----------
const sum = summarizeHealth(whole);
assert.deepEqual(sum.starts, starts, 'periods found exactly where they started');
assert.equal(sum.typicalPeriod, 5);
assert.equal(sum.logs[starts[0]].flow, 3);
assert.equal(sum.logs[addDays(starts[0], 1)].flow, 4);
assert.equal(sum.logs[addDays(starts[0], 3)].flow, 2);
assert.equal(sum.logs[starts[3]].flow, 3, 'two apps on one day: the heavier entry wins');
assert.equal(sum.logs[addDays(starts[2], 15)].flow, 1, 'spotting kept as spotting, not a period');
assert.deepEqual(sum.logs[starts[1]].symptoms, ['cramps']);
assert.equal(sum.logs[addDays(starts[1], 13)].discharge, 'eggwhite');
assert.equal(sum.counts.flowDays, starts.length * 5);

const learned = learnFromHistory(sum);
assert.equal(learned.periods, starts.length);
assert.equal(learned.periodDays, 5);
assert.ok(learned.cycle && learned.cycle.mean >= 28 && learned.cycle.mean <= 29, `typical cycle ~28-29, got ${learned.cycle?.mean}`);
assert.ok(learned.cycle!.high <= 31, 'the missed period (57 days) does not count as a cycle');
assert.ok(learned.patterns.some((p) => p.startsWith('Cramps, mostly in the first days')), JSON.stringify(learned.patterns));
assert.ok(learned.patterns.some((p) => p.startsWith('Headaches, mostly in the week before')), JSON.stringify(learned.patterns));
assert.equal(cycleStats(starts).lengths.includes(57), false, 'engine skips the unlogged-period gap too');

// ---------- Without Health's first-day marks, dry days split periods ----------
const unflagged = summarizeHealth(whole.map((r) => ({ ...r, cycleStart: false })));
assert.deepEqual(unflagged.starts, starts);

// ---------- Adding the history to what's already in Monthlies ----------
{
  const fresh = applyHistory(DEFAULT_DATA, sum);
  assert.deepEqual(fresh.data.profile.periodStarts, starts);
  assert.equal(fresh.added, starts.length);
  assert.equal(fresh.data.profile.typicalPeriod, 5);
  assert.equal(Object.keys(fresh.data.logs).length, fresh.days);

  const again = applyHistory(fresh.data, sum);
  assert.equal(again.added + again.replaced + again.days, 0, 'importing the same file twice changes nothing');
  assert.deepEqual(again.data, fresh.data);

  // Onboarding guess ("about 2 weeks ago") two days off the real start: Health's date replaces it.
  const last = starts[starts.length - 1];
  const guess = addDays(last, 2);
  const mine: AppData = {
    ...DEFAULT_DATA, onboarded: true,
    profile: { ...DEFAULT_DATA.profile, periodStarts: [guess, '2024-01-10'] },
    meta: { updatedAt: 5, removedStarts: [starts[4]] },
    logs: {
      '2024-01-10': { flow: 3 },
      [starts[2]]: { mood: 'calm', symptoms: ['bloating'], flow: 2 },
      [addDays(starts[1], 1)]: { flow: undefined, note: 'cleared by me' },
    },
  };
  const res = applyHistory(mine, sum);
  const ps = res.data.profile.periodStarts;
  assert.ok(ps.includes(last) && !ps.includes(guess), 'the guess is replaced by the real date');
  assert.ok(res.data.meta.removedStarts.includes(guess), 'the guess is marked removed so a backup copy cannot bring it back');
  assert.ok(ps.includes(starts[4]) && !res.data.meta.removedStarts.includes(starts[4]), 'an imported start you once deleted comes back when you import it');
  assert.ok(ps.includes('2024-01-10'), 'older Monthlies history is kept');
  assert.equal(res.replaced, 1);
  assert.equal(res.added, starts.length - 1);
  assert.equal(res.data.logs[starts[2]].flow, 2, 'what you logged in Monthlies wins');
  assert.equal(res.data.logs[starts[2]].mood, 'calm');
  assert.deepEqual(res.data.logs[starts[2]].symptoms, ['bloating', 'cramps'], 'symptoms from both are kept');
  assert.equal(res.data.logs[addDays(starts[1], 1)].flow, 4, 'an empty field you cleared does not hide the imported value');

  // A start you logged bleeding on in Monthlies is kept, even if Health says a day earlier.
  const logged: AppData = { ...DEFAULT_DATA, profile: { ...DEFAULT_DATA.profile, periodStarts: [guess] }, logs: { [guess]: { flow: 3 } } };
  const kept = applyHistory(logged, sum).data.profile.periodStarts;
  assert.ok(kept.includes(guess) && !kept.includes(last), 'your own logged start wins over the import');

  // The backup copy from before the import still has the guess; merging must not bring it back.
  const merged = mergeData({ ...res.data, meta: { ...res.data.meta, updatedAt: 10 } }, mine);
  assert.ok(!merged.profile.periodStarts.includes(guess));
  assert.ok(merged.profile.periodStarts.includes(last));
}

// ---------- Files: export.xml, export.zip (several kinds), and wrong files ----------
const expectSame = async (blob: Blob, label: string) => {
  let last = 0;
  const recs = await readHealthExport(blob, (f) => { assert.ok(f >= last - 1e-9, 'progress only goes forward'); last = f; });
  assert.deepEqual(recs.map(key), whole.map(key), label);
  assert.equal(last, 1, `${label}: progress reaches 100%`);
};

(async () => {
  await expectSame(new Blob([XML]), 'plain export.xml');

  // What Health makes: a folder with export.xml, export_cda.xml (ignored) and other files.
  const cda = '<ClinicalDocument>' + rec('HKCategoryTypeIdentifierMenstrualFlow', '2020-01-01', 'HKCategoryValueMenstrualFlowHeavy', flowStart) + '</ClinicalDocument>';
  const zipped = zipSync({
    'apple_health_export/export.xml': strToU8(XML),
    'apple_health_export/export_cda.xml': strToU8(cda),
    'apple_health_export/electrocardiograms/ecg_2025-01-01.csv': strToU8('Name,Value\n'),
  }, { level: 6 });
  await expectSame(new Blob([zipped]), 'export.zip');

  // A zip written as a stream (sizes after the data), like phones often make.
  const py = `import sys, zipfile
data = sys.stdin.buffer.read()
class Pipe:
    def __init__(s, f): s.f = f
    def write(s, b): return s.f.write(b)
    def flush(s): s.f.flush()
z = zipfile.ZipFile(Pipe(sys.stdout.buffer), 'w', zipfile.ZIP_DEFLATED)
with z.open('apple_health_export/export.xml', 'w') as w: w.write(data)
z.close()`;
  const streamed = execFileSync('python3', ['-c', py], { input: Buffer.from(XML), maxBuffer: 1 << 28 });
  assert.equal(streamed[6] & 8, 8, 'python wrote a streamed zip (data descriptor flag)');
  await expectSame(new Blob([streamed]), 'streamed zip');

  // ZIP64, as very large exports are written: 64-bit sizes and offsets in the directory.
  await expectSame(new Blob([zip64(strToU8(XML))]), 'ZIP64 zip');

  // Wrong files say what to do.
  await assert.rejects(readHealthExport(new Blob([zipSync({ 'photo.jpg': new Uint8Array([1, 2, 3]) })])), /no Apple Health export inside/);
  const notHealth = await readHealthExport(new Blob(['hello, not a health file']));
  assert.equal(notHealth.length, 0, 'a text file without Health records just finds nothing');
  const broken = new Uint8Array(zipped.slice(0, 2000)); // a zip cut short
  const partial = await readHealthExport(new Blob([broken])).catch((e) => e);
  assert.ok(Array.isArray(partial) || /couldn’t be read/.test(partial.message), 'a cut-off zip fails gently');

  console.log('import tests passed');
})().catch((e) => { console.error(e); process.exit(1); });

/** A minimal ZIP64 archive (one deflated file) with 0xFFFFFFFF placeholders, like >4 GB exports. */
function zip64(content: Uint8Array): Uint8Array {
  const name = strToU8('apple_health_export/export.xml');
  const data = deflateSync(content);
  const le = (bytes: number, v: number) => { const a = new Uint8Array(bytes); for (let i = 0; i < bytes; i++) a[i] = Math.floor(v / 2 ** (8 * i)) & 255; return a; };
  const cat = (...parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
  const crc = 0; // not checked by the reader
  const local = cat(le(4, 0x04034b50), le(2, 45), le(2, 0), le(2, 8), le(4, 0), le(4, crc), le(4, 0xffffffff), le(4, 0xffffffff), le(2, name.length), le(2, 20), name,
    le(2, 1), le(2, 16), le(8, content.length), le(8, data.length));
  const extra = cat(le(2, 1), le(2, 24), le(8, content.length), le(8, data.length), le(8, 0));
  const central = cat(le(4, 0x02014b50), le(2, 45), le(2, 45), le(2, 0), le(2, 8), le(4, 0), le(4, crc), le(4, 0xffffffff), le(4, 0xffffffff), le(2, name.length), le(2, extra.length), le(2, 0), le(2, 0), le(2, 0), le(4, 0), le(4, 0xffffffff), name, extra);
  const cdOffset = local.length + data.length;
  const eocd64 = cat(le(4, 0x06064b50), le(8, 44), le(2, 45), le(2, 45), le(4, 0), le(4, 0), le(8, 1), le(8, 1), le(8, central.length), le(8, cdOffset));
  const locator = cat(le(4, 0x07064b50), le(4, 0), le(8, cdOffset + central.length), le(4, 1));
  const eocd = cat(le(4, 0x06054b50), le(2, 0), le(2, 0), le(2, 0xffff), le(2, 0xffff), le(4, 0xffffffff), le(4, 0xffffffff), le(2, 0));
  return cat(local, data, central, eocd64, locator, eocd);
}

// ---------- Text from the "Monthlies Import" Shortcut ----------
{
  const { parseShortcutText, looksLikeShortcutText } = require('../src/import/shortcutText');
  const text = ['MONTHLIES-HEALTH', '2026-11-12|Medium', '2026-11-13|Heavy', '2026-11-14|Light', '2026-11-15|None',
    'Dec 10, 2026 at 12:00 AM|Unspecified', '11 Dec 2026|Light', '12/12/2026|3', 'garbage line', ''].join('\r\n');
  assert.ok(looksLikeShortcutText(text) && !looksLikeShortcutText('hello'));
  const recs = parseShortcutText(text);
  assert.deepEqual(recs.map((r: HealthRecord) => r.date), ['2026-11-12', '2026-11-13', '2026-11-14', '2026-12-10', '2026-12-11', '2026-12-12']);
  const s = summarizeHealth(recs);
  assert.deepEqual(s.starts, ['2026-11-12', '2026-12-10'], 'periods split by dry days without first-day marks');
  assert.equal(s.logs['2026-11-13'].flow, 4);
  console.log('shortcut text tests passed');
}
