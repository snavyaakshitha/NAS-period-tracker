import React, { useMemo, useRef } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { c, phase as phaseTone } from './tokens';
import { CycleParams, phaseOf, PhaseId } from '../engine/cycle';

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = pt(cx, cy, r, a0); const [x1, y1] = pt(cx, cy, r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

/** Runs of consecutive days in the same phase: [phase, firstDay, lastDay]. */
export function phaseRuns(p: CycleParams): [PhaseId, number, number][] {
  const out: [PhaseId, number, number][] = [];
  for (let d = 1; d <= p.cycleLength; d++) {
    const ph = phaseOf(d, p); const last = out[out.length - 1];
    if (last && last[0] === ph) last[2] = d; else out.push([ph, d, d]);
  }
  return out;
}

/**
 * The cycle as a ring coloured by phase. Drag around it (or use the accessibility actions)
 * to look at any day; the parent decides what to show in the middle.
 */
export function CycleRing({ size, params, day, today, onDay, children, glow }: {
  size: number; params: CycleParams; day: number; today: number | null; onDay: (d: number) => void; children: React.ReactNode;
  glow?: number[]; // days the user looked after themselves (tried something from "How are you feeling?")
}) {
  const L = params.cycleLength;
  const stroke = Math.round(size * 0.055);
  const R = size / 2 - stroke - 6;
  const cx = size / 2; const cy = size / 2;
  const per = 360 / L;
  const runs = useMemo(() => phaseRuns(params), [params]);
  const dayFromPoint = (x: number, y: number) => {
    let a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90; if (a < 0) a += 360;
    return Math.min(L, Math.floor(a / per) + 1);
  };
  const onDayRef = useRef(onDay); onDayRef.current = onDay;
  const geo = useRef({ cx, cy, R }); geo.current = { cx, cy, R };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: (e) => { const { locationX: x, locationY: y } = e.nativeEvent; const g = geo.current; return Math.hypot(x - g.cx, y - g.cy) > g.R * 0.62; },
    onMoveShouldSetPanResponder: () => false,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => onDayRef.current(dayFromPoint(e.nativeEvent.locationX, e.nativeEvent.locationY)),
    onPanResponderMove: (e) => onDayRef.current(dayFromPoint(e.nativeEvent.locationX, e.nativeEvent.locationY)),
  }), [L, size]); // eslint-disable-line react-hooks/exhaustive-deps

  const mid = (d: number) => (d - 0.5) * per;
  const [mx, my] = pt(cx, cy, R, mid(day));
  const tp = today != null && today <= L ? pt(cx, cy, R, mid(today)) : null;
  const gap = Math.min(2.2, per * 0.35);
  return (
    <View
      {...pan.panHandlers}
      accessible accessibilityRole="adjustable" accessibilityLabel={`Cycle ring. Showing day ${day} of ${L}. Swipe up or down to change the day.`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onDay(e.nativeEvent.actionName === 'increment' ? Math.min(L, day + 1) : Math.max(1, day - 1))}
      style={[{ width: size, height: size, alignSelf: 'center' }, Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none', cursor: 'pointer' } as any) : null]}>
      <Svg width={size} height={size} pointerEvents="none">
        <Defs>
          <RadialGradient id="disc" cx="50%" cy="45%" r="55%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" /><Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.45" />
          </RadialGradient>
        </Defs>
        <Circle cx={cx} cy={cy} r={R + stroke / 2 + 4} fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.8)" strokeWidth={1} />
        <Circle cx={cx} cy={cy} r={R - stroke / 2 - 8} fill="url(#disc)" stroke="rgba(255,255,255,0.9)" strokeWidth={1} />
        <G>
          {runs.map(([ph, a, b]) => (
            <Path key={ph + a} d={arc(cx, cy, R, (a - 1) * per + gap / 2, b * per - gap / 2)} stroke={phaseTone[ph].main} strokeOpacity={0.9} strokeWidth={stroke} strokeLinecap="round" fill="none" />
          ))}
        </G>
        {(glow ?? []).filter((g) => g >= 1 && g <= L).map((g) => {
          const [gx, gy] = pt(cx, cy, R, mid(g));
          return (
            <G key={'g' + g}>
              <Circle cx={gx} cy={gy} r={stroke * 0.95} fill="#FFFFFF" opacity={0.35} />
              <Circle cx={gx} cy={gy} r={stroke * 0.38} fill="#FFFFFF" opacity={0.95} />
              <Circle cx={gx} cy={gy} r={stroke * 0.16} fill={c.gold} />
            </G>
          );
        })}
        {tp && today !== day ? <Circle cx={tp[0]} cy={tp[1]} r={stroke * 0.28} fill="#fff" /> : null}
        <Circle cx={mx} cy={my} r={stroke * 0.85} fill="#fff" stroke={c.berry} strokeWidth={3.5} />
        <Circle cx={mx} cy={my} r={stroke * 0.3} fill={c.berry} />
      </Svg>
      <View pointerEvents="box-none" style={{ position: 'absolute', left: cx - (R - stroke), top: cy - (R - stroke), width: 2 * (R - stroke), height: 2 * (R - stroke), alignItems: 'center', justifyContent: 'center', paddingHorizontal: size * 0.06 }}>
        {children}
      </View>
    </View>
  );
}
