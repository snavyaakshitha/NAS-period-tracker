import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { c, phase as phaseTone } from './tokens';
import { Title, Ui } from './type';
import { Glass, Header, Primary, Secondary } from './ui';
import { IconBack, IconChevron, SymptomIcon } from './icons';
import { useCycle } from './useCycle';
import { useStore } from '../state/store';
import { moodsOf } from '../state/types';
import { fertileWindow, ovulationDay, phaseOf, PhaseId } from '../engine/cycle';
import { addDays, diffDays, fromISO, pad } from '../engine/dates';
import { FLOW_LEVELS, LIBRARY, MOOD_LIST, PHASE_COPY } from '../content/library';

type Kind = { period?: 'logged' | 'predicted'; fertile?: boolean; ovulation?: boolean; phase?: PhaseId; cycleDay?: number; predicted?: boolean };

export function CalendarV3({ onLog, onHistory }: { onLog: (date: string) => void; onHistory?: () => void }) {
  const { data, markPeriodStart, removePeriodStart } = useStore();
  const { today, pr, params } = useCycle();
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [sel, setSel] = useState(today);
  const starts = useMemo(() => [...data.profile.periodStarts].sort(), [data.profile.periodStarts]);
  const L = params.cycleLength; const P = params.periodLength;

  // Day-by-day picture: logged periods from your data, estimates ahead of today.
  const info = useMemo(() => {
    const m = new Map<string, Kind>();
    const put = (d: string, k: Kind) => m.set(d, { ...m.get(d), ...k });
    for (const s of starts) for (let i = 0; i < (data.profile.periodDays?.[s] ?? P); i++) { const d = addDays(s, i); if (d <= today) put(d, { period: 'logged' }); }
    for (const [d, l] of Object.entries(data.logs)) if ((l.flow ?? 0) >= 1) put(d, { period: 'logged' });
    // Cycle day and phase for past days (within the cycle each start begins).
    // Projected cycles: from the expected start, three cycles ahead.
    const [fa, fb] = fertileWindow(params); const ov = ovulationDay(params);
    const last = pr.lastStart;
    if (last) {
      const bases = [last];
      if (pr.expected) for (let k = 0; k < 4; k++) bases.push(addDays(pr.expected, k * L));
      bases.forEach((b, i) => {
        if (i > 0) for (let j = 0; j < P; j++) { const d = addDays(b, j); if (d > today && m.get(d)?.period !== 'logged') put(d, { period: 'predicted' }); }
        for (let j = fa; j <= fb; j++) put(addDays(b, j - 1), { fertile: true });
        put(addDays(b, ov - 1), { ovulation: true });
      });
    }
    return m;
  }, [starts, data.logs, pr.lastStart, pr.expected, params, today, L, P]);

  const dayInfo = (date: string) => {
    const prior = starts.filter((s) => s <= date).pop();
    if (!prior) return null;
    const since = diffDays(date, prior);
    const hasNext = starts.some((s) => s > date);
    const predicted = date > today;
    let cd = since + 1;
    if (!hasNext && predicted && pr.expected && date >= pr.expected) cd = (diffDays(date, pr.expected) % L) + 1;
    return { cd, phase: phaseOf(Math.min(cd, L), params), predicted };
  };

  const first = new Date(cursor.y, cursor.m, 1);
  const dim = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: dim }, (_, i) => `${cursor.y}-${pad(cursor.m + 1)}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);
  const monthName = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const move = (n: number) => { const d = new Date(cursor.y, cursor.m + n, 1); setCursor({ y: d.getFullYear(), m: d.getMonth() }); };

  const si = dayInfo(sel); const sk = info.get(sel) ?? {};
  const log = data.logs[sel];
  const isStart = starts.includes(sel);
  const symLabel = (id: string) => LIBRARY.find((s) => s.id === id)?.label ?? data.settings.customSymptoms.find((s) => s.id === id)?.label ?? id;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title="Calendar" right={onHistory ? <Pressable accessibilityRole="button" accessibilityLabel="Your history" onPress={onHistory} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: c.glassStrong, borderWidth: 1, borderColor: c.line }}><Ui size={13} weight="700" color={c.berry}>History</Ui></Pressable> : undefined} />
      <Glass style={{ padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => move(-1)} hitSlop={8} style={{ padding: 8 }}><IconBack size={22} color={c.ink} /></Pressable>
          <Title size={22}>{monthName}</Title>
          <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => move(1)} hitSlop={8} style={{ padding: 8 }}><IconChevron size={22} color={c.ink} /></Pressable>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 6, marginBottom: 4 }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <View key={i} style={{ flex: 1, alignItems: 'center' }}><Ui size={12} weight="600" color={c.inkSoft}>{d}</Ui></View>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {cells.map((date, i) => {
            if (!date) return <View key={i} style={{ width: `${100 / 7}%`, height: 50 }} />;
            const k = info.get(date) ?? {};
            const isSel = date === sel; const isToday = date === today;
            const lg = data.logs[date];
            const hasLog = !!lg && (!!lg.symptoms?.length || moodsOf(lg).length > 0 || lg.note || lg.energy != null || lg.sleep != null);
            const bg = k.period === 'logged' ? c.pink : k.fertile ? c.matchaSoft : 'transparent';
            const fg = k.period === 'logged' ? '#fff' : c.ink;
            const label = `${fromISO(date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}${k.period === 'logged' ? ', period' : k.period === 'predicted' ? ', predicted period' : ''}${k.ovulation ? ', estimated ovulation' : k.fertile ? ', estimated fertile window' : ''}${hasLog ? ', has a log' : ''}${isToday ? ', today' : ''}`;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: isSel }} accessibilityLabel={label} onPress={() => setSel(date)} style={{ width: `${100 / 7}%`, height: 50, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: bg,
                  borderWidth: isSel ? 2.5 : k.period === 'predicted' || k.ovulation ? 1.8 : isToday ? 1.8 : 0,
                  borderStyle: k.period === 'predicted' && !isSel ? 'dashed' : 'solid',
                  borderColor: isSel ? c.berry : k.period === 'predicted' ? c.pink : k.ovulation ? c.gold : c.berry }}>
                  <Ui size={15} weight={isToday || isSel ? '700' : '500'} color={fg}>{Number(date.slice(8))}</Ui>
                </View>
                {hasLog ? <View style={{ position: 'absolute', bottom: 2, width: 5, height: 5, borderRadius: 3, backgroundColor: c.berry }} /> : null}
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10 }}>
          <Legend swatch={<View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.pink }} />} label="Period" />
          <Legend swatch={<View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 1.6, borderStyle: 'dashed', borderColor: c.pink }} />} label="Predicted period" />
          <Legend swatch={<View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.matchaSoft }} />} label="Fertile window (est.)" />
          <Legend swatch={<View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 1.6, borderColor: c.gold }} />} label="Ovulation (est.)" />
          <Legend swatch={<View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.berry, margin: 4 }} />} label="Logged" />
        </View>
      </Glass>

      <Glass style={{ padding: 16, marginTop: 14 }}>
        <Title size={21}>{fromISO(sel).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Title>
        {si ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: phaseTone[si.phase].main }} />
            <Ui size={14} weight="600" color={phaseTone[si.phase].deep}>Day {si.cd} · {PHASE_COPY[si.phase].name}{si.predicted ? ' (estimate)' : ''}</Ui>
          </View>
        ) : <Ui size={14} color={c.inkSoft} style={{ marginTop: 6 }}>No cycle yet for this date. Mark the day a period started.</Ui>}
        {sk.period === 'predicted' ? <Ui size={13} color={c.inkSoft} style={{ marginTop: 6 }}>Your period may start around here. Predictions get less certain further ahead.</Ui> : null}
        {sk.fertile && !sk.period ? <Ui size={13} color={c.inkSoft} style={{ marginTop: 6 }}>In your estimated fertile window. Not a method of contraception.</Ui> : null}

        {log && sel <= today ? (
          <View style={{ marginTop: 12, gap: 6 }}>
            {log.flow != null ? <Row icon="spotting" text={`Flow: ${FLOW_LEVELS[log.flow]?.label ?? log.flow}`} /> : null}
            {log.symptoms?.length ? <Row icon="cramps" text={log.symptoms.map(symLabel).join(', ')} /> : log.noSymptoms ? <Row icon="happy" text="No symptoms" /> : null}
            {moodsOf(log).length ? <Row icon={MOOD_LIST.find((m) => m.id === moodsOf(log)[0])?.icon ?? 'happy'} text={`Mood: ${moodsOf(log).map((id) => MOOD_LIST.find((m) => m.id === id)?.label ?? id).join(', ')}`} /> : null}
            {log.note ? <Row icon="custom" text={log.note} /> : null}
          </View>
        ) : null}

        {sel <= today ? (
          <View style={{ marginTop: 14, gap: 10 }}>
            <Primary label={log ? 'Edit this day' : 'Log this day'} onPress={() => onLog(sel)} />
            <Secondary label={isStart ? 'Remove period start' : 'My period started this day'} tone={c.pinkDeep} onPress={() => (isStart ? removePeriodStart(sel) : markPeriodStart(sel))} />
          </View>
        ) : null}
      </Glass>
    </ScrollView>
  );
}

function Legend({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>{swatch}<Ui size={12} color={c.inkSoft}>{label}</Ui></View>;
}
function Row({ icon, text }: { icon: string; text: string }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><SymptomIcon id={icon} size={20} /><Ui size={14} style={{ flex: 1 }}>{text}</Ui></View>;
}
