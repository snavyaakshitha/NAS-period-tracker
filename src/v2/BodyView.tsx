import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { c, sans } from './tokens';
import { CycleParams, gardenState, normalizeParams } from '../engine/cycle';

// Line-art body view: calm, labelled, never graphic. Pure function of (day, params, t).
const OUTER = 'M128 74 C118 118 142 160 160 180 L160 204 C160 214 180 214 180 204 L180 180 C198 160 222 118 212 74 C206 50 134 50 128 74 Z';
const CAV = 'M140 80 C136 114 152 148 165 166 L175 166 C188 148 204 114 200 80 C193 66 147 66 140 80 Z';
const TUBE_L = [{ x: 76, y: 74 }, { x: 88, y: 52 }, { x: 110, y: 52 }, { x: 130, y: 73 }];
const TUBE_R = [{ x: 264, y: 74 }, { x: 252, y: 52 }, { x: 230, y: 52 }, { x: 210, y: 73 }];
const OV_L = { x: 64, y: 94 }, OV_R = { x: 276, y: 94 };
type P = { x: number; y: number };
const bez = (p: P[], t: number): P => { const u = 1 - t; return { x: u ** 3 * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t ** 3 * p[3].x, y: u ** 3 * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t ** 3 * p[3].y }; };
const tube = (p: P[]) => `M${p[0].x} ${p[0].y} C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function liningWords(mm: number, phase: string): string {
  if (phase === 'menstrual') return 'shedding';
  if (mm < 6) return 'thin, rebuilding';
  if (mm < 10) return 'growing';
  return phase === 'luteal' ? 'thick and soft' : 'thick';
}

export function BodyView({ day, params, t = 0, labels = true, still }: { day: number; params: Partial<CycleParams>; t?: number; labels?: boolean; still?: boolean }) {
  const p = normalizeParams(params);
  const g = gardenState(day, p);
  const ov = g.ovulationDay;
  const br = still ? 0 : Math.sin(t * 1.3);
  const px = g.endometriumMm * 1.05;
  const f = g.follicle;
  const fPos = { x: OV_L.x - 1, y: OV_L.y - 1 };
  const fR = f.ruptured ? 0 : 2 + f.follicleMm * 0.45;

  let egg: P | null = null; let eggO = 1;
  const st = g.egg.state;
  if (st === 'maturing') egg = fPos;
  else if (st === 'releasing') { const k = clamp01((g.day - (ov - 0.2)) / 0.55); egg = { x: fPos.x + (TUBE_L[0].x - fPos.x) * k, y: fPos.y + (TUBE_L[0].y - fPos.y) * k }; }
  else if (st === 'travelling') egg = bez(TUBE_L, g.egg.tubeProgress);
  else if (st === 'dissolving') { egg = bez(TUBE_L, 1); eggO = clamp01(1 - (g.day - (ov + 1.6))); }

  const shed = g.shedding;
  const drops = shed > 0.15 ? Array.from({ length: 4 }, (_, i) => {
    const k = still ? i / 4 : (t * 0.12 + i / 4) % 1;
    return { y: 150 + k * 70, x: 170 + Math.sin(k * 6 + i) * 3, o: shed * 0.55 * (1 - k) };
  }) : [];

  const ovaryLabel = f.ruptured ? (f.corpusFade > 0.5 ? 'Corpus luteum' : 'Corpus luteum, fading') : st === 'maturing' && f.follicleMm > 17 ? 'Egg almost ready' : 'Follicle growing';
  const ovarySub = f.ruptured ? 'making progesterone' : `${Math.round(f.follicleMm)} mm`;

  return (
    <Svg viewBox="0 30 340 194" width="100%" height="100%" accessibilityLabel={`Your body on cycle day ${Math.round(g.day)}. Lining about ${Math.round(g.endometriumMm)} millimetres. ${ovaryLabel}.`}>
      <Defs>
        <LinearGradient id="lin" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c.lining} /><Stop offset="1" stopColor={c.liningDeep} /></LinearGradient>
        <RadialGradient id="cl" cx="0.5" cy="0.5" r="0.5"><Stop offset="0" stopColor={c.gold} stopOpacity="0.45" /><Stop offset="1" stopColor={c.gold} stopOpacity="0" /></RadialGradient>
        <RadialGradient id="pearl" cx="0.38" cy="0.32" r="0.7"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor="#EADFD3" /></RadialGradient>
        <ClipPath id="cav"><Path d={CAV} /></ClipPath>
      </Defs>

      {/* tubes */}
      <Path d={tube(TUBE_L)} stroke={c.ink} strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Path d={tube(TUBE_R)} stroke={c.ink} strokeWidth={1.4} fill="none" strokeLinecap="round" />

      {/* ovaries */}
      <Ellipse cx={OV_R.x} cy={OV_R.y} rx={19} ry={13} fill={c.surface} stroke={c.ink} strokeWidth={1.4} />
      <Circle cx={OV_R.x - 5} cy={OV_R.y + 2} r={2.6} stroke={c.inkFaint} strokeWidth={1} fill="none" />
      <Circle cx={OV_R.x + 6} cy={OV_R.y - 3} r={2.2} stroke={c.inkFaint} strokeWidth={1} fill="none" />
      <Ellipse cx={OV_L.x} cy={OV_L.y} rx={21} ry={15} fill={c.surface} stroke={c.ink} strokeWidth={1.4} />
      {!f.ruptured ? <Circle cx={fPos.x} cy={fPos.y} r={fR + br * 0.3} fill="#FFFDF9" stroke={c.ink} strokeWidth={1.1} /> : null}
      {f.ruptured ? (
        <G opacity={0.4 + 0.6 * f.corpusFade}>
          <Circle cx={fPos.x} cy={fPos.y} r={(9 + f.corpusLuteumMm * 0.4) * (1 + br * 0.05)} fill="url(#cl)" />
          <Circle cx={fPos.x} cy={fPos.y} r={3 + f.corpusLuteumMm * 0.3} fill={c.goldSoft} stroke={c.gold} strokeWidth={1.3} />
        </G>
      ) : null}

      {/* uterus */}
      <Path d={OUTER} fill="#FDF5F3" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" />
      <G clipPath="url(#cav)">
        <Path d={CAV} fill="none" stroke="url(#lin)" strokeWidth={px * 2} opacity={shed > 0.15 ? 0.55 : 0.95} />
        <Path d={CAV} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(0, px - 4) * 1.4} strokeDasharray="1 6" strokeLinecap="round" opacity={0.6} />
      </G>
      <Path d={CAV} fill="none" stroke={c.ink} strokeWidth={0.8} opacity={0.35} />
      {drops.map((d, i) => <Circle key={i} cx={d.x} cy={d.y} r={2.2} fill={c.liningDeep} opacity={d.o} />)}

      {/* egg */}
      {egg && eggO > 0.02 ? <G opacity={eggO}><Circle cx={egg.x} cy={egg.y} r={7 + br} fill={c.goldSoft} opacity={0.6} /><Circle cx={egg.x} cy={egg.y} r={3.6} fill="url(#pearl)" stroke={c.ink} strokeWidth={0.9} /></G> : null}

      {labels ? (
        <G>
          <Line x1={OV_L.x} y1={OV_L.y + 16} x2={OV_L.x} y2={140} stroke={c.inkFaint} strokeWidth={0.8} />
          <SvgText x={14} y={156} fontSize={12} fontWeight="600" fill={c.ink} fontFamily={sans}>{st === 'travelling' ? 'Egg on its way' : ovaryLabel}</SvgText>
          <SvgText x={14} y={172} fontSize={11.5} fill={c.inkSoft} fontFamily={sans}>{st === 'travelling' ? 'lives about 12–24 h' : ovarySub}</SvgText>
          <Line x1={198} y1={112} x2={262} y2={140} stroke={c.inkFaint} strokeWidth={0.8} />
          <SvgText x={326} y={156} fontSize={12} fontWeight="600" fill={c.ink} textAnchor="end" fontFamily={sans}>Lining</SvgText>
          <SvgText x={326} y={172} fontSize={11.5} fill={c.inkSoft} textAnchor="end" fontFamily={sans}>{`${Math.round(g.endometriumMm)} mm · ${liningWords(g.endometriumMm, g.phase)}`}</SvgText>
        </G>
      ) : null}
    </Svg>
  );
}
