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

const TISSUE = '#F2BCC8', WALL = '#C9677F', LINING = '#D4506F', CAVITY = '#FCE8ED', OVARY = '#F5D3DA';
const T: [number, number][] = [[140, 62], [200, 62], [170, 140]]; // the uterine cavity, lining included
const cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cy = (T[0][1] + T[1][1] + T[2][1]) / 3;
const tri = (k: number) => `M${T.map(([x, y]) => `${cx + (x - cx) * k} ${cy + (y - cy) * k}`).join(' L')} Z`;
// Right tube as a curve from the uterus out to the fringes, used to move the egg along it.
const TUBE = { p0: [214, 60], c: [258, 18], p2: [292, 58] };
const onTube = (t: number) => {
  const { p0, c: q, p2 } = TUBE; const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * q[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * q[1] + t * t * p2[1]];
};
const mmToR = (mm: number) => 2.5 + (mm / 22) * 10;

function Diagram({ day, time, p }: { day: number; time: number; p: CycleParams }) {
  const g = gardenState(day, p);
  const ov = ovulationDay(p);
  const story = storyFor(day, p);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  const lining = Math.max(0, Math.min(1, g.endometriumMm / 13));
  const cavityK = 0.92 - lining * 0.68;
  const F = [278, 100]; // lead follicle, right ovary
  // Where the egg is drawn.
  let egg: { x: number; y: number; o: number } | null = null;
  if (g.egg.state === 'maturing' || g.egg.state === 'resting') egg = { x: F[0], y: F[1], o: g.egg.state === 'maturing' ? 1 : 0 };
  if (g.egg.state === 'releasing') {
    const k = Math.max(0, Math.min(1, (day - (ov - 0.2)) / 0.55));
    const [ex, ey] = onTube(1);
    egg = { x: F[0] + (ex - F[0]) * k, y: F[1] + (ey + 6 - F[1]) * k, o: 1 };
  }
  if (g.egg.state === 'travelling') { const [x, y] = onTube(1 - g.egg.tubeProgress * 0.85); egg = { x, y, o: 1 }; }
  if (g.egg.state === 'dissolving') { const [x, y] = onTube(0.15); egg = { x, y, o: Math.max(0, ov + 2.6 - day) }; }
  const focusAt: Record<typeof story.focus, [number, number, number]> = {
    lining: [170, 100, 44], follicle: [F[0], F[1], 26], egg: egg ? [egg.x, egg.y, 16] : [F[0], F[1], 20], corpus: [F[0], F[1], 24],
  };
  const [fx, fy, fr] = focusAt[story.focus];
  const drops = g.shedding > 0.05 ? [0, 1, 2] : [];
  return (
    <Svg viewBox="0 0 340 224" width="100%" height="100%">
      {/* what to look at */}
      <Circle cx={fx} cy={fy} r={fr + 4 * pulse} fill={phaseTone[g.phase].main} opacity={0.14 + 0.1 * pulse} />
      {/* tubes */}
      <Path d="M126 60 Q82 18 48 58" stroke={WALL} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      <Path d={`M${TUBE.p0.join(' ')} Q${TUBE.c.join(' ')} ${TUBE.p2.join(' ')}`} stroke={WALL} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      <Path d="M126 60 Q82 18 48 58" stroke={TISSUE} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d={`M${TUBE.p0.join(' ')} Q${TUBE.c.join(' ')} ${TUBE.p2.join(' ')}`} stroke={TISSUE} strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* fringes, gently moving */}
      {[-1, 1].map((s) => [0, 1, 2, 3].map((i) => {
        const bx = s < 0 ? 48 : 292, sway = Math.sin(time * 2 + i) * 2;
        return <Line key={`${s}${i}`} x1={bx} y1={58} x2={bx + s * (4 + i * 3) + sway} y2={66 + i * 3} stroke={WALL} strokeWidth={2} strokeLinecap="round" />;
      }))}
      {/* ovaries */}
      <Ellipse cx={62} cy={100} rx={24} ry={16} fill={OVARY} stroke={WALL} strokeWidth={1.5} />
      <Ellipse cx={278} cy={100} rx={26} ry={18} fill={OVARY} stroke={WALL} strokeWidth={1.5} />
      {[[52, 96], [66, 106], [72, 94]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3} fill="#FFF6E8" stroke="#E7B8C2" strokeWidth={1} />)}
      {[[262, 106], [292, 108], [266, 92]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={g.follicle.ruptured ? 2.2 : 3 + Math.min(1, day / 6)} fill="#FFF6E8" stroke="#E7B8C2" strokeWidth={1} />)}
      {!g.follicle.ruptured ? (
        <Circle cx={F[0]} cy={F[1]} r={mmToR(g.follicle.follicleMm)} fill="#FFF3DF" stroke="#E2A93B" strokeWidth={1.4} />
      ) : (
        <Circle cx={F[0]} cy={F[1]} r={mmToR(g.follicle.corpusLuteumMm) * 0.8} fill={c.gold} opacity={0.25 + 0.6 * g.follicle.corpusFade} />
      )}
      {/* uterus */}
      <Path d="M118 64 C118 36 222 36 222 64 C222 102 200 128 184 146 L184 176 C184 186 156 186 156 176 L156 146 C140 128 118 102 118 64 Z" fill={TISSUE} stroke={WALL} strokeWidth={1.6} />
      <Path d={tri(1)} fill={LINING} opacity={0.35 + 0.55 * lining} />
      <Path d={tri(cavityK)} fill={CAVITY} />
      <Line x1={170} y1={138} x2={170} y2={180} stroke={CAVITY} strokeWidth={3} />
      {/* vaginal canal */}
      <Path d="M158 184 L156 220 M182 184 L184 220" stroke={WALL} strokeWidth={1.6} opacity={0.7} />
      {/* period: lining leaving */}
      {drops.map((i) => {
        const k = (time * 0.45 + i / 3) % 1;
        return <Ellipse key={i} cx={170 + (i - 1) * 3} cy={146 + k * 70} rx={2.6} ry={3.6} fill={c.pinkDeep} opacity={g.shedding * (1 - k) * 0.95} />;
      })}
      {/* egg */}
      {egg && egg.o > 0 ? (
        <G opacity={egg.o}>
          <Circle cx={egg.x} cy={egg.y} r={4.6 + (g.egg.state === 'travelling' ? pulse : 0)} fill="#FFFDF7" stroke={c.goldDeep} strokeWidth={1.3} />
          <Circle cx={egg.x} cy={egg.y} r={1.6} fill={c.gold} />
        </G>
      ) : null}
      {/* plain labels */}
      <SvgText x={278} y={134} fontSize={10.5} fill={c.inkSoft} fontFamily={sans} textAnchor="middle">Ovary</SvgText>
      <SvgText x={62} y={132} fontSize={10.5} fill={c.inkSoft} fontFamily={sans} textAnchor="middle">Ovary</SvgText>
      <SvgText x={258} y={16} fontSize={10.5} fill={c.inkSoft} fontFamily={sans} textAnchor="middle">Tube</SvgText>
      <Line x1={104} y1={150} x2={146} y2={112} stroke={c.inkFaint} strokeWidth={0.8} />
      <SvgText x={102} y={162} fontSize={10.5} fill={c.inkSoft} fontFamily={sans} textAnchor="middle">Lining</SvgText>
      <SvgText x={206} y={170} fontSize={10.5} fill={c.inkSoft} fontFamily={sans}>Cervix</SvgText>
    </Svg>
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
    <Glass style={{ padding: 14, paddingBottom: 16 }}>
      <View accessible accessibilityLabel={`Diagram, day ${shown}: ${story.title}. ${story.body}`} style={{ width: '100%', aspectRatio: 340 / 224 }}>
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
