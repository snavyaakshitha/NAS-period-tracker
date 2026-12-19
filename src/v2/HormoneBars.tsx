import React from 'react';
import { View } from 'react-native';
import { c } from './tokens';
import { Ui } from './type';
import { Hormones } from '../engine/cycle';

const ROWS: { k: keyof Hormones; name: string; color: string; does: string }[] = [
  { k: 'estrogen', name: 'Estrogen', color: c.sage, does: 'Builds the lining. Often lifts mood and energy.' },
  { k: 'progesterone', name: 'Progesterone', color: c.clay, does: 'Keeps the lining soft. Can make you sleepy, hungry, bloated.' },
  { k: 'lh', name: 'LH', color: c.rose, does: 'Surges once to release the egg.' },
  { k: 'fsh', name: 'FSH', color: c.gold, does: 'Wakes up follicles early in the cycle.' },
];
const word = (v: number) => (v > 0.8 ? 'Peak' : v > 0.55 ? 'High' : v > 0.3 ? 'Medium' : 'Low');

export function HormoneBars({ h }: { h: Hormones }) {
  return (
    <View style={{ gap: 18 }}>
      {ROWS.map((r) => (
        <View key={r.k} accessible accessibilityLabel={`${r.name}: ${word(h[r.k])}. ${r.does}`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Ui size={15} weight="600">{r.name}</Ui>
            <Ui size={14} color={c.inkSoft}>{word(h[r.k])}</Ui>
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: c.line, marginTop: 6, overflow: 'hidden' }}>
            <View style={{ width: `${Math.max(4, h[r.k] * 100)}%`, height: 6, borderRadius: 3, backgroundColor: r.color }} />
          </View>
          <Ui size={13} color={c.inkSoft} style={{ marginTop: 5 }}>{r.does}</Ui>
        </View>
      ))}
    </View>
  );
}
