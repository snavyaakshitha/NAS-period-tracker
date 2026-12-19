import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';
import { CycleParams, GardenState, gardenState, normalizeParams } from '../engine/cycle';
import { Structure } from '../content/explain';

const OUTER = 'M122 96 C112 150 138 222 168 252 L192 252 C222 222 248 150 238 96 C222 66 138 66 122 96 Z';
const CAV = 'M140 100 C134 145 152 200 172 228 L188 228 C208 200 226 145 220 100 C208 84 152 84 140 100 Z';
const TUBE_L = [{ x: 98, y: 100 }, { x: 106, y: 52 }, { x: 134, y: 56 }, { x: 142, y: 100 }];
const TUBE_R = [{ x: 262, y: 100 }, { x: 254, y: 52 }, { x: 226, y: 56 }, { x: 218, y: 100 }];
const OV_L = { x: 66, y: 116 };
const OV_R = { x: 296, y: 116 };

type P = { x: number; y: number };
const bez = (p: P[], t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t * t * t * p[3].x,
    y: u * u * u * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t * t * t * p[3].y,
  };
};
const tubePath = (p: P[]) => `M${p[0].x} ${p[0].y} C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

interface Props {
  day: number; // shown (eased) day
  params: Partial<CycleParams>;
  t: number; // seconds
  onSelect: (s: Structure) => void;
  /** Reduce motion: freeze particles. */
  still?: boolean;
}

/** The hero scene: ovary + egg, tubes, uterus + lining, cervix + mucus. Pure function of (day, params, t). */
export function Scene({ day, params, t, onSelect, still }: Props) {
  const p = normalizeParams(params);
  const g: GardenState = gardenState(day, p);
  const ov = g.ovulationDay;
  const breathe = still ? 0 : Math.sin(t * 1.4);
  const px = g.endometriumMm * 1.55;
  const shed = g.shedding;

  // ---- follicle / egg ----
  const f = g.follicle;
  const fR = f.ruptured ? 0 : 3 + f.follicleMm * 0.62;
  const fPos = { x: OV_L.x - 4, y: OV_L.y - 6 };
  let eggPos: P | null = null; let eggOpacity = 1;
  const st = g.egg.state;
  if (st === 'maturing' || st === 'resting') eggPos = fPos;
  else if (st === 'releasing') {
    const k = clamp01((g.day - (ov - 0.2)) / 0.55);
    const to = TUBE_L[0];
    eggPos = { x: lerp(fPos.x, to.x, k * k), y: lerp(fPos.y, to.y, k * k) - Math.sin(k * Math.PI) * 10 };
  } else if (st === 'travelling') eggPos = bez(TUBE_L, g.egg.tubeProgress);
  else if (st === 'dissolving') { eggPos = bez(TUBE_L, 1); eggOpacity = clamp01(1 - (g.day - (ov + 1.6)) / 1); }
  if (st === 'resting') eggOpacity = 0.0; // tiny pool eggs are drawn separately
  const burst = f.ruptured ? clamp01(1 - (g.day - ov) / 1.2) : clamp01((g.day - (ov - 0.8)) / 0.8) * 0.6;
  const poolFade = f.ruptured ? 0 : clamp01(1 - (g.day - 4) / 4);

  // ---- mucus ----
  const m = g.mucus;
  const strands = 4;

  // ---- particles ----
  const particles = Array.from({ length: 14 }, (_, i) => {
    const bx = (i * 83) % 340 + 10; const by = (i * 47) % 300 + 12;
    return { x: bx + (still ? 0 : Math.sin(t * 0.5 + i) * 6), y: by + (still ? 0 : Math.cos(t * 0.4 + i * 1.7) * 5), r: 1.2 + (i % 3) * 0.7 };
  });

  const luteumColor = g.follicle.corpusFade;
  const shedRibbons = shed > 0.04 ? Array.from({ length: 6 }, (_, i) => {
    const prog = still ? (i / 6) : ((t * 0.16 + i * 0.17) % 1);
    const y0 = 118 + i * 5; const y1 = Math.min(318, y0 + (200 * prog));
    let d = `M${176 + i * 2.2} ${y0}`;
    for (let y = y0 + 10; y <= y1; y += 10) d += ` L${180 + (i - 2.5) * 5 + Math.sin(y * 0.09 + (still ? 0 : t * 1.3) + i) * (6 + (y - 120) * 0.02)} ${y}`;
    return { d, o: shed * (1 - prog * 0.7), w: 2 + (i % 3) };
  }) : [];

  return (
    <Svg viewBox="0 0 360 330" width="100%" height="100%" accessibilityLabel={`Inner garden for cycle day ${Math.round(g.day)}`}>
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFF9EF" /><Stop offset="1" stopColor="#FBEBD3" /></LinearGradient>
        <RadialGradient id="pearl" cx="0.35" cy="0.3" r="0.8"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="0.6" stopColor="#FFF3DE" /><Stop offset="1" stopColor="#E9D6BD" /></RadialGradient>
        <RadialGradient id="lantern" cx="0.5" cy="0.45" r="0.6"><Stop offset="0" stopColor="#FFE9A8" /><Stop offset="0.6" stopColor="#F2A93B" /><Stop offset="1" stopColor="#E26A5C" /></RadialGradient>
        <RadialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><Stop offset="0" stopColor="#F6D58A" stopOpacity="0.9" /><Stop offset="1" stopColor="#F6D58A" stopOpacity="0" /></RadialGradient>
        <RadialGradient id="matchaGlow" cx="0.5" cy="0.5" r="0.5"><Stop offset="0" stopColor="#A8C686" stopOpacity="0.35" /><Stop offset="1" stopColor="#A8C686" stopOpacity="0" /></RadialGradient>
        <LinearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#F3B7B5" /><Stop offset="1" stopColor="#E58E95" /></LinearGradient>
        <LinearGradient id="mucusGloss" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" /><Stop offset="0.5" stopColor="#DDF2F6" stopOpacity="0.8" /><Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.9" /></LinearGradient>
        <ClipPath id="cav"><Path d={CAV} /></ClipPath>
      </Defs>

      <Rect x="0" y="0" width="360" height="330" rx="26" fill="url(#bg)" />
      <Circle cx="70" cy="60" r="90" fill="url(#matchaGlow)" />
      <Circle cx="300" cy="260" r="100" fill="url(#matchaGlow)" />
      {particles.map((q, i) => <Circle key={i} cx={q.x} cy={q.y} r={q.r} fill={i % 2 ? colors.matcha : colors.strawberrySoft} opacity={0.5} />)}

      {/* fertile window halo */}
      {g.inFertileWindow ? <Ellipse cx={OV_L.x} cy={OV_L.y} rx={58 + breathe * 3} ry={48 + breathe * 3} fill="url(#glow)" opacity={0.7} /> : null}

      {/* ---------- tubes ---------- */}
      {[TUBE_L, TUBE_R].map((tp, i) => (
        <G key={i}>
          <Path d={tubePath(tp)} stroke={colors.cocoa} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.85} />
          <Path d={tubePath(tp)} stroke="#F5C6C9" strokeWidth={7.5} strokeLinecap="round" fill="none" />
          {/* fimbriae */}
          {[-1, 0, 1].map((k) => <Line key={k} x1={tp[0].x} y1={tp[0].y} x2={tp[0].x + (i ? 1 : -1) * 3 + k * 6} y2={tp[0].y + 8} stroke={colors.cocoa} strokeWidth={2} strokeLinecap="round" opacity={0.7} />)}
        </G>
      ))}

      {/* ---------- ovaries ---------- */}
      <G onPress={() => onSelect('ovary')} accessibilityLabel="Ovary">
        <Ellipse cx={OV_L.x} cy={OV_L.y} rx={42} ry={32} fill={colors.oat} stroke={colors.cocoa} strokeWidth={2.2} />
        <Ellipse cx={OV_L.x + 0.8} cy={OV_L.y - 0.6} rx={42} ry={32} fill="none" stroke={colors.cocoa} strokeWidth={1} opacity={0.35} />
        {/* resting pool of small follicles */}
        {[[-22, 6, 4], [-8, 16, 3.4], [18, 12, 4], [24, -6, 3], [8, 2, 3]].map(([dx, dy, r], i) => (
          <Circle key={i} cx={OV_L.x + dx} cy={OV_L.y + dy} r={r} fill="#FFF3DE" stroke={colors.cocoa} strokeWidth={1} opacity={0.35 + 0.65 * poolFade} />
        ))}
        {/* dominant follicle */}
        {!f.ruptured && fR > 0 ? (
          <G>
            <Circle cx={fPos.x} cy={fPos.y} r={fR + 2 + breathe * 0.6} fill="#FFFDF7" stroke={colors.cocoa} strokeWidth={1.8} />
            <Circle cx={fPos.x} cy={fPos.y} r={fR - 1} fill="#FFF3DE" opacity={0.9} />
          </G>
        ) : null}
        {/* ovulation burst */}
        {burst > 0.02 ? [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const a = (k / 8) * Math.PI * 2 + (still ? 0 : t * 0.4);
          const r1 = 16 + (f.ruptured ? (1 - burst) * 16 : 0); const r2 = r1 + 8 * burst + 3;
          return <Line key={k} x1={fPos.x + Math.cos(a) * r1} y1={fPos.y + Math.sin(a) * r1} x2={fPos.x + Math.cos(a) * r2} y2={fPos.y + Math.sin(a) * r2} stroke={colors.gold} strokeWidth={2.2} strokeLinecap="round" opacity={burst} />;
        }) : null}
        {/* corpus luteum lantern */}
        {f.ruptured ? (() => {
          const r = 4 + f.corpusLuteumMm * 0.5; const gl = 1 + breathe * 0.06;
          return (
            <G opacity={0.35 + 0.65 * luteumColor}>
              <Circle cx={fPos.x} cy={fPos.y} r={r * 2.2 * gl} fill="url(#glow)" opacity={luteumColor} />
              <Line x1={fPos.x} y1={fPos.y - r - 6} x2={fPos.x} y2={fPos.y - r + 1} stroke={colors.cocoa} strokeWidth={2} strokeLinecap="round" />
              <Ellipse cx={fPos.x} cy={fPos.y} rx={r * 0.9 * gl} ry={r * gl} fill="url(#lantern)" stroke={colors.cocoa} strokeWidth={1.8} />
              <Line x1={fPos.x - r * 0.45} y1={fPos.y - r * 0.5} x2={fPos.x - r * 0.45} y2={fPos.y + r * 0.5} stroke="#FFF3DE" strokeWidth={1.4} opacity={0.6} strokeLinecap="round" />
            </G>
          );
        })() : null}
      </G>
      <G onPress={() => onSelect('ovary')}>
        <Ellipse cx={OV_R.x} cy={OV_R.y} rx={30} ry={24} fill={colors.oat} stroke={colors.cocoa} strokeWidth={2} opacity={0.9} />
        {[[-8, 4, 3.4], [8, -4, 3], [10, 8, 2.6]].map(([dx, dy, r], i) => <Circle key={i} cx={OV_R.x + dx} cy={OV_R.y + dy} r={r} fill="#FFF3DE" stroke={colors.cocoa} strokeWidth={0.9} opacity={0.6} />)}
      </G>

      {/* ---------- uterus ---------- */}
      <G onPress={() => onSelect('uterus')} accessibilityLabel="Uterus">
        <Path d={OUTER} fill="url(#wall)" stroke={colors.cocoa} strokeWidth={2.4} strokeLinejoin="round" />
        <Path d={OUTER} fill="none" stroke={colors.cocoa} strokeWidth={1} opacity={0.3} transform="translate(1.2 -1)" />
        <Path d={CAV} fill="#FFF0EA" />
        <G clipPath="url(#cav)">
          <Path d={CAV} fill="none" stroke={colors.matcha} strokeWidth={px * 2} strokeLinejoin="round" />
          <Path d={CAV} fill="none" stroke={colors.matchaMoss} strokeWidth={Math.min(px, 5) * 2} strokeLinejoin="round" />
          <Path d={CAV} fill="none" stroke={colors.cream} strokeWidth={Math.max(0, px - 4) * 1.2} strokeDasharray="1.5 7" strokeLinecap="round" opacity={0.75} />
          {shed > 0.01 ? <Path d={CAV} fill="none" stroke={colors.strawberry} strokeWidth={px * 2} opacity={shed * 0.55} /> : null}
          {shed > 0.3 ? <Rect x={130} y={90} width={100} height={140} fill={colors.strawberrySoft} opacity={shed * 0.4} /> : null}
        </G>
        <Path d={CAV} fill="none" stroke={colors.cocoa} strokeWidth={1.2} opacity={0.4} />
      </G>
      {shedRibbons.map((r, i) => <Path key={i} d={r.d} stroke={colors.strawberry} strokeWidth={r.w} strokeLinecap="round" fill="none" opacity={r.o} />)}

      {/* ---------- egg in flight ---------- */}
      {eggPos && eggOpacity > 0.01 ? (
        <G onPress={() => onSelect('egg')} accessibilityLabel="Egg" opacity={eggOpacity}>
          <Circle cx={eggPos.x} cy={eggPos.y} r={11 + breathe} fill="url(#glow)" />
          <Circle cx={eggPos.x} cy={eggPos.y} r={st === 'maturing' ? 5 + (g.day / ov) * 1.5 : 5.2} fill="url(#pearl)" stroke={colors.cocoa} strokeWidth={1.4} />
          <Circle cx={eggPos.x - 1.6} cy={eggPos.y - 1.8} r={1.3} fill="#FFFFFF" />
          {/* big invisible hit target */}
          <Circle cx={eggPos.x} cy={eggPos.y} r={16} fill="transparent" />
        </G>
      ) : (
        <Circle cx={fPos.x} cy={fPos.y} r={14} fill="transparent" onPress={() => onSelect('egg')} />
      )}

      {/* ---------- cervix + mucus ---------- */}
      <G onPress={() => onSelect('cervix')} accessibilityLabel="Cervix and mucus">
        <Rect x={166} y={244} width={28} height={38} rx={13} fill="#F0A7A7" stroke={colors.cocoa} strokeWidth={2.2} />
        <Line x1={180} y1={250} x2={180} y2={282} stroke={colors.cocoa} strokeWidth={2.2} strokeDasharray="1 5" strokeLinecap="round" opacity={0.55} />
        {/* gate lines: cervix opens a little as ovulation nears */}
        <Ellipse cx={180} cy={283} rx={5 + m.stretch * 4} ry={3 + m.stretch * 1.4} fill="#C45C6A" stroke={colors.cocoa} strokeWidth={1.6} />
        <Rect x={150} y={282} width={60} height={46} fill="transparent" />
        {m.stage === 'dry' ? [0, 1, 2].map((k) => <Circle key={k} cx={174 + k * 6} cy={296 + (k % 2) * 4} r={1.3} fill={colors.oatDeep} opacity={0.6} />) : null}
        {m.stage === 'sticky' ? [0, 1, 2].map((k) => <Ellipse key={k} cx={171 + k * 9} cy={296 + (k % 2) * 5 + Math.sin(t + k) * (still ? 0 : 0.6)} rx={4.5} ry={3.4} fill="#FFF8EC" stroke={colors.oatDeep} strokeWidth={1.1} />) : null}
        {m.stage === 'creamy' ? (
          <Path d={`M168 286 C166 300 172 312 180 310 C190 312 196 300 192 286 Z`} fill="#FFFCF4" stroke={colors.oatDeep} strokeWidth={1.4} transform={`scale(1 ${1 + (still ? 0 : Math.sin(t * 1.2) * 0.03)})`} />
        ) : null}
        {m.stage === 'eggwhite' ? Array.from({ length: strands }, (_, i) => {
          const len = 20 + 38 * m.stretch; const sw = (still ? 0 : Math.sin(t * 1.6 + i)) * 4;
          const x0 = 174 + i * 4;
          return (
            <G key={i}>
              <Path d={`M${x0} 286 C${x0 - 8 + sw} ${286 + len * 0.4} ${x0 + 9 - sw} ${286 + len * 0.7} ${x0 + sw * 0.5} ${286 + len}`} stroke={colors.cocoa} strokeWidth={4.6} fill="none" strokeLinecap="round" opacity={0.25} />
              <Path d={`M${x0} 286 C${x0 - 8 + sw} ${286 + len * 0.4} ${x0 + 9 - sw} ${286 + len * 0.7} ${x0 + sw * 0.5} ${286 + len}`} stroke="url(#mucusGloss)" strokeWidth={3.4} fill="none" strokeLinecap="round" />
              <Circle cx={x0 + sw * 0.5} cy={286 + len} r={2.4} fill="#FFFFFF" stroke={colors.oatDeep} strokeWidth={0.8} />
            </G>
          );
        }) : null}
        {m.stage === 'thick' ? (
          <G>
            <Rect x={172} y={286} width={16} height={14} rx={5} fill="#FFF3DE" stroke={colors.oatDeep} strokeWidth={1.4} />
            <Line x1={175} y1={291} x2={185} y2={291} stroke={colors.oatDeep} strokeWidth={1} />
            <Line x1={175} y1={295} x2={185} y2={295} stroke={colors.oatDeep} strokeWidth={1} />
          </G>
        ) : null}
      </G>

      {/* labels */}
      <G opacity={0.75}>
        <SceneLabel x={30} y={166} text="ovary" />
        <SceneLabel x={218} y={238} text="uterus" anchor="start" />
        <SceneLabel x={218} y={296} text="cervix" anchor="start" />
      </G>
    </Svg>
  );
}

import { Text as SvgText } from 'react-native-svg';
function SceneLabel({ x, y, text, anchor = 'start' }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' }) {
  return <SvgText x={x} y={y} fontSize={11} fill={colors.cocoaSoft} textAnchor={anchor} fontStyle="italic">{text}</SvgText>;
}
