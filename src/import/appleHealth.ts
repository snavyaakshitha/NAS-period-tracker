// Reads an Apple Health export (export.zip, or the export.xml inside it) on the device and keeps
// only cycle data: period days and flow, spotting, cervical mucus and cycle symptoms.
// Everything else in the file (heart rate, steps, workouts, ...) is skipped and never stored.
// Exports can be gigabytes, so the file is read in small pieces and never held in memory whole.
import { Inflate, Unzip, UnzipInflate } from 'fflate';
import { addDays, diffDays } from '../engine/dates';
import { cycleStats } from '../engine/predict';
import { SYMPTOMS } from '../content/symptoms';
import type { DayLog } from '../state/types';

export type HealthKind = 'flow' | 'spotting' | 'mucus' | 'symptom';
export interface HealthRecord { kind: HealthKind; date: string; value: string; cycleStart?: boolean }

const MARK = '<Record type="HKCategoryTypeIdentifier';
const FLOW = 'HKCategoryTypeIdentifierMenstrualFlow';
const SPOTTING = 'HKCategoryTypeIdentifierIntermenstrualBleeding';
const MUCUS = 'HKCategoryTypeIdentifierCervicalMucusQuality';

/** Apple Health symptom types → Monthlies symptom ids. */
export const SYMPTOM_MAP: Record<string, string> = {
  HKCategoryTypeIdentifierAbdominalCramps: 'cramps',
  HKCategoryTypeIdentifierPelvicPain: 'cramps',
  HKCategoryTypeIdentifierBloating: 'bloating',
  HKCategoryTypeIdentifierHeadache: 'headache',
  HKCategoryTypeIdentifierLowerBackPain: 'backache',
  HKCategoryTypeIdentifierBreastPain: 'breast',
  HKCategoryTypeIdentifierAcne: 'acne',
  HKCategoryTypeIdentifierNausea: 'nausea',
  HKCategoryTypeIdentifierVomiting: 'nausea',
  HKCategoryTypeIdentifierFatigue: 'tired',
  HKCategoryTypeIdentifierMoodChanges: 'irritable',
  HKCategoryTypeIdentifierSleepChanges: 'insomnia',
};
/** How patterns name each symptom, in the words Health used for it. */
const PATTERN_NAME: Record<string, string> = {
  cramps: 'Cramps', bloating: 'Bloating', headache: 'Headaches', backache: 'Lower back pain', breast: 'Breast tenderness',
  acne: 'Acne', nausea: 'Nausea', tired: 'Tiredness', irritable: 'Mood changes', insomnia: 'Sleep changes',
};
const NOT_PRESENT = new Set(['HKCategoryValueSeverityNotPresent', 'HKCategoryValuePresenceNotPresent']);
/** Monthlies flow scale: 1 spotting, 2 light, 3 medium, 4 heavy. "Unspecified" means flow without a level. */
const LEVEL: Record<string, number> = { light: 2, medium: 3, heavy: 4, unspecified: 3 };
/**
 * Flow level from Health's value name. iOS 18 renamed the values (HKCategoryValueMenstrualFlowLight became
 * HKCategoryValueVaginalBleedingLight), so only the last word is read. "None" means explicitly no flow.
 */
export function flowLevel(value: string): number | null {
  const word = /(Light|Medium|Heavy|Unspecified|None)$/i.exec(value)?.[1]?.toLowerCase();
  if (word === 'none') return null;
  if (word) return LEVEL[word];
  return /^\d$/.test(value) ? ([3, 2, 3, 4][+value - 1] ?? null) : 3; // numeric values from older exports; unknown names count as flow
}
const MUCUS_WORD: Record<string, string> = { dry: 'dry', sticky: 'sticky', creamy: 'creamy', watery: 'creamy', eggwhite: 'eggwhite' };
const mucusOf = (value: string) => MUCUS_WORD[/(Dry|Sticky|Creamy|Watery|EggWhite)$/i.exec(value)?.[1]?.toLowerCase() ?? ''];

function parseTag(tag: string): HealthRecord | null {
  const type = /type="([^"]+)"/.exec(tag)?.[1];
  const date = /startDate="(\d{4}-\d{2}-\d{2})/.exec(tag)?.[1];
  if (!type || !date) return null;
  const value = /\svalue="([^"]*)"/.exec(tag)?.[1] ?? '';
  if (type === FLOW) return flowLevel(value) ? { kind: 'flow', date, value } : null;
  if (type === SPOTTING) return { kind: 'spotting', date, value };
  if (type === MUCUS) return mucusOf(value) ? { kind: 'mucus', date, value: mucusOf(value) } : null;
  const sym = SYMPTOM_MAP[type];
  if (sym && !NOT_PRESENT.has(value)) return { kind: 'symptom', date, value: sym };
  return null;
}

