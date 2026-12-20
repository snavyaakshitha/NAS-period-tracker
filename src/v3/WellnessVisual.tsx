// Moving pictures for the Health & Wellness guides. Each one is a still illustration with the
// day's typical changes animated on top, following the phase chosen on the page (today by default).
// Coordinates are fractions of the image, measured from the artwork. Typical patterns, not measurements.
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { c, hormone, phase as phaseTone, r } from './tokens';
import { Ui } from './type';
import { Art } from '../art/Art';
import { ART, ArtId } from '../art/registry';
import { CycleParams, hormonesAt, PhaseId, phaseOf } from '../engine/cycle';
import { phaseRuns } from './CycleRing';
import { GLANCE } from '../content/library';
import { useStore } from '../state/store';

export type VisualId = 'energy' | 'fitness' | 'mind';
export const VISUAL_ART: Record<VisualId, ArtId> = { energy: 'hw-blood-vessel', fitness: 'hw-muscle', mind: 'brain-mood' };

// How lively each picture is in each phase (0..1), from the typical patterns in the guides.
const PACE: Record<VisualId, Record<PhaseId, number>> = {
  energy: { menstrual: 0.4, follicular: 0.8, ovulation: 1, luteal: 0.6 },
  fitness: { menstrual: 0.35, follicular: 0.85, ovulation: 1, luteal: 0.55 },
  mind: { menstrual: 0.5, follicular: 0.3, ovulation: 0.35, luteal: 0.8 }, // how strongly mood areas are stirred
};
const CAPTION: Record<VisualId, Record<PhaseId, string>> = {
  energy: {
    menstrual: 'Your body is replacing the blood lost in your period. Iron helps it make new red blood cells.',
    follicular: 'Rising estrogen often brings energy back. Red blood cells carry oxygen to your muscles and brain.',
    ovulation: 'Many people feel most energetic around now, when estrogen peaks.',
    luteal: 'Progesterone can make you feel slower, especially in the last few days before your period.',
  },
  fitness: {
    menstrual: 'Gentle movement can ease cramps. Rest more if you need to.',
    follicular: 'Rising estrogen helps muscles recover, so harder sessions may feel easier.',
    ovulation: 'Strength often feels highest. Warm up well: some studies suggest ligaments are looser now.',
    luteal: 'Body temperature is a little higher, so steady, moderate workouts may feel better.',
  },
  mind: {
    menstrual: 'Hormones are at their lowest. Mood often lifts again as the period goes on.',
    follicular: 'Rising estrogen tends to lift mood and motivation.',
    ovulation: 'Estrogen peaks. Many people feel more social and confident.',
    luteal: 'Falling estrogen and progesterone before a period can make emotions feel stronger.',
  },
};

