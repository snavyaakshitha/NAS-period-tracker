// An animated diagram of what typically happens in the body on each day of a cycle like yours:
// follicles growing, the egg being released and travelling down the tube, the lining thickening
// and shedding, and the four hormones rising and falling. Driven by the same model as the charts.
// It is a teaching illustration, not a scan, and the days are estimates.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Text as SvgText } from 'react-native-svg';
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
// The realistic illustration (art/system-front) with the day's changes animated on top, and a camera
// that moves in to where things are happening. Coordinates are in a 1000 × 756 box, the image's own
// proportions, measured from the artwork.

const VB_W = 1000, VB_H = 756;
const F: [number, number] = [214, 252]; // lead follicle in the left ovary
const SMALL: [number, number][] = [[166, 238], [196, 288], [252, 276], [176, 272], [246, 226], [222, 300]];
const EGG_PATH: [number, number][] = [[70, 206], [44, 150], [52, 96], [100, 66], [170, 70], [250, 86], [320, 104], [372, 116]]; // fringes → uterus
const CAVITY = 'M382 116 L618 116 L500 366 Z';
const CANAL = 'M500 352 C492 400 508 440 500 480 S492 600 500 650 S506 720 500 760';
const along = (t: number): [number, number] => {
  const seg = EGG_PATH.length - 1; const x = Math.max(0, Math.min(0.9999, t)) * seg; const i = Math.floor(x); const k = x - i;
  return [EGG_PATH[i][0] + (EGG_PATH[i + 1][0] - EGG_PATH[i][0]) * k, EGG_PATH[i][1] + (EGG_PATH[i + 1][1] - EGG_PATH[i][1]) * k];
};
const quad = (a: number[], q: number[], b: number[], t: number): [number, number] => {
  const u = 1 - t; return [u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], u * u * a[1] + 2 * u * t * q[1] + t * t * b[1]];
};
const mmToR = (mm: number) => 8 + (mm / 22) * 40;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
// Hormones travelling to where they act. From the brain (top of the picture) to the ovary; from the ovary to the lining.
const ROUTES: Record<HormoneId, [number[], number[], number[]]> = {
  fsh: [[300, -40], [330, 120], [F[0] + 20, F[1] - 20]],
  lh: [[200, -40], [140, 120], [F[0] - 10, F[1] - 30]],
  estrogen: [[F[0] + 30, F[1]], [360, 300], [470, 210]],
  progesterone: [[F[0] + 30, F[1] - 10], [340, 160], [480, 170]],
};

function Label({ x, y, s, children }: { x: number; y: number; s: number; children: string }) {
  const f = 32 / s;
  return (
    <G>
      <SvgText x={x} y={y} fontSize={f} fontWeight="700" fill="none" stroke="#fff" strokeWidth={f / 3.5} strokeLinejoin="round" fontFamily={sans} textAnchor="middle" opacity={0.9}>{children}</SvgText>
      <SvgText x={x} y={y} fontSize={f} fontWeight="700" fill={c.berry} fontFamily={sans} textAnchor="middle">{children}</SvgText>
    </G>
  );
}

/** Where the camera looks: [x, y, zoom]. */
function shot(focus: 'lining' | 'follicle' | 'egg' | 'corpus', phase: PhaseId): [number, number, number] {
  if (phase === 'menstrual') return [500, 420, 1.3];
  if (focus === 'follicle') return [290, 250, 1.75];
  if (focus === 'egg') return [190, 180, 1.85];
  if (focus === 'corpus') return [330, 230, 1.5];
  return [500, 300, 1.3];
}

