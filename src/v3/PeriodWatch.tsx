import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { c, r } from './tokens';
import { Title, Ui } from './type';
import { Glass } from './ui';
import { IconDrop } from './icons';
import { useStore } from '../state/store';
import { Prediction } from '../engine/predict';
import { watchMode } from '../engine/watch';
import { diffDays, formatShort } from '../engine/dates';
import { FLOW_LEVELS } from '../content/library';

/**
 * The first thing on Home around a period: asks once a day, like a friend would.
 * - From 3 days before the expected date until a period is logged: "Any signs today?"
 * - During a period: "How's your flow today?"
 * Answers are written to the day's log (flow 0 = checked, nothing yet; 1 = spotting).
 */
export function PeriodWatch({ pr, today, periodLength, go }: { pr: Prediction; today: string; periodLength: number; go: (r: string) => void }) {
  const { data, logDay } = useStore();
  const [askFlow, setAskFlow] = useState(false);
  const [editing, setEditing] = useState(false);
  const mode = watchMode(pr, today, periodLength);
  if (!mode) return null;
  const flow = data.logs[today]?.flow;
  const answered = flow != null && !editing;
  const set = (v: number) => { logDay(today, { flow: v }); setAskFlow(false); setEditing(false); };

  const off = pr.expected ? diffDays(today, pr.expected) : 0;
  const due = !pr.expected ? '' : off < 0 ? `Your period is due around ${formatShort(pr.expected)}` : off === 0 ? 'Your period is due today' : `Your period is ${off} day${off === 1 ? '' : 's'} later than expected`;
  const sub = off > 0 ? `Expected ${formatShort(pr.expected!)}. A few days either way is common.` : 'Cramps, spotting or tender breasts can be early signs.';

  const Btn = ({ label, onPress, strong, a11y }: { label: string; onPress: () => void; strong?: boolean; a11y?: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y ?? label} onPress={onPress}
      style={({ pressed }) => ({ flexGrow: 1, minHeight: 46, paddingHorizontal: 12, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: strong ? c.berry : c.glassStrong, borderWidth: 1, borderColor: strong ? c.berry : c.glassEdge, opacity: pressed ? 0.75 : 1 })}>
      <Ui size={14.5} weight="700" color={strong ? '#fff' : c.berry}>{label}</Ui>
    </Pressable>
  );

  const flowButtons = (opts: number[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
      {opts.map((v) => <Btn key={v} label={v === 0 ? 'Stopped' : FLOW_LEVELS[v].label} a11y={`Flow today: ${v === 0 ? 'Stopped' : FLOW_LEVELS[v].label}`} strong={flow === v} onPress={() => set(v)} />)}
    </View>
  );

  let body: React.ReactNode;
  if (answered) {
    const text = mode === 'period'
      ? flow === 0 ? 'No bleeding today' : `${FLOW_LEVELS[flow!].label} flow today`
      : flow === 0 ? 'No period yet today' : flow === 1 ? 'Spotting today' : `${FLOW_LEVELS[flow!].label} flow: your period started`;
    body = (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <IconDrop size={22} color={flow ? c.pinkDeep : c.inkSoft} />
        <View style={{ flex: 1 }}>
          <Ui size={15} weight="700">{text} ✓</Ui>
          <Ui size={12.5} color={c.inkSoft}>{mode === 'due' ? (flow === 1 ? 'Spotting before a period is common. I’ll ask again tomorrow.' : `${due}. I’ll ask again tomorrow.`) : 'Logged. I’ll ask again tomorrow.'}</Ui>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Change today’s answer" onPress={() => setEditing(true)}><Ui size={13} weight="700" color={c.berry}>Change</Ui></Pressable>
      </View>
    );
  } else if (mode === 'period') {
    body = (
      <View>
        <Ui size={12} weight="700" color={c.pinkDeep}>PERIOD · DAY {pr.cycleDay}</Ui>
        <Title size={21} style={{ marginTop: 2 }}>How’s your flow today?</Title>
        {flowButtons([1, 2, 3, 4, 0])}
      </View>
    );
  } else if (askFlow) {
    body = (
      <View>
        <Title size={21}>How heavy is it?</Title>
        {flowButtons([2, 3, 4])}
        <Pressable accessibilityRole="button" onPress={() => setAskFlow(false)} style={{ marginTop: 10 }}><Ui size={13} weight="600" color={c.berry}>Back</Ui></Pressable>
      </View>
    );
  } else {
    body = (
      <View>
        <Ui size={12} weight="700" color={c.pinkDeep}>{off > 0 ? 'LATE' : 'DUE SOON'}</Ui>
        <Title size={21} style={{ marginTop: 2 }}>{due}</Title>
        <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>{sub}</Ui>
        <Ui size={15} weight="700" style={{ marginTop: 12 }}>Any signs today?</Ui>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          <Btn label="🩸 Period started" strong onPress={() => setAskFlow(true)} />
          <Btn label="Spotting" a11y="Spotting today" onPress={() => set(1)} />
          <Btn label="Not yet" a11y="No period yet" onPress={() => set(0)} />
        </View>
        {off >= 3 ? (
          <Pressable accessibilityRole="button" onPress={() => go('delay')} style={{ marginTop: 10 }}><Ui size={13} weight="600" color={c.berry}>Why a period can be late</Ui></Pressable>
        ) : null}
      </View>
    );
  }
  return <Glass strong style={{ padding: 16, marginTop: 12, borderColor: c.pink, borderWidth: answered ? 1 : 2 }}>{body}</Glass>;
}