/** Finds cycle records in export.xml text that arrives in pieces of any size. */
export class HealthScanner {
  records: HealthRecord[] = [];
  private carry = '';
  private open: HealthRecord | null = null; // a record whose metadata lines we are still reading

  push(text: string) {
    const s = this.carry + text;
    let pos = 0;
    for (;;) {
      if (this.open) {
        const end = s.indexOf('</Record>', pos);
        if (end < 0) { this.carry = s.slice(pos); if (this.carry.length > 1 << 20) { this.open = null; this.carry = ''; } return; }
        if (/key="HKMenstrualCycleStart" value="1"/.test(s.slice(pos, end))) this.open.cycleStart = true;
        this.open = null; pos = end + 9;
        continue;
      }
      const i = s.indexOf(MARK, pos);
      if (i < 0) break;
      const close = s.indexOf('>', i);
      if (close < 0) { this.carry = s.slice(i); return; }
      const tag = s.slice(i, close + 1);
      pos = close + 1;
      const rec = parseTag(tag);
      if (!rec) continue;
      this.records.push(rec);
      if (rec.kind === 'flow' && !tag.endsWith('/>')) this.open = rec;
    }
    // Keep just enough of the tail to catch a marker split across two pieces.
    this.carry = s.slice(Math.max(pos, s.length - MARK.length));
  }

  end() { this.carry = ''; this.open = null; }
}

// ---------- Reading the file ----------

type Progress = (fraction: number) => void;
const pause = () => new Promise((r) => setTimeout(r, 0));

async function forEachChunk(blob: Blob, onChunk: (c: Uint8Array) => void, onBytes?: (n: number) => void) {
  const reader = (blob as any).stream().getReader();
  let sinceYield = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(value); onBytes?.(value.length);
    sinceYield += value.length;
    if (sinceYield > 4 << 20) { sinceYield = 0; await pause(); } // let the progress bar redraw
  }
}

interface ZipEntry { name: string; method: number; compSize: number; localOffset: number }

const u16 = (v: DataView, o: number) => v.getUint16(o, true);
const u32 = (v: DataView, o: number) => v.getUint32(o, true);
const u64 = (v: DataView, o: number) => v.getUint32(o, true) + v.getUint32(o + 4, true) * 2 ** 32;
const bytes = async (blob: Blob, start: number, end: number) => new DataView(await blob.slice(start, end).arrayBuffer());

