import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { colors, hormoneColors, radius } from '../theme';
import { CycleParams, gardenState, normalizeParams } from '../engine/cycle';
import { Explanation, explainStructure, mucusLabel, Structure } from '../content/explain';
import { WEATHER_BY_PHASE, SYMPTOMS } from '../content/symptoms';
import { PHASES } from '../content/phases';
import { H, T } from '../state/ui';
import { useGardenClock } from './useClock';
import { Scene } from './Scene';
import { Tides } from './Tides';
import { Scrubber } from './Scrubber';

interface Props {
  todayDay: number;
  params: Partial<CycleParams>;
  reduceMotion: boolean;
  loggedSymptoms?: string[];
  plain?: boolean;
}

const EXPLORE: { s: Structure; label: string }[] = [
  { s: 'uterus', label: 'Uterus' }, { s: 'ovary', label: 'Ovary' }, { s: 'egg', label: 'Egg' }, { s: 'cervix', label: 'Cervix' },
];
const HORMONES: { s: Structure; label: string; color: string }[] = [
  { s: 'estrogen', label: 'Estrogen', color: hormoneColors.estrogen }, { s: 'progesterone', label: 'Progesterone', color: hormoneColors.progesterone },
  { s: 'lh', label: 'LH', color: hormoneColors.lh }, { s: 'fsh', label: 'FSH', color: hormoneColors.fsh },
];

/** Inner Garden: five synchronized layers + day scrubber + tap-to-deepen. */
export function Garden({ todayDay, params, reduceMotion, loggedSymptoms = [], plain }: Props) {
  const p = normalizeParams(params);
  const clampDay = (d: number) => Math.min(p.cycleLength, Math.max(1, d));
  const [target, setTarget] = useState(clampDay(todayDay));
  useEffect(() => setTarget(clampDay(todayDay)), [todayDay, p.cycleLength]); // eslint-disable-line react-hooks/exhaustive-deps
  const { t, shown } = useGardenClock(target, reduceMotion);
  const [sel, setSel] = useState<Structure | null>(null);
  const g = gardenState(shown, p);
  const gt = gardenState(target, p);
  const weather = WEATHER_BY_PHASE[gt.phase];
  const label = (id: string) => SYMPTOMS.find((x) => x.id === id)?.label ?? id;
  const ex: Explanation | null = sel ? explainStructure(sel, gt) : null;
  const isToday = Math.round(target) === Math.round(todayDay);

  return (
    <View>
      <View style={{ aspectRatio: 360 / 330, width: '100%' }}>
        <Scene day={shown} params={p} t={t} onSelect={setSel} still={reduceMotion} />
      </View>

      {/* readout */}
      <View accessible accessibilityLabel={`Day ${Math.round(target)}. Lining ${gt.endometriumMm.toFixed(0)} millimetres. ${gt.follicle.ruptured ? 'Corpus luteum' : 'Follicle'} ${(gt.follicle.ruptured ? gt.follicle.corpusLuteumMm : gt.follicle.follicleMm).toFixed(0)} millimetres. Mucus ${mucusLabel[gt.mucus.stage]}.`}
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        <Chip bg={colors.matcha} text={`Lining ≈ ${g.endometriumMm.toFixed(1)} mm`} />
        <Chip bg={colors.goldSoft} text={g.follicle.ruptured ? `Corpus luteum ≈ ${g.follicle.corpusLuteumMm.toFixed(0)} mm` : `Follicle ≈ ${g.follicle.follicleMm.toFixed(0)} mm`} />
        <Chip bg={colors.oat} text={`Mucus: ${mucusLabel[gt.mucus.stage]}`} />
        {gt.inFertileWindow ? <Chip bg={colors.strawberrySoft} text="Fertile-window estimate" /> : null}
      </View>
      <T size={12} color={colors.cocoaSoft} style={{ marginTop: 6 }}>Illustrative and typical. Not a scan of your body.</T>

      {/* hormone tides */}
      <View style={{ aspectRatio: 360 / 138, width: '100%', marginTop: 14 }}>
        <Tides day={shown} params={p} t={t} onSelect={setSel} still={reduceMotion} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {HORMONES.map((h) => (
          <Pressable key={h.s} accessibilityRole="button" accessibilityLabel={`Learn about ${h.label}`} onPress={() => setSel(h.s)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.oat, minHeight: 40 }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: h.color, borderWidth: 1, borderColor: colors.cocoa }} />
            <T size={14} weight="bold">{h.label}</T>
          </Pressable>
        ))}
      </View>

      {/* scrubber */}
      <View style={{ marginTop: 16 }}>
        <Scrubber day={target} params={p} todayDay={todayDay} onChange={(d) => setTarget(clampDay(d))} />
      </View>

      {/* weather overlay */}
      <View style={{ marginTop: 14 }}>
        <T size={13} weight="bold" color={colors.cocoaSoft}>{isToday ? 'TODAY’S BODY WEATHER' : `BODY WEATHER ON DAY ${Math.round(target)}`}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
          {weather.map((w) => <Chip key={w.label} bg={colors.cream} border text={`${w.icon} ${w.label}`} />)}
          {loggedSymptoms.map((s) => <Chip key={s} bg={colors.strawberrySoft} text={`You logged: ${label(s)}`} />)}
        </View>
        <T size={13} color={colors.cocoaSoft} style={{ marginTop: 6 }}>{PHASES[gt.phase].short} These are common for this phase, not a promise of how you will feel.</T>
      </View>

      <View style={{ marginTop: 14 }}>
        <T size={13} weight="bold" color={colors.cocoaSoft}>TAP TO EXPLORE</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
          {EXPLORE.map((e) => (
            <Pressable key={e.s} accessibilityRole="button" accessibilityLabel={`Learn about the ${e.label}`} onPress={() => setSel(e.s)} style={{ paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.matcha, minHeight: 44, justifyContent: 'center' }}>
              <T size={15} weight="bold">{e.label}</T>
            </Pressable>
          ))}
        </View>
      </View>

      <Modal visible={!!sel} transparent animationType="fade" onRequestClose={() => setSel(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(75,58,50,0.45)', justifyContent: 'flex-end' }} onPress={() => setSel(null)} accessibilityLabel="Close explanation">
          <Pressable onPress={() => {}} style={{ backgroundColor: colors.cream, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 22, maxHeight: '75%', borderWidth: 2, borderColor: colors.cocoa }}>
            <ScrollView>
              <T size={13} weight="bold" color={colors.strawberryDeep}>DAY {Math.round(target)} · {PHASES[gt.phase].name.toUpperCase()}</T>
              <H size={24} style={{ marginTop: 4 }}>{ex?.title}</H>
              {ex?.body.map((b, i) => <T key={i} size={16} style={{ marginTop: 10 }}>{plain ? b.split('. ')[0].replace(/\.$/, '') + '.' : b}</T>)}
              <View style={{ marginTop: 14, padding: 12, borderRadius: radius.md, backgroundColor: colors.oat }}><T size={14}>{ex?.typical}</T></View>
              <Pressable onPress={() => setSel(null)} accessibilityRole="button" style={{ marginTop: 16, alignSelf: 'flex-start', paddingVertical: 12, paddingHorizontal: 22, borderRadius: radius.pill, backgroundColor: colors.cocoa }}>
                <T color={colors.cream} weight="bold">Got it</T>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function Chip({ text, bg, border }: { text: string; bg: string; border?: boolean }) {
  return (
    <View style={{ backgroundColor: bg, paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: border ? 1.5 : 0, borderColor: colors.oat }}>
      <T size={13} weight="bold">{text}</T>
    </View>
  );
}
