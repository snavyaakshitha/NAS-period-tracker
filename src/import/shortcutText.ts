// Reads the text the "Monthlies Import" Apple Shortcut copies: one line per Health period sample,
// "date|value" (for example "2026-12-10|Medium"). Tolerant of other date formats and value spellings,
// because Shortcuts formats them using the phone's language settings.
import type { HealthRecord } from './appleHealth';
import { pad } from '../engine/dates';

export const SHORTCUT_NAME = 'Monthlies Import';
export const SHORTCUT_MARK = 'MONTHLIES-HEALTH';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const iso = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y > 1990 && y < 2100 ? `${y}-${pad(m)}-${pad(d)}` : null);

function parseDate(s: string): string | null {
  let m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = /([A-Za-z]{3,})\.? (\d{1,2}),? (\d{4})/.exec(s); // Dec 10, 2026
  if (m && MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) >= 0) return iso(+m[3], MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, +m[2]);
  m = /(\d{1,2}) ([A-Za-z]{3,})\.? (\d{4})/.exec(s); // 10 Dec 2026
  if (m && MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) >= 0) return iso(+m[3], MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[1]);
  m = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(s); // 12/10/2026 (US order)
  if (m) return iso(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[1], +m[2]);
  return null;
}

/** Flow level name as Health spells it; null means "no flow" or not a period sample. */
function flowValue(v: string): string | null {
  const t = v.trim().toLowerCase();
  if (/none|no flow|^5$/.test(t)) return null;
  if (/light|^2$/.test(t)) return 'HKCategoryValueMenstrualFlowLight';
  if (/heavy|^4$/.test(t)) return 'HKCategoryValueMenstrualFlowHeavy';
  if (/medium|^3$/.test(t)) return 'HKCategoryValueMenstrualFlowMedium';
  return 'HKCategoryValueMenstrualFlowUnspecified';
}

export const looksLikeShortcutText = (text: string) => text.includes(SHORTCUT_MARK);

/** Period records from the Shortcut's text (no first-day marks: periods are split by dry days). */
export function parseShortcutText(text: string): HealthRecord[] {
  const out: HealthRecord[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.includes(SHORTCUT_MARK)) continue;
    const [d, ...rest] = line.split('|');
    const date = parseDate(d);
    if (!date) continue;
    const value = flowValue(rest.join('|'));
    if (value) out.push({ kind: 'flow', date, value });
  }
  return out;
}
