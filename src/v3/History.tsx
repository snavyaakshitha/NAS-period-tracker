import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { c, phase as phaseTone, r } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Header } from './ui';
import { IconChevron, IconDrop } from './icons';
import { useStore } from '../state/store';
import { placeDay } from '../engine/analytics';
import { diffDays, fromISO, todayISO } from '../engine/dates';
import { PHASE_COPY } from '../content/library';

import { Filter, describe, hasEntry } from '../engine/history';

/** Everything the user has logged, newest first, grouped by cycle. Tap a day to edit it. */
export function History({ go, onBack }: { go: (r: string) => void; onBack: () => void }) {
  const { data } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [shown, setShown] = useState(60);
  const today = todayISO();
  const custom = (id: string) => data.settings.customSymptoms.find((s) => s.id === id)?.label ?? id;
  const starts = [...data.profile.periodStarts].sort();
  const days = Object.keys(data.logs).filter((d) => d <= today && hasEntry(data.logs[d])).sort().reverse()
    .filter((d) => filter === 'all' || describe(data.logs[d], custom).some((x) => x.k === filter));
  const list = days.slice(0, shown);

  let lastCycle: string | null | undefined;
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <Header title="Your history" onBack={onBack} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {([['all', 'Everything'], ['flow', 'Bleeding & spotting'], ['symptoms', 'Symptoms'], ['mood', 'Mood, energy & sleep'], ['notes', 'Notes & tries']] as [Filter, string][]).map(([k, l]) => (
          <Chip key={k} label={l} selected={filter === k} tone={c.matchaDeep} onPress={() => setFilter(k)} />
        ))}
      </ScrollView>
      {!list.length ? (
        <Glass style={{ padding: 18, marginTop: 14 }}>
          <Ui size={15} weight="700">Nothing logged yet</Ui>
          <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>Everything you log, from spotting to moods, will show up here day by day.</Ui>
        </Glass>
      ) : null}
      {list.map((d) => {
        const cyc = starts.filter((s) => s <= d).pop() ?? null;
        const header = cyc !== lastCycle ? (
          <Title key={'h' + d} size={19} style={{ marginTop: 20, marginBottom: 4 }}>
            {cyc ? `Cycle from ${fromISO(cyc).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}` : 'Before your first logged period'}
          </Title>
        ) : null;
        lastCycle = cyc;
        const l = data.logs[d];
        const w = placeDay(data, d);
        const lines = describe(l, custom);
        const bleed = (l.flow ?? 0) > 0;
        return (
          <React.Fragment key={d}>
            {header}
            <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${d}`} onPress={() => go('log:' + d)}
              style={({ pressed }) => ({ flexDirection: 'row', gap: 12, paddingVertical: 11, paddingHorizontal: 12, marginTop: 6, borderRadius: r.lg, backgroundColor: 'rgba(255,255,255,0.62)', borderWidth: 1, borderColor: c.glassEdge, opacity: pressed ? 0.75 : 1 })}>
              <View style={{ width: 54, alignItems: 'center' }}>
                <Ui size={12} color={c.inkSoft}>{fromISO(d).toLocaleDateString(undefined, { weekday: 'short' })}</Ui>
                <Title size={21}>{fromISO(d).getDate()}</Title>
                <Ui size={11} color={c.inkSoft}>{fromISO(d).toLocaleDateString(undefined, { month: 'short' })}</Ui>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {cyc ? <Ui size={12} weight="700" color={w ? phaseTone[w.phase].deep : c.inkSoft}>Day {diffDays(d, cyc) + 1}{w ? ` · ${PHASE_COPY[w.phase].name}` : ''}</Ui> : null}
                  {bleed ? <IconDrop size={14} color={c.pinkDeep} /> : null}
                </View>
                {lines.map((x, i) => <Ui key={i} size={14} style={{ marginTop: 2 }} color={x.k === 'flow' && bleed ? c.pinkDeep : c.ink}>{x.text}</Ui>)}
              </View>
              <View style={{ justifyContent: 'center' }}><IconChevron size={16} color={c.inkFaint} /></View>
            </Pressable>
          </React.Fragment>
        );
      })}
      {days.length > shown ? (
        <Pressable accessibilityRole="button" onPress={() => setShown(shown + 60)} style={{ marginTop: 14, alignSelf: 'center' }}>
          <Ui size={14} weight="700" color={c.berry}>Show older days</Ui>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
