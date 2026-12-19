import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { c, hormone, HormoneId, phase as phaseTone, sans } from './tokens';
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

/** Typical hormone curves across a range of cycle days, with a marker on the chosen day. */
export function HormoneChart({ params, day, width, height = 120, show = IDS, bands = true, from = 1, to, fill, events, axis }: {
  params: CycleParams; day: number | null; width: number; height?: number; show?: HormoneId[]; bands?: boolean;
  from?: number; to?: number; fill?: boolean; events?: { id: string; day: number; hormone: HormoneId }[]; axis?: boolean;
}) {
  const L = params.cycleLength;
  const a = Math.max(1, from); const b = Math.max(a + 1, Math.min(L, to ?? L));
  const axisH = axis ? 18 : 0;
  const plotH = height - axisH;
  const padY = 10;
  const x = (d: number) => ((d - a) / (b - a)) * width;
  const y = (v: number) => padY + (1 - v) * (plotH - padY * 2);
  const pts = (id: HormoneId) => { const out: string[] = []; for (let d = a; d <= b + 1e-6; d += 0.25) out.push(`${x(d).toFixed(1)} ${y(hormonesAt(d, params)[id]).toFixed(1)}`); return out; };
  if (width <= 0) return <View style={{ height }} />;
  const inRange = day != null && day >= a && day <= b;
  const ticks = axis ? Array.from(new Set([a, Math.round(a + (b - a) / 3), Math.round(a + (2 * (b - a)) / 3), b])) : [];
  return (
    <Svg width={width} height={height}>
      {bands ? phaseRuns(params).filter(([, s1, e1]) => e1 >= a && s1 <= b).map(([ph, s1, e1]) => {
        const x0 = x(Math.max(a, s1 - 0.5)); const x1 = x(Math.min(b, e1 + 0.5));
        return <Rect key={ph + s1} x={x0} y={plotH - 4} width={Math.max(2, x1 - x0)} height={4} rx={2} fill={phaseTone[ph].main} opacity={0.7} />;
      }) : null}
      {fill ? show.map((id) => { const p = pts(id); return <Path key={'f' + id} d={`M${x(a)} ${plotH - 4}L${p.join('L')}L${x(b)} ${plotH - 4}Z`} fill={hormone[id].main} opacity={0.12} />; }) : null}
      {show.map((id) => <Path key={id} d={'M' + pts(id).join('L')} stroke={hormone[id].main} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      {events?.filter((e) => e.day >= a && e.day <= b).map((e, i) => (
        <G key={e.id}>
          <Circle cx={x(e.day)} cy={y(hormonesAt(e.day, params)[e.hormone])} r={9} fill="#fff" stroke={c.berry} strokeWidth={1.4} />
          <SvgText x={x(e.day)} y={y(hormonesAt(e.day, params)[e.hormone]) + 4} fontSize={11} fontFamily={sans} fontWeight="700" fill={c.berry} textAnchor="middle">{String(i + 1)}</SvgText>
        </G>
      ))}
      {inRange ? <Line x1={x(day!)} x2={x(day!)} y1={2} y2={plotH - 6} stroke={c.berry} strokeWidth={1.4} strokeDasharray="3 3" /> : null}
      {inRange ? show.map((id) => <Circle key={id} cx={x(day!)} cy={y(hormonesAt(day!, params)[id])} r={4} fill="#fff" stroke={hormone[id].main} strokeWidth={2.2} />) : null}
      {ticks.map((t, i) => <SvgText key={t} x={x(t)} y={height - 3} fontSize={11} fontFamily={sans} fill={t === day ? c.berry : c.inkSoft} fontWeight={t === day ? '700' : '400'} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>{`Day ${t}`}</SvgText>)}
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
