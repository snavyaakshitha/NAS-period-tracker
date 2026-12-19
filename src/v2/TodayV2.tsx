import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { c, phaseTint } from './tokens';
import { Label, Say, Ui } from './type';
import { Surface, Chip } from './ui';
import { IconArrow } from './icons';
import { BodyView } from './BodyView';
import { WhySheet } from './WhySheet';
import { useGardenClock } from '../components/useClock';
import { useStore } from '../state/store';
import { effectiveParams, predict } from '../engine/predict';
import { gardenState, phaseOf } from '../engine/cycle';
import { formatLong, formatShort, todayISO } from '../engine/dates';
import { PHASES } from '../content/phases';
import { checkInReply, dayVoice } from '../content/voice';

const MOOD_IDS: Record<string, string> = { good: 'calm', sunny: 'sunny' };

export function TodayV2({ onLate }: { onLate: () => void }) {
  const { data, logDay } = useStore();
  const today = todayISO();
  const pr = predict(data.profile, today);
  const params = effectiveParams(data.profile);
  const raw = pr.cycleDay ?? 1;
  const day = Math.min(raw, params.cycleLength);
  const g = gardenState(day, params);
  const { t } = useGardenClock(day, data.settings.reduceMotion);
  const v = dayVoice(g, params.cycleLength);
  const [why, setWhy] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const log = data.logs[today] ?? {};
  const late = pr.pastWindowDays > 0;
  const toGo = pr.expected ? Math.max(0, Math.round((new Date(pr.expected).getTime() - new Date(today).getTime()) / 86400000)) : null;

  const picked = (id: string) => (MOOD_IDS[id] ? log.mood === MOOD_IDS[id] : id === 'cravings' ? !!log.cravings?.length : !!log.symptoms?.includes(id));
  const tap = (id: string) => {
    if (MOOD_IDS[id]) logDay(today, { mood: picked(id) ? undefined : MOOD_IDS[id] });
    else if (id === 'cravings') logDay(today, { cravings: picked(id) ? [] : ['carbs'] });
    else { const s = log.symptoms ?? []; logDay(today, { symptoms: s.includes(id) ? s.filter((x) => x !== id) : [...s, id] }); }
    setReply(picked(id) ? null : checkInReply(id, g.phase));
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 8, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <Label>{formatLong(today)}</Label>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 6 }}>
        <Say size={42} weight="400" style={{ letterSpacing: -1 }}>Day {raw}</Say>
        <View style={{ alignItems: 'flex-end', paddingBottom: 6 }}>
          <Ui size={15} weight="600" color={phaseTint[g.phase]}>{PHASES[g.phase].name}</Ui>
          {pr.cycleDay == null ? <Ui size={13} color={c.inkSoft}>typical cycle</Ui>
            : late ? <Ui size={13} color={c.inkSoft}>period {pr.pastWindowDays}d past window</Ui>
            : toGo != null ? <Ui size={13} color={c.inkSoft}>period in ~{toGo} days</Ui> : null}
        </View>
      </View>

      <CycleLine day={day} len={params.cycleLength} params={params} />

      <Surface style={{ marginTop: 16, paddingVertical: 10, paddingHorizontal: 6 }}>
        <View style={{ aspectRatio: 340 / 194 }}><BodyView day={day} params={params} t={t} still={data.settings.reduceMotion} /></View>
      </Surface>

      <View style={{ marginTop: 20 }}>
        {late ? (
          <Say size={21}>Your period hasn't started yet. Your window was {formatShort(pr.windowStart!)} to {formatShort(pr.windowEnd!)}. Cycles shift with stress, sleep, illness and more.</Say>
        ) : (
          <Say size={21}>{v.happening} <Say size={21} color={c.rose}>{v.why}</Say></Say>
        )}
        <Pressable onPress={() => (late ? onLate() : setWhy(true))} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, alignSelf: 'flex-start', minHeight: 40 }} hitSlop={8}>
          <Ui size={15} weight="600">{late ? 'Why it might be late' : 'See what’s happening'}</Ui><IconArrow size={18} />
        </Pressable>
      </View>

      <View style={{ marginTop: 14 }}>
        <Label>How are you feeling?</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {v.feelings.map((f) => <Chip key={f.id} label={f.label} selected={picked(f.id)} onPress={() => tap(f.id)} />)}
        </View>
        {reply ? <Say size={16} italic color={c.inkSoft} style={{ marginTop: 12 }} accessibilityLiveRegion="polite">{reply}</Say> : null}
      </View>

      <WhySheet visible={why} onClose={() => setWhy(false)} day={day} params={params} />
    </ScrollView>
  );
}

function CycleLine({ day, len, params }: { day: number; len: number; params: ReturnType<typeof effectiveParams> }) {
  return (
    <View style={{ marginTop: 14 }} accessible accessibilityLabel={`Day ${day} of about ${len}`}>
      <View style={{ flexDirection: 'row', height: 4, borderRadius: 2, overflow: 'hidden', gap: 2 }}>
        {Array.from({ length: len }, (_, i) => <View key={i} style={{ flex: 1, backgroundColor: phaseTint[phaseOf(i + 1, params)], opacity: i + 1 <= day ? 0.9 : 0.22 }} />)}
      </View>
      <View style={{ position: 'absolute', left: `${((day - 0.5) / len) * 100}%`, top: -4, width: 12, height: 12, marginLeft: -6, borderRadius: 6, backgroundColor: c.surface, borderWidth: 2, borderColor: c.ink }} />
    </View>
  );
}
