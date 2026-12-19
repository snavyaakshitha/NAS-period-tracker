import React from 'react';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { c, sans } from './tokens';
import { FollicleState } from '../engine/cycle';

/** A close-up of one ovary: small resting follicles plus today's lead follicle or corpus luteum, drawn to scale. */
export function OvaryClose({ f }: { f: FollicleState }) {
  const mm = f.ruptured ? f.corpusLuteumMm : f.follicleMm;
  const rad = Math.max(4, mm * 1.6); // 1 mm ≈ 1.6 units
  const small = [[-70, -10], [-60, 22], [-40, -34], [70, -24], [72, 18], [44, 40]];
  return (
    <Svg viewBox="0 0 300 150" width="100%" height="100%" accessibilityLabel={f.ruptured ? `Corpus luteum about ${Math.round(mm)} millimetres` : `Lead follicle about ${Math.round(mm)} millimetres`}>
      <Defs>
        <RadialGradient id="cl" cx="50%" cy="45%" r="55%"><Stop offset="0" stopColor="#F6E2B4" /><Stop offset="1" stopColor={c.gold} stopOpacity={0.55} /></RadialGradient>
        <RadialGradient id="fl" cx="45%" cy="40%" r="60%"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor="#F3E6E2" /></RadialGradient>
      </Defs>
      <Ellipse cx={150} cy={75} rx={96} ry={60} fill="#FCF4F1" stroke={c.ink} strokeWidth={1.6} />
      {small.map(([x, y], i) => <Circle key={i} cx={150 + x} cy={75 + y} r={4 + (i % 3)} fill="#fff" stroke={c.inkFaint} strokeWidth={1} />)}
      {f.ruptured
        ? <Circle cx={160} cy={72} r={rad} fill="url(#cl)" stroke={c.gold} strokeWidth={1.4} opacity={1 - f.corpusFade * 0.6} />
        : <><Circle cx={160} cy={72} r={rad} fill="url(#fl)" stroke={c.rose} strokeWidth={1.4} />{mm > 12 ? <Circle cx={160 + rad * 0.35} cy={72 - rad * 0.3} r={2.6} fill={c.rose} /> : null}</>}
      <SvgText x={150} y={147} fontSize={11} fill={c.inkSoft} textAnchor="middle" fontFamily={sans}>{`${f.ruptured ? 'Corpus luteum' : 'Lead follicle'} · about ${Math.round(mm)} mm`}</SvgText>
    </Svg>
  );
}
