import React, { useState } from 'react';
import { View } from 'react-native';
import { colors, phaseColors } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Notice, Pill, Row } from '../components/ui';
import { PHASES, PHASE_ORDER, RED_FLAGS } from '../content/phases';
import { PhaseId, gardenState, ovulationDay } from '../engine/cycle';
import { Scene } from '../components/Scene';
import { useStore } from '../state/store';
import { effectiveParams } from '../engine/predict';

const List = ({ items }: { items: string[] }) => <View style={{ marginTop: 4 }}>{items.map((x) => <T key={x} size={15} style={{ marginVertical: 2 }}>• {x}</T>)}</View>;
const Sec = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
  <View style={{ marginTop: 16 }}>
    <T size={13} weight="bold" color={colors.matchaDeep}>{icon} {title.toUpperCase()}</T>
    {typeof children === 'string' ? <T size={16} style={{ marginTop: 4 }}>{children}</T> : children}
  </View>
);

export function Learn({ initial, go }: { initial?: PhaseId; go: (t: string) => void }) {
  const { data } = useStore();
  const params = effectiveParams(data.profile);
  const [phase, setPhase] = useState<PhaseId>(initial ?? 'luteal');
  const c = PHASES[phase];
  // Use the middle of the phase for the illustration.
  const ov = ovulationDay(params);
  const midDay = { menstrual: Math.ceil(params.periodLength / 2), follicular: Math.round((params.periodLength + ov - 2) / 2) + 1, ovulation: ov, luteal: ov + 7 }[phase];
  const plain = data.settings.plainLanguage;
  return (
    <View>
      <H size={26}>Learn your phases</H>
      <T size={15} color={colors.cocoaSoft} style={{ marginBottom: 12, marginTop: 4 }}>Plain-language guides. Symptoms listed are common for each phase, not a promise of how you will feel.</T>
      <Row>{PHASE_ORDER.map((p) => <Pill key={p} emoji={PHASES[p].emoji} label={PHASES[p].name.split(' ')[0]} selected={phase === p} color={phaseColors[p]} onPress={() => setPhase(p)} />)}</Row>
      <Card style={{ marginTop: 16 }}>
        <H size={26}>{c.emoji} {c.name}</H>
        <T size={16} color={colors.strawberryDeep} weight="bold">{c.tagline}</T>
        <View style={{ aspectRatio: 360 / 330, width: '100%', marginTop: 12 }}>
          <Scene day={midDay} params={params} t={0} onSelect={() => {}} still />
        </View>
        <T size={12} color={colors.cocoaSoft}>Illustration of a typical day {midDay}. Not a scan.</T>
        <Sec icon="📖" title="What is this phase?">{plain ? c.short : c.what}</Sec>
        {!plain ? (
          <View>
            <Sec icon="🌊" title="What the hormones are doing">{c.hormones}</Sec>
            <Sec icon="🌿" title="What the uterus is doing">{c.uterus}</Sec>
            <Sec icon="🥚" title="What the egg and follicle are doing">{c.egg}</Sec>
            <Sec icon="💧" title="Cervical mucus">{c.mucus}</Sec>
          </View>
        ) : null}
        <Sec icon="☁️" title="Common symptoms"><List items={c.common} /></Sec>
        <Sec icon="📝" title="What you might log"><List items={c.log} /></Sec>
        <Sec icon="🍃" title="Usually okay">{c.normal}</Sec>
        <Sec icon="🚩" title="Worth checking with a clinician">{c.flag}</Sec>
        {phase === 'luteal' ? <Notice>PMS is common, not a flaw. Many people have it. If it is severe every month, a clinician can help. It can be treated.</Notice> : null}
        <GardenPeek phase={phase} params={params} />
      </Card>
      <Card tint={colors.strawberrySoft}>
        <H size={18}>Red flags: always worth a call</H>
        <List items={RED_FLAGS} />
        <View style={{ marginTop: 12 }}><Btn small label="Delay Decoder" onPress={() => go('delay')} /></View>
      </Card>
    </View>
  );
}
function GardenPeek({ phase, params }: { phase: PhaseId; params: ReturnType<typeof effectiveParams> }) {
  const g = gardenState(phase === 'luteal' ? ovulationDay(params) + 7 : 3, params);
  if (phase !== 'luteal') return null;
  return (
    <Notice>
      Luteal in one line: after ovulation the empty follicle becomes a golden corpus luteum. It makes progesterone, which peaks about a week later (day {Math.round(g.day)} here) and then falls before your period.
    </Notice>
  );
}