function Diagram({ day, time, p }: { day: number; time: number; p: CycleParams }) {
  const g = gardenState(day, p);
  const ov = ovulationDay(p);
  const story = storyFor(day, p);
  const [W, setW] = useState(0);
  const cam = useRef<{ v: [number, number, number]; t: number } | null>(null);
  const target = shot(story.focus, g.phase);
  if (!cam.current) cam.current = { v: target, t: time };
  else {
    const k = clamp01((time - cam.current.t) * 2.2);
    cam.current = { v: cam.current.v.map((x, i) => x + (target[i] - x) * k) as [number, number, number], t: time };
  }
  const [cx, cy, s] = cam.current.v;
  const H = W * VB_H / VB_W, u = W / VB_W;
  const tx = Math.max(-(s - 1) * W / 2, Math.min((s - 1) * W / 2, -s * (cx - VB_W / 2) * u));
  const ty = Math.max(-(s - 1) * H / 2, Math.min((s - 1) * H / 2, -s * (cy - VB_H / 2) * u));

  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  const lining = clamp01(g.endometriumMm / 13);
  const shed = g.phase === 'menstrual' ? Math.max(0.35, g.shedding) : g.shedding;
  const leadR = mmToR(g.follicle.follicleMm);
  const early = clamp01((day - 1) / 5);
  // The egg: inside the lead follicle, bursting out, then moving along the tube.
  let egg: { x: number; y: number; o: number; r: number } | null = null;
  if (!g.follicle.ruptured && leadR > 18) egg = { x: F[0], y: F[1], o: 1, r: 6 + clamp01((leadR - 18) / 30) * 7 };
  let burst = 0;
  if (g.egg.state === 'releasing') {
    const k = clamp01((day - (ov - 0.2)) / 0.55);
    burst = k;
    egg = { x: F[0] + (EGG_PATH[0][0] - F[0]) * k, y: F[1] + (EGG_PATH[0][1] - F[1]) * k, o: 1, r: 13 };
  }
  if (g.egg.state === 'travelling') { const [x, y] = along(g.egg.tubeProgress * 0.8); egg = { x, y, o: 1, r: 13 }; }
  if (g.egg.state === 'dissolving') { const [x, y] = along(0.8); egg = { x, y, o: clamp01(ov + 2.6 - day), r: 13 * clamp01(ov + 2.6 - day) + 4 }; }
  const trail = g.egg.state === 'travelling' ? [0.06, 0.12, 0.18].map((d) => along(Math.max(0, g.egg.tubeProgress * 0.8 - d))) : [];

  // Hormone particles: more dots when the level is higher.
  const dots: React.ReactNode[] = [];
  (['fsh', 'lh', 'estrogen', 'progesterone'] as HormoneId[]).forEach((id) => {
    let level = g.hormones[id];
    if (id === 'estrogen' && g.follicle.ruptured) level *= 0.6;
    if (id === 'progesterone' && !g.follicle.ruptured) level = 0;
    const n = level < 0.22 ? 0 : Math.round(level * 7);
    const [a, q, b] = ROUTES[id];
    for (let i = 0; i < n; i++) {
      const t = (time * 0.28 + i / n + (id.length * 0.13)) % 1;
      const [x, y] = quad(a, q, b, t);
      dots.push(<Circle key={id + i} cx={x} cy={y} r={8 / Math.sqrt(s)} fill={hormone[id].main} stroke="#fff" strokeWidth={2.5 / s} opacity={Math.min(1, t * 5, (1 - t) * 5)} />);
    }
  });

  return (
    <View style={{ width: '100%', aspectRatio: VB_W / VB_H, overflow: 'hidden', borderRadius: 18 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transform: [{ translateX: tx }, { translateY: ty }, { scale: s }] }}>
        <Art id="system-front" style={{ position: 'absolute', left: 0, top: 0, width: '100%' }} />
        <Svg viewBox={`0 0 ${VB_W} ${VB_H}`} width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          <Defs>
            <ClipPath id="cav"><Path d={CAVITY} /></ClipPath>
          </Defs>

          {/* the lining: a soft band on the inner walls, thicker as it builds */}
          <G clipPath="url(#cav)">
            <Path d={CAVITY} fill={g.phase === 'menstrual' ? '#9E1B3F' : '#FBD9E1'} opacity={g.phase === 'menstrual' ? 0.45 + 0.2 * pulse : 0.35} />
            <Path d={CAVITY} fill="none" stroke={g.phase === 'menstrual' ? '#8E1535' : '#D23E63'} strokeWidth={2 * (6 + lining * 46)} strokeLinejoin="round"
              strokeDasharray={g.phase === 'menstrual' ? '46 18' : undefined} strokeDashoffset={g.phase === 'menstrual' ? -time * 30 : 0} opacity={0.55 + 0.3 * lining} />
            {g.phase !== 'menstrual' ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Circle key={i} cx={392 + i * 30} cy={124 + (i % 2) * 10} r={3 + lining * 4} fill="#B0173F" opacity={0.25 + lining * 0.4} />
            )) : null}
          </G>

          {/* period: blood and lining leaving through the cervix and vaginal canal */}
          {shed > 0.05 ? (
            <G>
              <Path d={CANAL} stroke="#7E0E2C" strokeWidth={10 + 16 * shed} fill="none" strokeLinecap="round" opacity={0.55 * shed + 0.2} />
              <Path d={CANAL} stroke="#C2143F" strokeWidth={6 + 10 * shed} fill="none" strokeLinecap="round" strokeDasharray="34 22" strokeDashoffset={-time * 110} opacity={0.9} />
              {[0, 1, 2, 3, 4].map((i) => {
                const k = (time * 0.55 + i / 5) % 1;
                const [x, y] = [500 + Math.sin(i * 2 + time) * 6, 360 + k * 400];
                return <Ellipse key={i} cx={x} cy={y} rx={11} ry={15} fill="#A8102F" stroke="#fff" strokeWidth={1.5} opacity={shed * Math.min(1, (1 - k) * 3)} />;
              })}
            </G>
          ) : null}

          {/* follicles: a group starts growing, one takes the lead and holds the egg */}
          {!g.follicle.ruptured ? SMALL.map(([x, y], i) => {
            const r = day < 5 ? 8 + early * 10 + (i % 3) : Math.max(6, 18 - (day - 5) * 1.2 + (i % 3));
            return <Circle key={i} cx={x} cy={y} r={r} fill="#FFF1E4" stroke="#D98A9E" strokeWidth={1.5} opacity={0.6} />;
          }) : null}
          {!g.follicle.ruptured && g.follicle.follicleMm > 5 ? (
            <G>
              <Circle cx={F[0]} cy={F[1]} r={leadR + 6 * pulse} fill={c.gold} opacity={0.18} />
              <Circle cx={F[0]} cy={F[1]} r={leadR} fill="#FFF1D2" stroke={c.gold} strokeWidth={4} opacity={0.95} />
            </G>
          ) : null}
          {/* ovulation: the follicle bursts */}
          {burst > 0 && burst < 1 ? (
            <G>
              <Circle cx={F[0]} cy={F[1]} r={30 + burst * 70} fill="none" stroke={c.gold} strokeWidth={8 * (1 - burst)} opacity={1 - burst} />
              {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.05; return <Circle key={i} cx={F[0] + Math.cos(a) * (20 + burst * 80)} cy={F[1] + Math.sin(a) * (20 + burst * 80)} r={5} fill="#FFE7A8" opacity={1 - burst} />; })}
            </G>
          ) : null}
          {/* the fringes of the tube sweep the egg in */}
          {g.egg.state === 'releasing' || g.egg.state === 'travelling' ? (
            <Ellipse cx={62} cy={196} rx={46 + 8 * pulse} ry={40 + 6 * pulse} fill="none" stroke={c.gold} strokeWidth={4} strokeDasharray="10 8" opacity={0.8} />
          ) : null}
          {/* corpus luteum, making progesterone */}
          {g.follicle.ruptured ? <Circle cx={F[0]} cy={F[1]} r={mmToR(g.follicle.corpusLuteumMm) * 0.9 + 4 * pulse * g.follicle.corpusFade} fill="#F2B530" stroke="#fff" strokeWidth={3} opacity={0.15 + 0.45 * g.follicle.corpusFade} /> : null}

          {dots}

          {/* the egg */}
          {trail.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={9 - i * 2} fill="#FFF6D8" opacity={0.6 - i * 0.18} />)}
          {egg && egg.o > 0 ? (
            <G opacity={egg.o}>
              <Circle cx={egg.x} cy={egg.y} r={egg.r + 4 + 3 * pulse} fill="#FFF6D8" opacity={0.6} />
              <Circle cx={egg.x} cy={egg.y} r={egg.r} fill="#FFFDF6" stroke={c.goldDeep} strokeWidth={3} />
              <Circle cx={egg.x} cy={egg.y} r={egg.r * 0.38} fill={c.gold} />
            </G>
          ) : null}

          <Label x={214} y={345} s={s}>{g.follicle.ruptured ? 'Corpus luteum' : egg && egg.x === F[0] ? 'Egg in follicle' : 'Ovary'}</Label>
          <Label x={175} y={40} s={s}>Tube</Label>
          <Label x={500} y={g.phase === 'menstrual' ? 250 : 92} s={s}>{g.phase === 'menstrual' ? 'Lining shedding' : 'Lining'}</Label>
          {shed > 0.05 ? <Label x={620} y={600} s={s}>Period flow</Label> : <Label x={640} y={500} s={s}>Cervix</Label>}
        </Svg>
      </View>
    </View>
  );
}

