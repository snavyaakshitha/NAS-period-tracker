import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Path, Circle, Rect } from 'react-native-svg';
import { c, hormone, HormoneId, phase as phaseTone } from './tokens';
import { Ui } from './type';
import { Glass } from './ui';
import { CycleParams, hormonesAt } from '../engine/cycle';
import { phaseRuns } from './CycleRing';

const IDS: HormoneId[] = ['estrogen', 'progesterone', 'lh', 'fsh'];

/** A word for where a hormone is in its typical pattern on this day. */
export function levelWord(id: HormoneId, day: number, p: CycleParams) {
  const v = hormonesAt(day, p)[id];
  const slope = hormonesAt(Math.min(p.cycleLength, day + 1), p)[id] - hormonesAt(Math.max(1, day - 1), p)[id];
  if (v > 0.82) return id === 'lh' ? 'Surging' : 'Peak';
  if (slope > 0.05) return 'Rising';
  if (slope < -0.05) return 'Falling';
  if (v < 0.3) return 'Low';
  return v > 0.6 ? 'High' : 'Moderate';
}

/** Typical hormone curves across one cycle, with a marker on the chosen day. */
export function HormoneChart({ params, day, width, height = 120, show = IDS, bands = true }: { params: CycleParams; day: number; width: number; height?: number; show?: HormoneId[]; bands?: boolean }) {
  const L = params.cycleLength;
  const padY = 8;
  const x = (d: number) => ((d - 1) / (L - 1)) * width;
  const y = (v: number) => padY + (1 - v) * (height - padY * 2);
  const path = (id: HormoneId) => {
    let s = '';
    for (let d = 1; d <= L; d += 0.25) s += `${s ? 'L' : 'M'}${x(d).toFixed(1)} ${y(hormonesAt(d, params)[id]).toFixed(1)}`;
    return s;
  };
  if (width <= 0) return <View style={{ height }} />;
  return (
    <Svg width={width} height={height}>
      {bands ? phaseRuns(params).map(([ph, a, b]) => <Rect key={ph + a} x={x(a - 0.5 < 1 ? 1 : a - 0.5)} y={height - 4} width={Math.max(2, x(Math.min(L, b + 0.5)) - x(a - 0.5 < 1 ? 1 : a - 0.5))} height={4} rx={2} fill={phaseTone[ph].main} opacity={0.7} />) : null}
      {show.map((id) => <Path key={id} d={path(id)} stroke={hormone[id].main} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      <Line x1={x(day)} x2={x(day)} y1={2} y2={height - 6} stroke={c.berry} strokeWidth={1.4} strokeDasharray="3 3" />
      {show.map((id) => <Circle key={id} cx={x(day)} cy={y(hormonesAt(day, params)[id])} r={4} fill="#fff" stroke={hormone[id].main} strokeWidth={2.2} />)}
    </Svg>
  );
}

/** Home card: where each hormone typically is on this day. */
export function HormonesToday({ params, day, label, onPress }: { params: CycleParams; day: number; label: string; onPress?: () => void }) {
  const [w, setW] = useState(0);
  return (
    <Glass style={{ padding: 16 }} onPress={onPress} label={`${label}. Open hormones`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Ui size={17} weight="700" color={c.berry}>{label}</Ui>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, rowGap: 8 }}>
        {IDS.map((id) => (
          <View key={id} style={{ width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: hormone[id].main }} />
            <Ui size={14} weight="600">{hormone[id].label}</Ui>
            <Ui size={14} color={c.inkSoft}>{levelWord(id, day, params)}</Ui>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 12 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <HormoneChart params={params} day={day} width={w} height={96} />
      </View>
      <Ui size={12} color={c.inkSoft} style={{ marginTop: 6 }}>Typical pattern, not your measured levels.</Ui>
    </Glass>
  );
}
