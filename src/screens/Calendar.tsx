import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, phaseColors, radius } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Notice } from '../components/ui';
import { useStore } from '../state/store';
import { effectiveParams, predict } from '../engine/predict';
import { gardenState, phaseOf, PhaseId } from '../engine/cycle';
import { addDays, diffDays, formatLong, fromISO, pad, toISO, todayISO } from '../engine/dates';
import { PHASES } from '../content/phases';
import { explainStructure } from '../content/explain';
import { SYMPTOMS } from '../content/symptoms';
import { LogForm } from './LogForm';

export function CalendarScreen() {
  const { data, markPeriodStart, removePeriodStart } = useStore();
  const today = todayISO();
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [sel, setSel] = useState(today);
  const pr = predict(data.profile, today);
  const params = effectiveParams(data.profile);
  const starts = [...data.profile.periodStarts].sort();

  const phaseFor = (date: string): { phase: PhaseId; day: number; projected: boolean } | null => {
    const prior = starts.filter((s) => s <= date).pop();
    if (!prior) return null;
    const since = diffDays(date, prior);
    const hasNext = starts.some((s) => s > date);
    if (!hasNext && since >= params.cycleLength + 0 && date <= today) return { phase: 'luteal', day: params.cycleLength, projected: false };
    const day = hasNext ? Math.min(since + 1, params.cycleLength) : (since % params.cycleLength) + 1;
    return { phase: phaseOf(day, params), day, projected: date > today };
  };

  const first = new Date(cursor.y, cursor.m, 1);
  const dim = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const lead = first.getDay();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: dim }, (_, i) => `${cursor.y}-${pad(cursor.m + 1)}-${pad(i + 1)}`)];
  const monthName = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const move = (n: number) => { const d = new Date(cursor.y, cursor.m + n, 1); setCursor({ y: d.getFullYear(), m: d.getMonth() }); };

  const sp = phaseFor(sel);
  const g = sp ? gardenState(sp.day, params) : null;
  const inWindow = (date: string) => !!pr.windowStart && date >= pr.windowStart && date <= pr.windowEnd!;
  const isStart = (date: string) => starts.includes(date);

  return (
    <View>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Btn small kind="ghost" label="‹ Prev" onPress={() => move(-1)} />
          <H size={20}>{monthName}</H>
          <Btn small kind="ghost" label="Next ›" onPress={() => move(1)} />
        </View>
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <View key={i} style={{ flex: 1, alignItems: 'center' }}><T size={12} weight="bold" color={colors.cocoaSoft}>{d}</T></View>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {cells.map((date, i) => {
            if (!date) return <View key={i} style={{ width: `${100 / 7}%`, height: 50 }} />;
            const info = phaseFor(date);
            const win = inWindow(date) && date >= today;
            const isSel = date === sel;
            const log = data.logs[date];
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${formatLong(date)}${info ? ', ' + PHASES[info.phase].name : ''}${win ? ', in predicted period window' : ''}${isStart(date) ? ', period start' : ''}${log ? ', has log' : ''}`}
                onPress={() => setSel(date)} style={{ width: `${100 / 7}%`, height: 50, padding: 2 }}>
                <View style={{ flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: info ? phaseColors[info.phase] + (info.projected ? '40' : '88') : 'transparent', borderWidth: isSel ? 3 : date === today ? 2 : win ? 2 : 0, borderColor: isSel ? colors.cocoa : date === today ? colors.cocoa : colors.strawberry, borderStyle: win && !isSel && date !== today ? 'dashed' : 'solid' }}>
                  <T size={14} weight={date === today || isStart(date) ? 'bold' : 'regular'}>{Number(date.slice(8))}</T>
                  <View style={{ flexDirection: 'row', gap: 2, height: 6 }}>
                    {isStart(date) ? <View style={dot(colors.strawberryDeep)} /> : null}
                    {log ? <View style={dot(colors.cocoa)} /> : null}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
          {(Object.keys(phaseColors) as PhaseId[]).map((p) => <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: phaseColors[p] }} /><T size={12}>{PHASES[p].name.split(' ')[0]}</T></View>)}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 14, height: 14, borderRadius: 4, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.strawberry }} /><T size={12}>Period window (estimate)</T></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={dot(colors.strawberryDeep)} /><T size={12}>Period start</T></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={dot(colors.cocoa)} /><T size={12}>Logged</T></View>
        </View>
        <T size={12} color={colors.cocoaSoft} style={{ marginTop: 8 }}>Faded colours are predictions. They get less certain the further ahead you look.</T>
      </Card>

      <Card>
        <H size={20}>{formatLong(sel)}</H>
        {sp && g ? (
          <View>
            <T size={14} weight="bold" color={colors.strawberryDeep} style={{ marginTop: 4 }}>{sp.projected ? 'PREDICTED · ' : ''}CYCLE DAY {sp.day} · {PHASES[sp.phase].name.toUpperCase()}</T>
            <T size={15} style={{ marginTop: 6 }}>{PHASES[sp.phase].what}</T>
            <T size={15} style={{ marginTop: 8 }}>{explainStructure('uterus', g).body[0]}</T>
            {sp.projected ? <Notice>Predicted days are typical, not certain. Your real cycle may shift by several days.</Notice> : null}
          </View>
        ) : <Notice>No cycle yet for this date. Mark a period start below.</Notice>}
        {data.logs[sel]?.symptoms?.length ? <T size={14} style={{ marginTop: 8 }}>You logged: {data.logs[sel]!.symptoms!.map((s) => SYMPTOMS.find((x) => x.id === s)?.label ?? s).join(', ')}</T> : null}
        <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {isStart(sel) ? <Btn small kind="ghost" label="Remove period start" onPress={() => removePeriodStart(sel)} /> : sel <= addDays(today, 0) ? <Btn small kind="matcha" label="🍓 Period started this day" onPress={() => markPeriodStart(sel)} /> : null}
        </View>
        {sel <= today ? (<View style={{ marginTop: 6 }}><LogForm date={sel} phase={sp?.phase ?? 'follicular'} compact /></View>) : null}
      </Card>
    </View>
  );
}
const dot = (c: string) => ({ width: 5, height: 5, borderRadius: 3, backgroundColor: c });
void radius; void fromISO; void toISO;
