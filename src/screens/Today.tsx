import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Notice } from '../components/ui';
import { useStore } from '../state/store';
import { predict, effectiveParams } from '../engine/predict';
import { gardenState } from '../engine/cycle';
import { PHASES } from '../content/phases';
import { todaySummary } from '../content/explain';
import { Garden } from '../components/Garden';
import { LogForm } from './LogForm';
import { formatShort, todayISO } from '../engine/dates';

export function Today({ go }: { go: (tab: string) => void }) {
  const { data, markPeriodStart } = useStore();
  const today = todayISO();
  const pr = predict(data.profile, today);
  const params = effectiveParams(data.profile);
  const rawDay = pr.cycleDay ?? 1;
  const day = Math.min(rawDay, params.cycleLength);
  const g = gardenState(day, params);
  const ph = PHASES[g.phase];
  const sum = todaySummary(g);
  const late = pr.pastWindowDays > 0;
  const logged = data.logs[today]?.symptoms ?? [];
  const plain = data.settings.plainLanguage;

  return (
    <View>
      {pr.cycleDay == null ? <Notice>Add your last period start in Calendar to see your real cycle day. Showing a typical 28-day cycle for now.</Notice> : null}

      <Card tint={colors.cream}>
        <T size={13} weight="bold" color={colors.strawberryDeep}>{pr.cycleDay != null ? `CYCLE DAY ${rawDay}` : 'TYPICAL CYCLE · DAY 1'}</T>
        <H size={28} style={{ marginTop: 2 }}>{ph.emoji} {ph.name}</H>
        <T size={16} style={{ marginTop: 6 }}>{plain ? ph.short : sum.headline}</T>
        {pr.windowStart ? <T size={13} color={colors.cocoaSoft} style={{ marginTop: 8 }}>Next period window: {formatShort(pr.windowStart)} to {formatShort(pr.windowEnd!)} (an estimate; cycles vary).</T> : null}
      </Card>

      {late ? (
        <Card tint={colors.strawberrySoft}>
          <H size={18}>Your window was {formatShort(pr.windowStart!)} to {formatShort(pr.windowEnd!)}</H>
          <T size={15} style={{ marginTop: 4 }}>You are {pr.pastWindowDays} day{pr.pastWindowDays > 1 ? 's' : ''} past that window. Cycles vary. This is not a failure.</T>
          <View style={{ marginTop: 10 }}><Btn small label="Open the Delay Decoder" onPress={() => go('delay')} /></View>
        </Card>
      ) : null}

      <Card>
        <H size={20}>Inner Garden</H>
        <T size={14} color={colors.cocoaSoft} style={{ marginBottom: 12 }}>Drag the day bar to explore. Tap the uterus, ovary, egg or a hormone ribbon.</T>
        <Garden todayDay={day} params={params} reduceMotion={data.settings.reduceMotion} loggedSymptoms={logged} plain={plain} />
      </Card>

      {!plain ? (
        <Card>
          <H size={20}>What is happening today</H>
          <Block icon="🌊" title="Hormones" text={sum.hormones} />
          <Block icon="🌿" title="Uterus" text={sum.uterus} />
          <Block icon="🥚" title="Egg and ovary" text={sum.egg} />
          <Btn small kind="matcha" label={`Read about the ${ph.name.toLowerCase()}`} onPress={() => go('learn:' + g.phase)} />
        </Card>
      ) : null}

      <Card>
        <H size={20}>How are you feeling about it today?</H>
        <T size={14} color={colors.cocoaSoft}>Tap what fits. Takes about 10 seconds.</T>
        <LogForm date={today} phase={g.phase} compact />
        <View style={{ marginTop: 16, flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Btn small kind="ghost" label="🍓 My period started today" onPress={() => markPeriodStart(today)} />
        </View>
      </Card>
    </View>
  );
}

function Block({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
      <T size={22}>{icon}</T>
      <View style={{ flex: 1 }}>
        <T size={14} weight="bold" color={colors.matchaDeep}>{title.toUpperCase()}</T>
        <T size={15}>{text}</T>
      </View>
    </View>
  );
}
