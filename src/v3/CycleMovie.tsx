// An animated diagram of what typically happens in the body on each day of a cycle like yours:
// follicles growing, the egg being released and travelling down the tube, the lining thickening
// and shedding, and the four hormones rising and falling. Driven by the same model as the charts.
// It is a teaching illustration, not a scan, and the days are estimates.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { c, hormone, HormoneId, phase as phaseTone, r, sans } from './tokens';
import { Title, Ui } from './type';
import { Glass } from './ui';
import { CycleParams, gardenState, ovulationDay, PhaseId, phaseOf } from '../engine/cycle';
import { phaseRuns } from './CycleRing';
import { useStore } from '../state/store';
import { Art } from '../art/Art';

const H_IDS: HormoneId[] = ['fsh', 'lh', 'estrogen', 'progesterone'];
const H_NOTE: Record<HormoneId, string> = { fsh: 'grows follicles', lh: 'triggers release', estrogen: 'builds lining', progesterone: 'holds lining' };

/** The one thing to notice on this day, in plain words. */
export function storyFor(day: number, p: CycleParams): { title: string; body: string; focus: 'lining' | 'follicle' | 'egg' | 'corpus' } {
  const g = gardenState(day, p);
  const ov = ovulationDay(p);
  const d = Math.floor(day);
  if (g.phase === 'menstrual') return { title: 'Your lining sheds', body: 'This is your period. Estrogen and progesterone are low, so the uterus lets go of last cycle’s lining.', focus: 'lining' };
  if (g.egg.state === 'travelling') return { title: 'The egg sets off', body: 'The fringes of the tube sweep the egg inside. It can be fertilised for only about 12 to 24 hours.', focus: 'egg' };
  if (g.egg.state === 'dissolving') return { title: 'The egg breaks down', body: 'If it isn’t fertilised, it dissolves. The empty follicle becomes the corpus luteum.', focus: 'corpus' };
  if (g.phase === 'ovulation' || g.egg.state === 'releasing') return { title: 'LH surges, the egg is released', body: 'A quick rise in LH tells the lead follicle to burst and release its egg, usually within about a day.', focus: 'egg' };
  if (g.phase === 'follicular') return d < ov - 6
    ? { title: 'Follicles start to grow', body: 'FSH wakes up a small group of follicles in the ovary. Estrogen starts rebuilding the lining.', focus: 'follicle' }
    : { title: 'One follicle takes the lead', body: 'It grows bigger than the others and makes more estrogen. The lining gets thicker.', focus: 'follicle' };
  if (d >= p.cycleLength - 2) return { title: 'Hormones fall', body: 'Without a pregnancy, the corpus luteum shrinks. Progesterone and estrogen drop and the lining gets ready to shed.', focus: 'lining' };
  return { title: 'Progesterone takes over', body: 'The corpus luteum makes progesterone, which keeps the lining thick and soft in case an egg implants.', focus: 'corpus' };
}

// ---------- Drawing ----------
// The realistic illustration (art/system-front) with the day's changes animated on top.
// Overlay coordinates are in a 1000 × 756 box, the image's own proportions, measured from the artwork.

const VB_W = 1000, VB_H = 756;
const F: [number, number] = [214, 250]; // lead follicle in the left ovary
const EGG_PATH: [number, number][] = [[70, 206], [44, 150], [52, 96], [100, 66], [170, 70], [250, 86], [320, 104], [372, 116]]; // fringes → uterus
const along = (t: number): [number, number] => {
  const seg = EGG_PATH.length - 1; const x = Math.max(0, Math.min(0.9999, t)) * seg; const i = Math.floor(x); const k = x - i;
  return [EGG_PATH[i][0] + (EGG_PATH[i + 1][0] - EGG_PATH[i][0]) * k, EGG_PATH[i][1] + (EGG_PATH[i + 1][1] - EGG_PATH[i][1]) * k];
};
const mmToR = (mm: number) => 10 + (mm / 22) * 30;

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <G>
      <SvgText x={x} y={y} fontSize={34} fontWeight="700" fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" fontFamily={sans} textAnchor="middle" opacity={0.9}>{children}</SvgText>
      <SvgText x={x} y={y} fontSize={34} fontWeight="700" fill={c.berry} fontFamily={sans} textAnchor="middle">{children}</SvgText>
    </G>
  );
}

