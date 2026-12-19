import React from 'react';
import { ScrollView, View } from 'react-native';
import { c } from './tokens';
import { Ui } from './type';
import { Glass, Header } from './ui';
import { IconBowl, IconBolt, IconDumbbell, IconSmile, IconSparkle, IconUterus } from './icons';

const AREAS = [
  { label: 'Reproductive Health', line: 'Your ovaries, uterus and cervix, and what changes each cycle.', Icon: IconUterus },
  { label: 'Skin & Hormones', line: 'Why skin changes across the month, and what helps.', Icon: IconSparkle },
  { label: 'Energy & Recovery', line: 'Rest, iron and working with your energy, not against it.', Icon: IconBolt },
  { label: 'Digestive Health', line: 'Bloating, gut changes and the hormones behind them.', Icon: IconBowl },
  { label: 'Fitness & Nutrition', line: 'Moving and eating in a way that suits each phase.', Icon: IconDumbbell },
  { label: 'Mental Wellbeing', line: 'Mood, PMS and when to ask for support.', Icon: IconSmile },
];

/** Health & Wellness. The six areas are written in a later update; this lists what's coming. */
export function Wellness({ onBack }: { onBack: () => void }) {
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
      <Header title="Health & Wellness" onBack={onBack} />
      <Ui size={15} color={c.inkSoft} style={{ marginBottom: 12 }}>Six guides for caring for yourself through the month. They’re being written with sources now and will appear here in an update.</Ui>
      {AREAS.map(({ label, line, Icon }) => (
        <Glass key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 10 }}>
          <Icon size={30} />
          <View style={{ flex: 1 }}>
            <Ui size={16} weight="700">{label}</Ui>
            <Ui size={14} color={c.inkSoft}>{line}</Ui>
          </View>
          <Ui size={12} weight="600" color={c.matchaDeep}>Soon</Ui>
        </Glass>
      ))}
    </ScrollView>
  );
}
