import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { c, phase as phaseTone } from './tokens';
import { Ui } from './type';
import { Chip, Glass, Header, SectionTitle } from './ui';
import { IconBolt, IconBowl, IconChevron, IconDown, IconDumbbell, IconSmile, IconSparkle, IconUterus } from './icons';
import { PhaseIcon } from './CycleInsight';
import { useCycle } from './useCycle';
import { Art } from '../art/Art';
import { ART } from '../art/registry';
import { CycleMovie } from './CycleMovie';
import { WellnessVisual } from './WellnessVisual';
import { phaseOf, PhaseId } from '../engine/cycle';
import { PHASE_COPY } from '../content/library';
import { PHASE_ORDER } from '../content/phases';
import { WELLNESS, WELLNESS_SOURCES, WellnessId } from '../content/wellness';

type Go = (route: string) => void;
const ICONS: Record<WellnessId, (p: { size?: number; color?: string }) => React.ReactElement> = {
  repro: IconUterus, skin: IconSparkle, energy: IconBolt, digest: IconBowl, fitness: IconDumbbell, mind: IconSmile,
};
const phaseName = (p: PhaseId) => PHASE_COPY[p].name.replace(' Phase', '');

/** Health & Wellness: six guides for caring for yourself through the month. */
export function Wellness({ go, onBack }: { go: Go; onBack: () => void }) {
  const { params, day } = useCycle();
  const now: PhaseId | null = day != null ? phaseOf(day, params) : null;
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title="Health & Wellness" onBack={onBack} />
      <Ui size={15} color={c.inkSoft} style={{ marginBottom: 14 }}>Six short guides for caring for yourself through the month{now ? `. The line under each is for your ${phaseName(now).toLowerCase()} phase` : ''}.</Ui>
      {WELLNESS.map((a) => {
        const Icon = ICONS[a.id];
        return (
          <Glass key={a.id} onPress={() => go('wellness:' + a.id)} label={a.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 10 }}>
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.matchaSoft, alignItems: 'center', justifyContent: 'center' }}><Icon size={28} color={c.matchaDeep} /></View>
            <View style={{ flex: 1 }}>
              <Ui size={16} weight="700">{a.title}</Ui>
              <Ui size={14} color={c.inkSoft}>{a.line}</Ui>
              {now ? <Ui size={13} color={phaseTone[now].deep} style={{ marginTop: 4 }} numberOfLines={2}>Now: {a.byPhase[now]}</Ui> : null}
            </View>
            <IconChevron size={20} color={c.inkSoft} />
          </Glass>
        );
      })}
      <Ui size={12} color={c.inkSoft} style={{ marginTop: 10 }}>{WELLNESS_SOURCES}</Ui>
    </ScrollView>
  );
}

/** One guide: what's going on, how it changes by phase, what may help, and when to see a doctor. */
export function WellnessArea({ id, go, onBack }: { id: WellnessId; go: Go; onBack: () => void }) {
  const a = WELLNESS.find((x) => x.id === id) ?? WELLNESS[0];
  const { params, day } = useCycle();
  const now: PhaseId | null = day != null ? phaseOf(day, params) : null;
  const [ph, setPh] = useState<PhaseId>(now ?? 'follicular');
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title={a.title} onBack={onBack} />
      {a.id === 'repro' ? (
        <View style={{ marginBottom: 12 }}><CycleMovie params={params} phase={ph} today={day} onPhase={setPh} startPaused /></View>
      ) : a.id === 'energy' || a.id === 'fitness' || a.id === 'mind' ? (
        <WellnessVisual id={a.id} phase={ph} params={params} today={day} />
      ) : a.art && ART[a.art].ready ? <Art id={a.art} style={{ marginBottom: 12 }} /> : null}
      <Glass style={{ padding: 16 }}><Ui size={15}>{a.intro}</Ui></Glass>

      <SectionTitle>Through your cycle</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {PHASE_ORDER.map((p) => <Chip key={p} label={`${phaseName(p)}${p === now ? ' (now)' : ''}`} selected={ph === p} tone={phaseTone[p].deep} icon={<PhaseIcon ph={p} size={16} color={ph === p ? '#fff' : undefined} />} onPress={() => setPh(p)} />)}
      </ScrollView>
      <Glass style={{ padding: 16, marginTop: 10, borderLeftWidth: 4, borderLeftColor: phaseTone[ph].main }}>
        <Ui size={15}>{a.byPhase[ph]}</Ui>
        <Ui size={12} color={c.inkSoft} style={{ marginTop: 6 }}>Bodies differ: this is what some people notice, not what you will feel.</Ui>
      </Glass>

      <SectionTitle>What may help</SectionTitle>
      <Glass style={{ padding: 16, gap: 10 }}>
        {a.help.map((h) => (
          <View key={h} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.matcha, marginTop: 7 }} />
            <Ui size={15} style={{ flex: 1 }}>{h}</Ui>
          </View>
        ))}
      </Glass>

      {a.conditions ? (
        <>
          <SectionTitle>Common conditions</SectionTitle>
          <Ui size={13} color={c.inkSoft} style={{ marginBottom: 10 }}>To help you know what to ask about. Only a clinician can diagnose these.</Ui>
          {a.conditions.map((k) => {
            const on = open === k.id;
            return (
              <Glass key={k.id} style={{ marginBottom: 10, overflow: 'hidden' }}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : k.id)} style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10 }}>
                  <Ui size={16} weight="700" style={{ flex: 1 }}>{k.name}</Ui>
                  <IconDown size={20} color={c.inkSoft} />
                </Pressable>
                {on ? (
                  <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 8 }}>
                    {ART[k.art].ready ? <Art id={k.art} width={160} style={{ alignSelf: 'center' }} /> : null}
                    <Ui size={15}>{k.what}</Ui>
                    <Ui size={14} weight="700" color={c.berry}>Signs some people notice</Ui>
                    {k.signs.map((s) => <Ui key={s} size={14}>• {s}</Ui>)}
                    <Ui size={14} color={c.inkSoft}>{k.note}</Ui>
                  </View>
                ) : null}
              </Glass>
            );
          })}
        </>
      ) : null}

      <SectionTitle>When to see a doctor</SectionTitle>
      <Glass style={{ padding: 16, gap: 8, borderWidth: 1, borderColor: 'rgba(178,58,92,0.25)' }}>
        {a.doctor.map((d) => <Ui key={d} size={15}>• {d}</Ui>)}
      </Glass>

      {a.links.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
          {a.links.map((l) => <Chip key={l.route + l.label} label={l.label} tone={c.matchaDeep} onPress={() => go(l.route)} />)}
        </View>
      ) : null}
      <Ui size={12} color={c.inkSoft} style={{ marginTop: 18 }}>{WELLNESS_SOURCES}</Ui>
    </ScrollView>
  );
}
