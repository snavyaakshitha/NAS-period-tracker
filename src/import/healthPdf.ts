// Reads the "Cycle Summary" PDF that the Health app exports from Cycle Tracking.
// Only the Cycle History table is used: when each period started and how many days it lasted.
// The name and date of birth printed at the top are never read into the app or saved.
import { pad, todayISO } from '../engine/dates';
import type { HealthSummary, ImportedPeriod } from './appleHealth';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const monthOf = (w: string) => { const i = MONTHS.indexOf(w.slice(0, 3).toLowerCase()); return i < 0 ? null : i + 1; };

// "Nov 23" or "23 Nov"
const DAY = String.raw`(?:([A-Za-z]{3,9})\.?\s+(\d{1,2})|(\d{1,2})\s+([A-Za-z]{3,9})\.?)`;
const DASH = String.raw`\s*[–—-]\s*`;
const ROW = new RegExp(String.raw`(?:^|\s)(?:((?:19|20)\d\d)\s+)?(?:Started\s+${DAY}|${DAY}${DASH}${DAY})\s+(\d{1,3})\s*days?(?:\s+(\d{1,2})\s*days?)?`, 'i');
const LAST = new RegExp(String.raw`Last Menstrual Period\s+([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+((?:19|20)\d\d)`, 'i');

const md = (a?: string, b?: string, c?: string, d?: string) => {
  const m = monthOf(a ?? d ?? ''); const day = +(b ?? c ?? 0);
  return m && day >= 1 && day <= 31 ? { m, day } : null;
};
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** Finds periods in the PDF's text, one string per printed line. Newest first in the PDF; returned oldest first. */
export function parseCycleSummary(lines: string[], today = todayISO()): ImportedPeriod[] {
  const text = lines.map((l) => l.replace(/\s+/g, ' ').trim());
  const lastLine = text.map((l) => LAST.exec(l)).find(Boolean);
  let year = lastLine ? +lastLine[3] : +today.slice(0, 4);
  const rows: { m: number; day: number; year: number; days: number | null }[] = [];
  for (const l of text) {
    if (/^(19|20)\d\d$/.test(l)) { year = +l; continue; } // a year printed on its own line
    const r = ROW.exec(l);
    if (!r) continue;
    if (r[1]) year = +r[1];
    const start = md(r[2], r[3], r[4], r[5]) ?? md(r[6], r[7], r[8], r[9]);
    if (!start) continue;
    const days = r[15] ? +r[15] : null;
    rows.push({ ...start, year, days: days && days >= 1 && days <= 15 ? days : null });
  }

  // Rows run newest to oldest. The year column may name the start or the end year,
  // so step a year back whenever a date isn't earlier than the row above it (or is in the future).
  const out: ImportedPeriod[] = [];
  let prev: string | null = null;
  for (const r of rows) {
    let y = r.year;
    let s = iso(y, r.m, r.day);
    while ((prev && s >= prev) || s > today) { y--; s = iso(y, r.m, r.day); if (y < 1990) break; }
    if (y < 1990 || s === prev) continue;
    out.push({ start: s, days: r.days ?? 0 });
    prev = s;
  }
  return out.reverse();
}

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The same shape the Health export gives, so the preview and merge work unchanged. No days are invented. */
export function summaryFromPeriods(found: ImportedPeriod[]): HealthSummary {
  const lens = found.map((p) => p.days).filter((n) => n >= 2);
  return {
    periods: found.map((p) => ({ start: p.start, days: p.days || 0 })),
    starts: found.map((p) => p.start),
    logs: {},
    typicalPeriod: lens.length >= 2 ? Math.max(2, Math.min(10, Math.round(median(lens)))) : null,
    counts: { flowDays: 0, spottingDays: 0, symptomDays: 0, mucusDays: 0 },
  };
}

export const isPdf = async (blob: Blob) => new TextDecoder().decode(await blob.slice(0, 5).arrayBuffer()) === '%PDF-';

// ---------- Getting the text out (web only) ----------

/** PDF.js is loaded only when a PDF is chosen, from the app's own files (copied in at build time). */
async function loadPdfJs(): Promise<any> {
  const base = typeof document !== 'undefined' ? document.baseURI : '';
  const url = new URL('vendor/pdfjs/pdf.min.mjs', base).href;
  const lib = await (new Function('u', 'return import(u)') as (u: string) => Promise<any>)(url);
  lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', base).href;
  return lib;
}

interface Item { str: string; x: number; y: number; w: number }

/** Lines of text, top to bottom on each page, built from where PDF.js places each piece of text. */
export function itemsToLines(items: Item[]): string[] {
  const rows: { y: number; items: Item[] }[] = [];
  for (const it of items) {
    if (!it.str.trim()) continue;
    const row = rows.find((r) => Math.abs(r.y - it.y) < 3);
    if (row) row.items.push(it); else rows.push({ y: it.y, items: [it] });
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) => {
    r.items.sort((a, b) => a.x - b.x);
    let line = '', end = -Infinity;
    for (const it of r.items) { line += (line && it.x - end > 1 ? ' ' : '') + it.str; end = it.x + it.w; }
    return line;
  });
}

export async function pdfLines(blob: Blob, lib?: any): Promise<string[]> {
  const pdfjs = lib ?? (await loadPdfJs());
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
  const lines: string[] = [];
  try {
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      lines.push(...itemsToLines(tc.items.filter((i: any) => 'str' in i).map((i: any) => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width }))));
      page.cleanup();
    }
  } finally { await doc.destroy(); }
  return lines;
}

/** Reads a Health "Cycle Summary" PDF. Throws a plain-language error when it isn't one. */
export async function readCycleSummaryPdf(blob: Blob, lib?: any, today = todayISO()): Promise<HealthSummary> {
  let lines: string[];
  try { lines = await pdfLines(blob, lib); }
  catch { throw new Error('This PDF couldn’t be opened. Export it again from Health → Cycle Tracking, then choose it here.'); }
  const found = parseCycleSummary(lines, today);
  if (!found.length) {
    const isHealth = lines.some((l) => /Cycle (Summary|History)/i.test(l));
    throw new Error(isHealth
      ? 'This Cycle Summary has no periods in it yet. In Health, choose a longer time range before exporting.'
      : 'This PDF isn’t a Health Cycle Summary. In Health, open Cycle Tracking and export the PDF from there.');
  }
  return summaryFromPeriods(found);
}