/** Lists a zip's files from its central directory (supports large ZIP64 exports). */
async function zipEntries(blob: Blob): Promise<ZipEntry[]> {
  const tailStart = Math.max(0, blob.size - (65535 + 22 + 20));
  const tail = await bytes(blob, tailStart, blob.size);
  let e = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) if (u32(tail, i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('not a zip');
  let count = u16(tail, e + 10), cdSize = u32(tail, e + 12), cdOffset = u32(tail, e + 16);
  if ((count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) && e >= 20 && u32(tail, e - 20) === 0x07064b50) {
    const z = await bytes(blob, u64(tail, e - 12), u64(tail, e - 12) + 56);
    if (u32(z, 0) !== 0x06064b50) throw new Error('bad zip64');
    count = u64(z, 32); cdSize = u64(z, 40); cdOffset = u64(z, 48);
  }
  const cd = await bytes(blob, cdOffset, cdOffset + cdSize);
  const dec = new TextDecoder();
  const out: ZipEntry[] = [];
  for (let p = 0, n = 0; n < count && p + 46 <= cd.byteLength; n++) {
    if (u32(cd, p) !== 0x02014b50) break;
    const method = u16(cd, p + 10);
    let compSize = u32(cd, p + 20);
    const uncomp = u32(cd, p + 24);
    const nameLen = u16(cd, p + 28), extraLen = u16(cd, p + 30), commentLen = u16(cd, p + 32);
    let localOffset = u32(cd, p + 42);
    const name = dec.decode(new Uint8Array(cd.buffer, cd.byteOffset + p + 46, nameLen));
    // ZIP64 extra field: the real sizes and offset when the 32-bit ones are maxed out.
    for (let x = p + 46 + nameLen; x + 4 <= p + 46 + nameLen + extraLen;) {
      const id = u16(cd, x), size = u16(cd, x + 2);
      if (id === 0x0001) {
        let q = x + 4;
        if (uncomp === 0xffffffff) q += 8;
        if (compSize === 0xffffffff) { compSize = u64(cd, q); q += 8; }
        if (localOffset === 0xffffffff) localOffset = u64(cd, q);
      }
      x += 4 + size;
    }
    out.push({ name, method, compSize, localOffset });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

const isHealthXml = (name: string) => /\.xml$/i.test(name) && !/cda/i.test(name) && !/(^|\/)(__MACOSX|\._)/.test(name);

async function readZip(blob: Blob, scanner: HealthScanner, progress: Progress) {
  const entries = (await zipEntries(blob)).filter((z) => isHealthXml(z.name));
  if (!entries.length) throw new Error('This zip has no Apple Health export inside. Choose the export.zip you saved from the Health app.');
  const total = entries.reduce((a, z) => a + z.compSize, 0) || 1;
  let done = 0;
  for (const z of entries) {
    const head = await bytes(blob, z.localOffset, z.localOffset + 30);
    if (u32(head, 0) !== 0x04034b50) throw new Error('bad local header');
    const start = z.localOffset + 30 + u16(head, 26) + u16(head, 28);
    const dec = new TextDecoder();
    const text = (d: Uint8Array, final: boolean) => scanner.push(dec.decode(d, { stream: !final }));
    if (z.method === 0) {
      await forEachChunk(blob.slice(start, start + z.compSize), (c) => text(c, false), (n) => progress((done += n) / total));
    } else if (z.method === 8) {
      const inf = new Inflate((d, final) => text(d, final));
      await forEachChunk(blob.slice(start, start + z.compSize), (c) => inf.push(c, false), (n) => progress((done += n) / total));
      inf.push(new Uint8Array(0), true);
    } else throw new Error('unsupported zip compression');
    scanner.end();
  }
}

/** Fallback for a zip whose directory can't be read (for example a partly copied file). */
async function readZipStreaming(blob: Blob, scanner: HealthScanner, progress: Progress) {
  const unzip = new Unzip();
  unzip.register(UnzipInflate);
  let failure: unknown = null;
  unzip.onfile = (f) => {
    if (!isHealthXml(f.name)) return;
    const dec = new TextDecoder();
    f.ondata = (err, d, final) => {
      if (err) { failure = err; return; }
      scanner.push(dec.decode(d, { stream: !final }));
      if (final) scanner.end();
    };
    f.start();
  };
  let read = 0;
  await forEachChunk(blob, (c) => unzip.push(c, false), (n) => progress((read += n) / (blob.size || 1)));
  unzip.push(new Uint8Array(0), true);
  if (failure) throw failure;
}

/** Reads export.zip or export.xml and returns the cycle records found in it. */
export async function readHealthExport(blob: Blob, onProgress?: Progress): Promise<HealthRecord[]> {
  const progress: Progress = (f) => onProgress?.(Math.min(1, f));
  const scanner = new HealthScanner();
  const sig = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
  const isZip = sig[0] === 0x50 && sig[1] === 0x4b && sig[2] === 3 && sig[3] === 4;
  try {
    if (isZip) {
      try { await readZip(blob, scanner, progress); }
      catch (e: any) {
        if (/no Apple Health export/.test(e?.message ?? '')) throw e;
        scanner.records = []; scanner.end();
        await readZipStreaming(blob, scanner, progress);
      }
    } else {
      const dec = new TextDecoder();
      let read = 0;
      await forEachChunk(blob, (c) => scanner.push(dec.decode(c, { stream: true })), (n) => progress((read += n) / (blob.size || 1)));
      scanner.push(dec.decode());
      scanner.end();
    }
  } catch (e: any) {
    if (/no Apple Health export/.test(e?.message ?? '')) throw e;
    throw new Error('This file couldn’t be read. In the Files app, tap export.zip to unzip it, then choose export.xml from the new folder.');
  }
  progress(1);
  return scanner.records;
}

// ---------- Turning records into history ----------

export interface ImportedPeriod { start: string; days: number }
export interface HealthSummary {
  periods: ImportedPeriod[];
  starts: string[];
  logs: Record<string, DayLog>;
  typicalPeriod: number | null;
  counts: { flowDays: number; spottingDays: number; symptomDays: number; mucusDays: number };
}

const median = (xs: number[]) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function summarizeHealth(records: HealthRecord[]): HealthSummary {
  const flow = new Map<string, number>();
  const flagged = new Set<string>();
  const spotting = new Set<string>();
  const symptoms = new Map<string, Set<string>>();
  const mucus = new Map<string, string>();
  for (const r of records) {
    if (r.kind === 'flow') { flow.set(r.date, Math.max(flow.get(r.date) ?? 0, flowLevel(r.value) ?? 3)); if (r.cycleStart) flagged.add(r.date); }
    else if (r.kind === 'spotting') spotting.add(r.date);
    else if (r.kind === 'mucus') mucus.set(r.date, r.value);
    else { const s = symptoms.get(r.date) ?? new Set<string>(); s.add(r.value); symptoms.set(r.date, s); }
  }

  // Group flow days into periods. Health marks each period's first day; without marks, 3+ dry days split periods.
  const days = [...flow.keys()].sort();
  const hasFlags = flagged.size > 0;
  const groups: { start: string; last: string }[] = [];
  for (const d of days) {
    const g = groups[groups.length - 1];
    const gap = g ? diffDays(d, g.last) : Infinity;
    const newPeriod = !g || (hasFlags ? (flagged.has(d) && gap > 1) || gap > 7 : gap > 3);
    if (newPeriod) groups.push({ start: d, last: d }); else g.last = d;
  }
  const periods = groups.map((g) => ({ start: g.start, days: Math.min(12, diffDays(g.last, g.start) + 1) }));

  const logs: Record<string, DayLog> = {};
  const at = (d: string) => (logs[d] ??= {});
  for (const [d, lvl] of flow) at(d).flow = lvl;
  for (const d of spotting) if (!flow.has(d)) at(d).flow = 1;
  for (const [d, s] of symptoms) at(d).symptoms = [...s];
  for (const [d, m] of mucus) at(d).discharge = m;

  const lens = periods.map((p) => p.days).filter((n) => n >= 2);
  return {
    periods,
    starts: periods.map((p) => p.start),
    logs,
    typicalPeriod: lens.length >= 2 ? Math.max(2, Math.min(10, Math.round(median(lens)))) : null,
    counts: { flowDays: flow.size, spottingDays: [...spotting].filter((d) => !flow.has(d)).length, symptomDays: symptoms.size, mucusDays: mucus.size },
  };
}

export interface Learned {
  periods: number;
  from: string | null;
  to: string | null;
  cycle: { mean: number; low: number; high: number; n: number } | null;
  periodDays: number | null;
  patterns: string[]; // plain sentences, e.g. "Cramps, mostly in the first days of your period"
}

/** What the history says, in words: typical cycle, period length and when symptoms tend to show up. */
export function learnFromHistory(s: HealthSummary): Learned {
  const starts = s.starts;
  const st = cycleStats(starts.slice(-13));
  const recent = st.lengths.slice(-12);
  const sorted = [...recent].sort((a, b) => a - b);
  const pick = (q: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))))];
  const cycle = recent.length >= 2 ? { mean: Math.round(st.mean), low: pick(0.1), high: pick(0.9), n: recent.length } : null;

  // Where in the cycle does each symptom tend to happen?
  const buckets = new Map<string, Record<'period' | 'before' | 'middle' | 'other', number>>();
  const periodLen = s.typicalPeriod ?? 5;
  for (const [date, log] of Object.entries(s.logs)) {
    if (!log.symptoms?.length) continue;
    let k = -1;
    for (let i = starts.length - 1; i >= 0; i--) if (starts[i] <= date) { k = i; break; }
    if (k < 0) continue;
    const day = diffDays(date, starts[k]) + 1;
    const next = starts[k + 1];
    if (next && diffDays(next, starts[k]) > 60) continue; // probably a gap in tracking
    const before = next ? diffDays(next, date) : null;
    const where = day <= periodLen ? 'period' : before !== null && before <= 7 ? 'before' : before !== null && before >= 11 && before <= 17 ? 'middle' : 'other';
    for (const sym of log.symptoms) {
      const b = buckets.get(sym) ?? { period: 0, before: 0, middle: 0, other: 0 };
      b[where]++; buckets.set(sym, b);
    }
  }
  const WHEN = { period: 'mostly in the first days of your period', before: 'mostly in the week before your period', middle: 'mostly around the middle of your cycle', other: '' };
  const patterns = [...buckets.entries()]
    .map(([sym, b]) => { const total = b.period + b.before + b.middle + b.other; const top = (Object.keys(b) as (keyof typeof b)[]).sort((x, y) => b[y] - b[x])[0]; return { sym, total, top, share: b[top] / total }; })
    .filter((x) => x.total >= 3 && x.top !== 'other' && x.share >= 0.5)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3)
    .map((x) => `${PATTERN_NAME[x.sym] ?? SYMPTOMS.find((y) => y.id === x.sym)?.label ?? x.sym}, ${WHEN[x.top]}`);

  return {
    periods: s.periods.length,
    from: s.periods[0]?.start ?? null,
    to: s.periods[s.periods.length - 1]?.start ?? null,
    cycle,
    periodDays: s.typicalPeriod,
    patterns,
  };
}

/** Next likely start, for the summary line. */
export function nextFromHistory(s: HealthSummary, cycleMean: number | null): string | null {
  const last = s.starts[s.starts.length - 1];
  return last && cycleMean ? addDays(last, Math.round(cycleMean)) : null;
}
