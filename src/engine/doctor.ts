import { AppData } from '../state/types';
import { cycles, cycleSummary, rangeStart, symptomStats } from './analytics';
import { predict } from './predict';
import { PhaseId } from './cycle';
import { LIBRARY, SEVERITY } from '../content/library';

/** A summary to bring to an appointment: facts from the user's own logs, plus questions. Never a diagnosis. */
export interface DoctorReport {
  from: string; to: string; months: number;
  cycles: { start: string; length: number; periodDays: number | null }[];
  summary: ReturnType<typeof cycleSummary>;
  lastStart: string | null; daysSince: number | null;
  heavyDays: number; // days logged with heavy flow
  symptoms: { label: string; days: number; phase: PhaseId | null; severe: number; worst: string | null }[];
  conditions: string[];
  meds: string[];
  questions: string[];
}

const COND: Record<string, string> = { pcos: 'PCOS', endo: 'Endometriosis', peri: 'Perimenopause', postpartum: 'Recently pregnant' };
const PHASE_WORD: Record<PhaseId, string> = { menstrual: 'during periods', follicular: 'after periods', ovulation: 'mid-cycle', luteal: 'before periods' };

export function buildReport(data: AppData, today: string, months: number): DoctorReport {
  const from = rangeStart(today, months);
  const cs = cycles(data, today, months);
  const s = cycleSummary(cs);
  const pr = predict(data.profile, today);
  const label = (id: string) => LIBRARY.find((x) => x.id === id)?.label ?? data.settings.customSymptoms.find((x) => x.id === id)?.label ?? id;
  const st = symptomStats(data, today, months);
  const symptoms = st.list.slice(0, 8).map((e) => ({
    label: label(e.id), days: e.days, phase: e.topPhase, severe: e.severity[2],
    worst: e.severity[2] ? SEVERITY[2] : e.severity[1] ? SEVERITY[1] : e.severity[0] ? SEVERITY[0] : null,
  }));
  let heavyDays = 0;
  const meds = new Set<string>();
  for (const [d, l] of Object.entries(data.logs)) {
    if (d < from || d > today) continue;
    if ((l.flow ?? 0) >= 4) heavyDays++;
    (l.meds ?? []).forEach((m) => meds.add(m));
  }

  // Questions follow from what the logs show; a few general ones always apply.
  const q: string[] = [];
  if (s.outside) q.push(`${s.outside} of my cycles were outside 21–35 days. Is that something to look into?`);
  if (s.regularity === 'Variable') q.push('My cycle length varies a lot. Could anything be causing that?');
  if (s.periodMean != null && s.periodMean > 7) q.push('My periods usually last more than 7 days. Is that normal for me?');
  if (heavyDays >= 3) q.push('I log heavy flow on several days. Should my iron be checked?');
  const pain = symptoms.find((x) => /cramp|pelvic|pain/i.test(x.label) && x.severe > 0);
  if (pain) q.push('I have severe period pain some months. What can help, and should it be checked for endometriosis or fibroids?');
  const pre = symptoms.filter((x) => x.phase === 'luteal').map((x) => x.label.toLowerCase());
  const few = pre.slice(0, 3);
  if (few.length) q.push(`I notice ${few.length > 1 ? few.slice(0, -1).join(', ') + ' and ' + few[few.length - 1] : few[0]} before my period. Could this be PMS, and what helps?`);
  q.push('Could any medicines, stress, sleep or exercise be affecting my cycle?');
  q.push('What changes would mean I should come back sooner?');

  return {
    from, to: today, months, cycles: cs, summary: s,
    lastStart: pr.lastStart, daysSince: pr.daysSinceLastStart,
    heavyDays, symptoms, conditions: data.settings.conditions.map((x) => COND[x] ?? x), meds: [...meds], questions: q,
  };
}

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const rangeLabel = (r: DoctorReport) => r.months ? `${fmt(r.from)} – ${fmt(r.to)}` : `All records to ${fmt(r.to)}`;
export const symptomLine = (x: DoctorReport['symptoms'][number]) =>
  `${x.label}: ${x.days} day${x.days === 1 ? '' : 's'}${x.phase ? `, mostly ${PHASE_WORD[x.phase]}` : ''}${x.worst ? `, up to ${x.worst.toLowerCase()}` : ''}`;

