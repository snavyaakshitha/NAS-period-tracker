import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Notice } from '../components/ui';
import { useStore } from '../state/store';
import { predict } from '../engine/predict';
import { todayISO, formatShort } from '../engine/dates';
import { DELAY_CAUSES, DELAY_NEXT_STEPS } from '../content/explain';
import { RED_FLAGS } from '../content/phases';

export function Delay({ go }: { go: (t: string) => void }) {
  const { data } = useStore();
  const pr = predict(data.profile, todayISO());
  const late = pr.pastWindowDays > 0;
  return (
    <View>
      <H size={26}>Delay Decoder</H>
      {pr.windowStart ? (
        <Card tint={late ? colors.strawberrySoft : colors.cream}>
          {late ? (
            <View>
              <H size={18}>Your predicted window was {formatShort(pr.windowStart)} to {formatShort(pr.windowEnd!)}.</H>
              <T size={16} style={{ marginTop: 6 }}>You are {pr.pastWindowDays} day{pr.pastWindowDays > 1 ? 's' : ''} past that window. Cycles vary. This is not a failure.</T>
            </View>
          ) : (
            <T size={16}>Your next period is expected between {formatShort(pr.windowStart)} and {formatShort(pr.windowEnd!)}. You are not past that window yet. Here is what can shift timing, in case it helps.</T>
          )}
        </Card>
      ) : <Notice>Add a period start date in Calendar to see your window.</Notice>}
      <T size={14} color={colors.cocoaSoft} style={{ marginBottom: 10 }}>This is education, not a diagnosis. Many things can change timing. Here are the common ones.</T>
      {DELAY_CAUSES.map((c) => (
        <Card key={c.title} style={{ paddingVertical: 12, marginBottom: 10 }}>
          <T size={16} weight="bold">{c.title}</T>
          <T size={15}>{c.body}</T>
        </Card>
      ))}
      <Card tint={colors.cream}>
        <H size={18}>What you can do</H>
        {DELAY_NEXT_STEPS.map((s) => <T key={s} size={15} style={{ marginTop: 6 }}>• {s}</T>)}
      </Card>
      <Card tint={colors.strawberrySoft}>
        <H size={18}>See someone soon if</H>
        {RED_FLAGS.map((s) => <T key={s} size={15} style={{ marginTop: 4 }}>• {s}</T>)}
      </Card>
      <Btn kind="matcha" label="Log how I'm feeling" onPress={() => go('log')} />
    </View>
  );
}