// ---------- The player ----------

export function CycleMovie({ params, phase, today, onPhase, startPaused }: {
  params: CycleParams; phase: PhaseId; today: number | null; onPhase?: (ph: PhaseId) => void; startPaused?: boolean;
}) {
  const { data } = useStore();
  const still = data.settings.reduceMotion;
  const runs = phaseRuns(params);
  const run = runs.find((x) => x[0] === phase) ?? runs[0];
  const startAt = today != null && phaseOf(today, params) === phase ? today : run[1];
  const [day, setDay] = useState(startAt);
  const [playing, setPlaying] = useState(!still && !startPaused);
  const [time, setTime] = useState(0);
  const st = useRef({ day: startAt, playing: !still && !startPaused, from: run[1], to: run[2], hold: 0 });

  // A new phase chosen from outside: jump to its start (or today, if today is in it).
  useEffect(() => {
    const cur = st.current.day;
    const s = cur >= run[1] && cur < run[2] + 1 ? cur : today != null && phaseOf(today, params) === phase ? today : run[1];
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
        const speed = Math.max(0.4, Math.min(1.4, len / 10)); // each phase takes about 10 seconds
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
        <Ui size={12} color={c.inkSoft}>The moving coloured dots in the picture are these hormones, travelling to where they act.</Ui>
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
        <View accessible accessibilityRole="adjustable" accessibilityLabel={`Cycle day ${shown} of ${L}`}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => jump(shown + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          style={{ flex: 1, height: 40, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' }}>
            {runs.map(([ph, a, b]) => <View key={ph + a} style={{ flex: b - a + 1, backgroundColor: ph === phase ? phaseTone[ph].main : phaseTone[ph].soft }} />)}
          </View>
          {today != null ? <View pointerEvents="none" style={{ position: 'absolute', left: `${((today - 0.5) / L) * 100}%`, top: 4, width: 2, height: 32, marginLeft: -1, backgroundColor: c.ink, opacity: 0.5 }} /> : null}
          <View pointerEvents="none" style={{ position: 'absolute', left: `${((day - 0.5) / L) * 100}%`, top: 9, width: 22, height: 22, marginLeft: -11, borderRadius: 11, backgroundColor: '#fff', borderWidth: 3, borderColor: tone.deep }} />
          {/* one tap target per day, laid over the bar */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row' }}>
            {Array.from({ length: L }, (_, i) => (
              <Pressable key={i} accessible={false} onPress={() => jump(i + 1)} style={{ flex: 1, height: '100%' }} />
            ))}
          </View>
        </View>
        {today != null ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Go to today, day ${today}`} onPress={() => jump(today)}
            style={{ paddingHorizontal: 12, height: 34, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: isToday ? c.berry : c.glassStrong, borderWidth: 1, borderColor: c.line }}>
            <Ui size={13} weight="700" color={isToday ? '#fff' : c.berry}>Today</Ui>
          </Pressable>
        ) : null}
      </View>
      {!playing && !still ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Play the whole phase, day by day" onPress={() => setPlay(true)} style={{ marginTop: 8 }}>
          <Ui size={12.5} color={c.berry} weight="600">{isToday ? 'Showing today.' : `Showing day ${shown}.`} Tap ▶ to watch the whole phase day by day.</Ui>
        </Pressable>
      ) : null}
      <Ui size={11.5} color={c.inkSoft} style={{ marginTop: 8 }}>An illustration of a typical cycle like yours, not a scan. Ovulation day is an estimate.</Ui>
    </Glass>
  );
}
