import { DayLog, moodsOf } from '../state/types';
import { ENERGY_LEVELS, FLOW_LEVELS, LIBRARY, MOOD_LIST, SLEEP_LEVELS } from '../content/library';
import { DISCHARGE } from '../content/symptoms';
import { careById } from '../content/care';

export type Filter = 'all' | 'flow' | 'symptoms' | 'mood' | 'notes';

/** Does a day have anything worth showing? */
export function hasEntry(l: DayLog | undefined): boolean {
  if (!l) return false;
  return l.flow != null || !!l.symptoms?.length || moodsOf(l).length > 0 || l.energy != null || l.sleep != null || l.sleepHours != null || !!l.note || !!l.tries?.length || !!l.discharge || !!l.cravings?.length || !!l.meds?.length;
}

/** Plain-language lines for one day's log. */
export function describe(l: DayLog, customLabel: (id: string) => string): { k: Filter; text: string }[] {
  const out: { k: Filter; text: string }[] = [];
  if (l.flow != null) out.push({ k: 'flow', text: l.flow === 0 ? 'No bleeding' : l.flow === 1 ? 'Spotting' : `${FLOW_LEVELS[l.flow].label} flow` });
  if (l.symptoms?.length) out.push({ k: 'symptoms', text: l.symptoms.map((s) => LIBRARY.find((x) => x.id === s)?.label ?? customLabel(s)).join(', ') });
  if (l.discharge) out.push({ k: 'symptoms', text: `Discharge: ${DISCHARGE.find((d) => d.id === l.discharge)?.label ?? l.discharge}` });
  const ms = moodsOf(l);
  if (ms.length) out.push({ k: 'mood', text: `Mood: ${ms.map((m) => MOOD_LIST.find((x) => x.id === m)?.label ?? m).join(', ')}` });
  if (l.energy != null) out.push({ k: 'mood', text: `Energy: ${ENERGY_LEVELS[l.energy]}` });
  if (l.sleep != null || l.sleepHours != null) out.push({ k: 'mood', text: `Sleep: ${[l.sleep != null ? SLEEP_LEVELS[l.sleep] : null, l.sleepHours != null ? `${l.sleepHours} h` : null].filter(Boolean).join(', ')}` });
  for (const t of l.tries ?? []) {
    const topic = careById(t.topic); const tip = topic?.tips.find((x) => x.id === t.tip);
    if (tip) out.push({ k: 'notes', text: `Tried ${tip.short}${t.result ? `: ${t.result === 'better' ? 'helped' : t.result === 'same' ? 'no change' : 'felt worse'}` : ''}${t.feel ? ` (${t.feel.toLowerCase()})` : ''}` });
  }
  if (l.note) out.push({ k: 'notes', text: `“${l.note}”` });
  return out;
}

