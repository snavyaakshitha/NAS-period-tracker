import React from 'react';
import Svg, { ClipPath, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText, Circle } from 'react-native-svg';
import { colors, hormoneColors, phaseColors } from '../theme';
import { CycleParams, hormonesAt, normalizeParams, phaseOf, PhaseId } from '../engine/cycle';
import { Structure } from '../content/explain';

const W = 360, H = 138, L = 12, R = 348, TOP = 14, BASE = 108;

interface Props { day: number; params: Partial<CycleParams>; t: number; onSelect: (s: Structure) => void; still?: boolean }
const KEYS = [
  { k: 'fsh', s: 'fsh' as Structure, color: hormoneColors.fsh, w: 3 },
  { k: 'estrogen', s: 'estrogen' as Structure, color: hormoneColors.estrogen, w: 4 },
  { k: 'progesterone', s: 'progesterone' as Structure, color: hormoneColors.progesterone, w: 4 },
  { k: 'lh', s: 'lh' as Structure, color: hormoneColors.lh, w: 3 },
] as const;

export function Tides({ day, params, t, onSelect, still }: Props) {
  const p = normalizeParams(params);
  const n = p.cycleLength;
  const x = (d: number) => L + ((d - 1) / (n - 1)) * (R - L);
  const px = x(Math.min(day, n));
  const paths = KEYS.map((key, idx) => {
    let d = '';
    for (let i = 1; i <= n * 2 - 1; i++) {
      const dd = 1 + (i - 1) / 2;
      const v = hormonesAt(dd, p)[key.k];
      const wave = still ? 0 : Math.sin(dd * 0.9 + t * 1.1 + idx * 1.7) * 1.4;
      const y = BASE - v * (BASE - TOP) + wave;
      d += `${i === 1 ? 'M' : 'L'}${x(dd).toFixed(1)} ${y.toFixed(1)} `;
    }
    return d;
  });
  const bands: { from: number; to: number; ph: PhaseId }[] = [];
  for (let dd = 1; dd <= n; dd++) {
    const ph = phaseOf(dd, p);
    const last = bands[bands.length - 1];
    if (last && last.ph === ph) last.to = dd; else bands.push({ from: dd, to: dd, ph });
  }
  const h = hormonesAt(day, p);
  return (
    <Svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" accessibilityLabel="Hormone tides across the cycle">
      <Defs>
        <ClipPath id="past"><Rect x={0} y={0} width={px} height={H} /></ClipPath>
        <ClipPath id="future"><Rect x={px} y={0} width={W - px} height={H} /></ClipPath>
        <LinearGradient id="tideBg" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFFBF3" /><Stop offset="1" stopColor="#F6EAD6" /></LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} rx={20} fill="url(#tideBg)" />
      {bands.map((b, i) => (
        <Rect key={i} x={x(b.from) - 0.5 * (R - L) / (n - 1)} y={BASE + 8} width={Math.max(2, (b.to - b.from + 1) * (R - L) / (n - 1))} height={7} rx={3.5} fill={phaseColors[b.ph]} opacity={0.85} />
      ))}
      <Line x1={L} y1={BASE} x2={R} y2={BASE} stroke={colors.oatDeep} strokeWidth={1} strokeDasharray="2 5" />
      {/* ribbons: bright where we have been, soft where we are going */}
      {KEYS.map((key, i) => (
        <G key={key.k}>
          <G clipPath="url(#future)" opacity={0.33}><Path d={paths[i]} stroke={key.color} strokeWidth={key.w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>
          <G clipPath="url(#past)"><Path d={paths[i]} stroke={colors.cocoa} strokeWidth={key.w + 1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.18} /><Path d={paths[i]} stroke={key.color} strokeWidth={key.w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>
          <Path d={paths[i]} stroke="transparent" strokeWidth={16} fill="none" onPress={() => onSelect(key.s)} />
          <Circle cx={px} cy={BASE - h[key.k] * (BASE - TOP)} r={4.5 + (still ? 0 : Math.sin(t * 2.2 + i) * 0.8)} fill={key.color} stroke={colors.cocoa} strokeWidth={1.4} />
        </G>
      ))}
      <Line x1={px} y1={TOP - 6} x2={px} y2={BASE + 4} stroke={colors.cocoa} strokeWidth={1.4} strokeDasharray="3 4" opacity={0.6} />
      <SvgText x={Math.min(Math.max(px, 18), W - 18)} y={H - 6} fontSize={11} fontWeight="bold" fill={colors.cocoa} textAnchor="middle">Day {Math.round(day)}</SvgText>
    </Svg>
  );
}