function useTime(still: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (still) return;
    let raf = 0, last = 0;
    const tick = (ms: number) => { if (ms - last > 33) { last = ms; setT(ms / 1000); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);
  return t;
}

/** The day to show for a phase: today if it falls in that phase, otherwise the middle of it. */
function dayFor(ph: PhaseId, p: CycleParams, today: number | null) {
  if (today != null && phaseOf(today, p) === ph) return today;
  const run = phaseRuns(p).find((x) => x[0] === ph);
  return run ? Math.round((run[1] + run[2]) / 2) : 1;
}

export function WellnessVisual({ id, phase, params, today }: { id: VisualId; phase: PhaseId; params: CycleParams; today: number | null }) {
  const { data } = useStore();
  const time = useTime(data.settings.reduceMotion);
  const e = ART[VISUAL_ART[id]];
  const W = 1000, H = Math.round(1000 / e.aspect);
  const pace = PACE[id][phase];
  const day = dayFor(phase, params, today);
  const isToday = today != null && day === today;
  const tone = phaseTone[phase];
  let overlay: React.ReactNode = null;

  if (id === 'energy') {
    // Red blood cells flowing through the open vessel; faster when typical energy is higher.
    const top = 0.3 * H, bot = 0.75 * H, left = 0.11 * W, right = 0.89 * W;
    const n = 14;
    overlay = Array.from({ length: n }, (_, i) => {
      const lane = (i * 7) % 5;
      const k = (time * 0.08 * (0.4 + pace) + i / n) % 1;
      const x = left + k * (right - left);
      const y = top + (lane + 0.5) / 5 * (bot - top) + Math.sin(time * 2 + i) * 6;
      const tilt = Math.sin(time + i) * 25;
      const fade = Math.min(1, k * 8, (1 - k) * 8);
      return (
        <G key={i} opacity={fade} transform={`rotate(${tilt} ${x} ${y})`}>
          <Ellipse cx={x} cy={y} rx={30} ry={22} fill="#C8152E" stroke="#8E0E22" strokeWidth={2} />
          <Ellipse cx={x} cy={y} rx={14} ry={9} fill="#9A0F25" opacity={0.7} />
        </G>
      );
    });
  }

  if (id === 'fitness') {
    // The muscle working: a squeeze that runs along the fibres, and the fibre bundles lighting up in turn.
    const beat = 0.5 + 0.5 * Math.sin(time * (1.5 + pace * 2.5));
    const bundles: [number, number][] = [[0.64, 0.6], [0.69, 0.62], [0.6, 0.67], [0.67, 0.7], [0.63, 0.72]];
    overlay = (
      <G>
        <Ellipse cx={0.43 * W} cy={0.44 * H} rx={0.27 * W} ry={0.13 * H} transform={`rotate(28 ${0.43 * W} ${0.44 * H})`}
          fill="#FF5A6E" opacity={(0.08 + 0.22 * beat) * pace} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = (time * (0.15 + pace * 0.35) + i / 5) % 1;
          const x0 = 0.2 * W + k * 0.42 * W, y0 = 0.22 * H + k * 0.42 * H;
          return <Path key={i} d={`M${x0} ${y0 + (i - 2) * 22} l60 ${34 + (i - 2) * 2}`} stroke="#FFC2CD" strokeWidth={9} strokeLinecap="round" opacity={Math.min(1, k * 6, (1 - k) * 6) * (0.12 + 0.3 * pace)} />;
        })}
        {bundles.map(([x, y], i) => {
          const on = 0.5 + 0.5 * Math.sin(time * (1 + pace * 2) - i * 1.2);
          return <Circle key={i} cx={x * W} cy={y * H} r={34} fill="#FFD1D9" opacity={on * 0.45 * pace} />;
        })}
      </G>
    );
  }

  if (id === 'mind') {
    // Hormones arriving through the blood, mood areas responding; the pituitary sending FSH and LH out.
    const h = hormonesAt(day, params);
    const glow = 0.5 + 0.5 * Math.sin(time * (1 + pace * 3));
    const dots: React.ReactNode[] = [];
    (['estrogen', 'progesterone'] as const).forEach((hid) => {
      const n = h[hid] < 0.2 ? 0 : Math.round(h[hid] * 7);
      for (let i = 0; i < n; i++) {
        const k = (time * 0.22 + i / n + (hid === 'estrogen' ? 0 : 0.5 / n)) % 1;
        const x = 0.6 * W - k * 0.17 * W + Math.sin(i * 3 + time) * 18, y = 0.97 * H - k * 0.5 * H;
        dots.push(<Circle key={hid + i} cx={x} cy={y} r={13} fill={hormone[hid].main} stroke="#fff" strokeWidth={3} opacity={Math.min(1, k * 5, (1 - k) * 5)} />);
      }
    });
    (['fsh', 'lh'] as const).forEach((hid) => {
      const n = h[hid] < 0.3 ? 0 : Math.round(h[hid] * 5);
      for (let i = 0; i < n; i++) {
        const k = (time * 0.25 + i / n + (hid === 'lh' ? 0.5 / n : 0)) % 1;
        dots.push(<Circle key={hid + i} cx={0.357 * W - k * 0.06 * W} cy={0.67 * H + k * 0.3 * H} r={11} fill={hormone[hid].main} stroke="#fff" strokeWidth={3} opacity={Math.min(1, k * 5, (1 - k) * 5)} />);
      }
    });
    overlay = (
      <G>
        <Ellipse cx={0.43 * W} cy={0.5 * H} rx={0.15 * W} ry={0.13 * H} fill={phase === 'luteal' || phase === 'menstrual' ? '#E46C8A' : '#B39AD8'} opacity={0.1 + 0.25 * pace * glow} />
        <Circle cx={0.357 * W} cy={0.64 * H} r={44 + 8 * glow} fill="none" stroke={c.gold} strokeWidth={6} strokeDasharray="12 9" opacity={0.9} />
        {dots}
      </G>
    );
  }

  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ width: '100%', aspectRatio: e.aspect }} accessible accessibilityLabel={`${e.alt}. ${CAPTION[id][phase]}`}>
        <Art id={VISUAL_ART[id]} style={{ position: 'absolute', left: 0, top: 0, width: '100%' }} />
        <Svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          {overlay}
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
        <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: r.pill, backgroundColor: tone.soft }}>
          <Ui size={12} weight="700" color={tone.deep}>{isToday ? `Today · day ${day}` : `Day ${day}`}</Ui>
        </View>
        {id !== 'mind' ? <Ui size={12} color={c.inkSoft}>Typical energy: {GLANCE[phase].energy.word.toLowerCase()}</Ui> : <Ui size={12} color={c.inkSoft}>Typical mood: {GLANCE[phase].mood.word.toLowerCase()}</Ui>}
      </View>
      <Ui size={15} style={{ marginTop: 6 }}>{CAPTION[id][phase]}</Ui>
      {id === 'mind' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
          {(['estrogen', 'progesterone', 'fsh', 'lh'] as const).map((k) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: hormone[k].main }} />
              <Ui size={12} color={c.inkSoft}>{hormone[k].label}</Ui>
            </View>
          ))}
          <Ui size={12} color={c.inkSoft}>· gold ring: pituitary</Ui>
        </View>
      ) : null}
      <Ui size={11.5} color={c.inkSoft} style={{ marginTop: 6 }}>An illustration of a typical pattern, not your body or your measured levels.</Ui>
    </View>
  );
}