function Diagram({ day, time, p }: { day: number; time: number; p: CycleParams }) {
  const g = gardenState(day, p);
  const ov = ovulationDay(p);
  const story = storyFor(day, p);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  const lining = Math.max(0, Math.min(1, g.endometriumMm / 13));
  let egg: { x: number; y: number; o: number } | null = null;
  if (g.egg.state === 'maturing') egg = { x: F[0], y: F[1], o: 0.9 };
  if (g.egg.state === 'releasing') {
    const k = Math.max(0, Math.min(1, (day - (ov - 0.2)) / 0.55));
    egg = { x: F[0] + (EGG_PATH[0][0] - F[0]) * k, y: F[1] + (EGG_PATH[0][1] - F[1]) * k, o: 1 };
  }
  if (g.egg.state === 'travelling') { const [x, y] = along(g.egg.tubeProgress * 0.8); egg = { x, y, o: 1 }; }
  if (g.egg.state === 'dissolving') { const [x, y] = along(0.8); egg = { x, y, o: Math.max(0, ov + 2.6 - day) }; }
  const focus: Record<typeof story.focus, [number, number, number]> = {
    lining: [500, 230, 130], follicle: [F[0], F[1], 70], egg: egg ? [egg.x, egg.y, 46] : [F[0], F[1], 60], corpus: [F[0], F[1], 64],
  };
  const [fx, fy, fr] = focus[story.focus];
  const drops = g.shedding > 0.05 ? [0, 1, 2, 3] : [];
  return (
    <View style={{ width: '100%', aspectRatio: VB_W / VB_H }}>
      <Art id="system-front" style={{ position: 'absolute', left: 0, top: 0, width: '100%' }} />
      <Svg viewBox={`0 0 ${VB_W} ${VB_H}`} width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
        {/* where to look today */}
        <Circle cx={fx} cy={fy} r={fr + 10 * pulse} fill="none" stroke="#fff" strokeWidth={5} opacity={0.55 + 0.35 * pulse} strokeDasharray="14 10" />
        <Circle cx={fx} cy={fy} r={fr + 10 * pulse} fill={phaseTone[g.phase].main} opacity={0.1 + 0.08 * pulse} />
        {/* lining: deeper and richer as it thickens */}
        <Path d="M382 116 L618 116 L500 366 Z" fill="#B8284F" opacity={0.06 + 0.34 * lining} />
        {/* lead follicle growing, then the corpus luteum */}
        {!g.follicle.ruptured && g.follicle.follicleMm > 6 ? (
          <Circle cx={F[0]} cy={F[1]} r={mmToR(g.follicle.follicleMm)} fill="#FFF4DC" opacity={0.75} stroke={c.gold} strokeWidth={4} />
        ) : null}
        {g.follicle.ruptured ? <Circle cx={F[0]} cy={F[1]} r={mmToR(g.follicle.corpusLuteumMm) * 0.9} fill={c.gold} opacity={0.2 + 0.55 * g.follicle.corpusFade} /> : null}
        {/* period: lining leaving through the cervix and canal */}
        {drops.map((i) => {
          const k = (time * 0.4 + i / 4) % 1;
          return <Ellipse key={i} cx={500 + ((i % 2) - 0.5) * 8} cy={370 + k * 350} rx={13} ry={18} fill="#9E1B3F" stroke="#fff" strokeWidth={2} opacity={Math.min(1, 0.35 + g.shedding) * (1 - k * 0.7)} />;
        })}
        {/* egg */}
        {egg && egg.o > 0 ? (
          <G opacity={egg.o}>
            <Circle cx={egg.x} cy={egg.y} r={16 + (g.egg.state === 'travelling' ? 3 * pulse : 0)} fill="#FFFDF6" stroke={c.goldDeep} strokeWidth={4} />
            <Circle cx={egg.x} cy={egg.y} r={6} fill={c.gold} />
          </G>
        ) : null}
        <Label x={214} y={345}>Ovary</Label>
        <Label x={786} y={345}>Ovary</Label>
        <Label x={175} y={40}>Tube</Label>
        <Label x={500} y={200}>Lining</Label>
        <Label x={640} y={500}>Cervix</Label>
      </Svg>
    </View>
  );
}

// ---------- The player ----------

