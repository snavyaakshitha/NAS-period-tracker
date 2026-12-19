import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { colors, radius } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Pill, Row } from '../components/ui';
import { DayLog, useStore } from '../state/store';
import { CRAVINGS, DISCHARGE, FLOW_LABELS, MEDS, MOODS, SYMPTOMS } from '../content/symptoms';
import { logResponse } from '../content/explain';
import { PhaseId } from '../engine/cycle';
import { PHASES } from '../content/phases';

const toggle = (arr: string[] | undefined, id: string) => { const a = arr ?? []; return a.includes(id) ? a.filter((x) => x !== id) : [...a, id]; };
const Label = ({ children }: { children: string }) => <T size={13} weight="bold" color={colors.cocoaSoft} style={{ marginTop: 16, marginBottom: 8 }}>{children}</T>;

export function LogForm({ date, phase, compact }: { date: string; phase: PhaseId; compact?: boolean }) {
  const { data, logDay } = useStore();
  const log: DayLog = data.logs[date] ?? {};
  const [response, setResponse] = useState<string | null>(null);
  const [more, setMore] = useState(!compact);
  const set = (patch: DayLog) => {
    logDay(date, patch);
    const next = { ...log, ...patch };
    setResponse(logResponse(phase, next.symptoms ?? [], next.mood));
  };
  const scale = (key: 'pain' | 'energy' | 'sleep', max: number, labels?: string[]) => (
    <Row>{Array.from({ length: max + 1 }, (_, i) => <Pill key={i} label={labels ? labels[i] : String(i)} selected={log[key] === i} onPress={() => set({ [key]: log[key] === i ? undefined : i })} />)}</Row>
  );
  return (
    <View>
      <Label>MOOD · BODY WEATHER</Label>
      <Row>{MOODS.map((m) => <Pill key={m.id} emoji={m.emoji} label={m.label} selected={log.mood === m.id} onPress={() => set({ mood: log.mood === m.id ? undefined : m.id })} />)}</Row>
      <Label>FLOW</Label>
      <Row>{FLOW_LABELS.map((l, i) => <Pill key={l} label={l} color={colors.strawberrySoft} selected={log.flow === i} onPress={() => set({ flow: log.flow === i ? undefined : i })} />)}</Row>
      <Label>ANYTHING YOU NOTICE TODAY? (TAP ALL THAT FIT)</Label>
      <Row>{SYMPTOMS.map((s) => <Pill key={s.id} label={s.label} selected={log.symptoms?.includes(s.id)} onPress={() => set({ symptoms: toggle(log.symptoms, s.id) })} />)}</Row>
      {!more ? <View style={{ marginTop: 14 }}><Btn small kind="ghost" label="More: pain, energy, sleep, cravings…" onPress={() => setMore(true)} /></View> : (
        <View>
          <Label>PAIN (0 NONE · 5 STRONG)</Label>{scale('pain', 5)}
          <Label>ENERGY (0 LOW · 4 HIGH)</Label>{scale('energy', 4)}
          <Label>SLEEP</Label>{scale('sleep', 3, ['Poor', 'Okay', 'Good', 'Great'])}
          <Label>CRAVINGS</Label>
          <Row>{CRAVINGS.map((c) => <Pill key={c.id} label={c.label} selected={log.cravings?.includes(c.id)} onPress={() => set({ cravings: toggle(log.cravings, c.id) })} />)}</Row>
          <Label>DISCHARGE</Label>
          <Row>{DISCHARGE.map((c) => <Pill key={c.id} label={c.label} selected={log.discharge === c.id} onPress={() => set({ discharge: log.discharge === c.id ? undefined : c.id })} />)}</Row>
          <Label>MEDS AND COMFORT</Label>
          <Row>{MEDS.map((c) => <Pill key={c.id} label={c.label} selected={log.meds?.includes(c.id)} onPress={() => set({ meds: toggle(log.meds, c.id) })} />)}</Row>
          <Label>NOTE (ONLY YOU CAN SEE THIS)</Label>
          <TextInput accessibilityLabel="Note" value={log.note ?? ''} onChangeText={(note) => logDay(date, { note })} multiline placeholder="Anything else on your mind…" placeholderTextColor={colors.cocoaSoft}
            style={{ minHeight: 70, borderWidth: 2, borderColor: colors.oat, borderRadius: radius.md, padding: 12, fontSize: 16, color: colors.cocoa, backgroundColor: colors.cream }} />
        </View>
      )}
      {response ? (
        <View accessibilityLiveRegion="polite" style={{ marginTop: 18, backgroundColor: colors.matcha + '55', borderRadius: radius.md, padding: 14, borderWidth: 2, borderColor: colors.matchaMoss }}>
          <H size={16}>Saved. Here is what is common in the {PHASES[phase].name.toLowerCase()}:</H>
          <T size={15} style={{ marginTop: 6 }}>{response}</T>
        </View>
      ) : null}
    </View>
  );
}