export function cycleLines(r: DoctorReport): string[] {
  const s = r.summary;
  const out: string[] = [];
  out.push(`Cycles tracked: ${s.n}`);
  if (s.n) out.push(`Average cycle: ${s.mean.toFixed(1)} days (shortest ${s.min}, longest ${s.max})`);
  if (s.regularity) out.push(`Regularity: ${s.regularity.toLowerCase()} (varies by about ±${s.sd.toFixed(1)} days)`);
  if (s.periodMean != null) out.push(`Average period: ${s.periodMean.toFixed(1)} days (from ${s.periodN} periods)`);
  if (r.lastStart) out.push(`Last period started: ${fmt(r.lastStart)}${r.daysSince != null ? ` (${r.daysSince} days ago)` : ''}`);
  if (r.heavyDays) out.push(`Days with heavy flow: ${r.heavyDays}`);
  return out;
}

export function reportText(r: DoctorReport): string {
  const L: string[] = ['MY CYCLE SUMMARY', rangeLabel(r), 'Self-tracked in the Monthlies app. Notes and questions for my appointment, not a diagnosis.', ''];
  L.push(...cycleLines(r));
  if (r.cycles.length) { L.push('', 'Cycle history (start date: length):'); r.cycles.slice(-12).reverse().forEach((c) => L.push(`- ${fmt(c.start)}: ${c.length} days${c.periodDays ? `, period ${c.periodDays} days` : ''}`)); }
  L.push('', 'Symptoms logged:');
  if (r.symptoms.length) r.symptoms.forEach((x) => L.push(`- ${symptomLine(x)}`)); else L.push('- none logged in this time');
  if (r.conditions.length) L.push('', `Conditions I noted: ${r.conditions.join(', ')}`);
  if (r.meds.length) L.push(`Medicines I logged: ${r.meds.join(', ')}`);
  L.push('', 'Questions I’d like to ask:'); r.questions.forEach((q) => L.push(`- ${q}`));
  return L.join('\n');
}

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]!));

/** A printable page (for "Save as PDF" in the browser's print dialog). */
export function reportHTML(r: DoctorReport): string {
  const li = (xs: string[]) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const rows = r.cycles.slice(-12).reverse().map((c) => `<tr><td>${esc(fmt(c.start))}</td><td>${c.length} days</td><td>${c.periodDays ? c.periodDays + ' days' : '—'}</td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>My cycle summary</title><style>
body{font:15px/1.45 -apple-system,system-ui,sans-serif;color:#3D2230;max-width:680px;margin:32px auto;padding:0 20px}
h1{font-family:'Playfair Display',Georgia,serif;color:#8E2445;margin:0}h2{color:#8E2445;font-size:17px;margin:22px 0 6px}
.sub{color:#6E4C5B;font-size:13px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #eed3da;padding:5px 4px;text-align:left}
ul{padding-left:20px;margin:4px 0}</style></head><body>
<h1>My cycle summary</h1><div class="sub">${esc(rangeLabel(r))} · Self-tracked in the Monthlies app. Notes and questions for my appointment, not a diagnosis.</div>
<h2>Cycles</h2>${li(cycleLines(r))}
${rows ? `<table><tr><th>Period started</th><th>Cycle length</th><th>Period length</th></tr>${rows}</table>` : ''}
<h2>Symptoms</h2>${r.symptoms.length ? li(r.symptoms.map(symptomLine)) : '<p>None logged in this time.</p>'}
${r.conditions.length ? `<h2>Conditions I noted</h2>${li(r.conditions)}` : ''}${r.meds.length ? `<h2>Medicines I logged</h2>${li(r.meds)}` : ''}
<h2>Questions I’d like to ask</h2>${li(r.questions)}
</body></html>`;
}