export function CycleMovie({ params, phase, today, onPhase }: {
  params: CycleParams; phase: PhaseId; today: number | null; onPhase?: (ph: PhaseId) => void;
}) {
  const { data } = useStore();
  const still = data.settings.reduceMotion;
  const runs = phaseRuns(params);
  const run = runs.find((x) => x[0] === phase) ?? runs[0];
  const startAt = today != null && phaseOf(today, params) === phase ? today : run[1];
  const [day, setDay] = useState(startAt);
  const [playing, setPlaying] = useState(!still);
  const [time, setTime] = useState(0);
  const [w, setW] = useState(0);
  const st = useRef({ day: startAt, playing: !still, from: run[1], to: run[2], hold: 0 });

  // A new phase chosen from outside: jump to its start (or today, if today is in it).
  useEffect(() => {
    const s = today != null && phaseOf(today, params) === phase ? today : run[1];
    st.current = { ...st.current, day: s, from: run[1], to: run[2], hold: 0 };
    setDay(s);
  }, [phase, params.cycleLength, params.periodLength, params.lutealLength]);

  useEffect(() => {
    if (still) return;
    let raf = 0, last = 0, acc = 0;
    const tick = (ms: number) => {
      const dt = last ? Math.min(0.1, (ms - last) / 1000) : 0; last = ms;
      acc += dt;
      const s = st.current;
      if (s.playing) {
        const len = s.to - s.from + 1;
        const speed = Math.max(0.45, Math.min(1.6, len / 7)); // each phase takes about 7 seconds
        if (s.hold > 0) s.hold -= dt;
        else {
          s.day += dt * speed;
          if (s.day >= s.to + 0.99) { s.day = s.from; s.hold = 0.8; }
        }
      }
      if (acc >= 1 / 30) { acc = 0; setTime(ms / 1000); if (s.playing) setDay(s.day); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  const setPlay = (v: boolean) => { st.current.playing = v; setPlaying(v); };
  const jump = (d: number) => {
    const dd = Math.max(1, Math.min(params.cycleLength, d));
    st.current.day = dd; setDay(dd); setPlay(false);
    const ph = phaseOf(dd, params);
    if (ph !== phase) onPhase?.(ph);
  };

  const shown = Math.floor(day);
  const g = gardenState(day, params);
  const story = storyFor(day, params);
  const isToday = today != null && shown === today;
  const L = params.cycleLength;
  const tone = phaseTone[g.phase];

  return (
    <Glass style={{ padding: 12, paddingBottom: 16 }}>
      <View accessible accessibilityLabel={`Illustration, day ${shown}: ${story.title}. ${story.body}`}>
        <Diagram day={day} time={time} p={params} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: r.pill, backgroundColor: tone.soft }}>
          <Ui size={13} weight="700" color={tone.deep}>Day {shown}{isToday ? ' · Today' : ''}</Ui>
        </View>
      </View>
      <Title size={21} style={{ marginTop: 6 }}>{story.title}</Title>
      <Ui size={15} style={{ marginTop: 4 }}>{story.body}</Ui>

      {/* hormones on this day */}
      <View style={{ marginTop: 12, gap: 7 }}>
        {H_IDS.map((id) => {
          const v = g.hormones[id];
          return (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessible accessibilityLabel={`${hormone[id].label}: ${Math.round(v * 100)} percent of its typical peak`}>
              <Ui size={12} weight="600" style={{ width: 86 }} numberOfLines={1}>{hormone[id].label}</Ui>
              <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(142,36,69,0.08)', overflow: 'hidden' }}>
                <View style={{ width: `${Math.round(8 + v * 92)}%`, height: 8, borderRadius: 4, backgroundColor: hormone[id].main }} />
              </View>
              <Ui size={11} color={c.inkSoft} style={{ width: 92 }} numberOfLines={1}>{H_NOTE[id]}</Ui>
            </View>
          );
        })}
      </View>

      {/* timeline: tap any day */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play this phase'} onPress={() => setPlay(!playing)} disabled={still}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.berry, alignItems: 'center', justifyContent: 'center', opacity: still ? 0.4 : 1 }}>
          <Svg width={16} height={16} viewBox="0 0 16 16">
            {playing ? <Path d="M4 2h3v12H4zM9 2h3v12H9z" fill="#fff" /> : <Path d="M4 2l10 6-10 6z" fill="#fff" />}
          </Svg>
        </Pressable>
        <Pressable accessibilityRole="adjustable" accessibilityLabel={`Cycle day ${shown} of ${L}`}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => jump(shown + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          onLayout={(e) => setW(e.nativeEvent.layout.width)}
          onPress={(e) => w && jump(Math.floor((e.nativeEvent.locationX / w) * L) + 1)}
          style={{ flex: 1, height: 40, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' }}>
            {runs.map(([ph, a, b]) => <View key={ph + a} style={{ flex: b - a + 1, backgroundColor: ph === phase ? phaseTone[ph].main : phaseTone[ph].soft }} />)}
          </View>
          {today != null ? <View style={{ position: 'absolute', left: `${((today - 0.5) / L) * 100}%`, top: 4, width: 2, height: 32, marginLeft: -1, backgroundColor: c.ink, opacity: 0.5 }} /> : null}
          <View style={{ position: 'absolute', left: `${((day - 0.5) / L) * 100}%`, top: 9, width: 22, height: 22, marginLeft: -11, borderRadius: 11, backgroundColor: '#fff', borderWidth: 3, borderColor: tone.deep }} />
        </Pressable>
        {today != null ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Go to today, day ${today}`} onPress={() => jump(today)}
            style={{ paddingHorizontal: 12, height: 34, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: isToday ? c.berry : c.glassStrong, borderWidth: 1, borderColor: c.line }}>
            <Ui size={13} weight="700" color={isToday ? '#fff' : c.berry}>Today</Ui>
          </Pressable>
        ) : null}
      </View>
      <Ui size={11.5} color={c.inkSoft} style={{ marginTop: 8 }}>An illustration of a typical cycle like yours, not a scan. Ovulation day is an estimate.</Ui>
    </Glass>
  );
}
