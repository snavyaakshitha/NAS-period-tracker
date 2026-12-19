import React, { useRef, useState } from 'react';
import { Modal, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { c } from './tokens';
import { Label, Say, Ui } from './type';
import { IconClose } from './icons';
import { BodyView, liningWords } from './BodyView';
import { HormoneBars } from './HormoneBars';
import { OvaryClose } from './OvaryClose';
import { CycleParams, gardenState, PhaseId } from '../engine/cycle';
import { explainStructure } from '../content/explain';
import { PHASES } from '../content/phases';

const HELPS: Record<PhaseId, string[]> = {
  menstrual: ['Warmth on your lower belly or back', 'Rest without guilt', 'Iron-rich foods like lentils, spinach, red meat', 'Gentle stretching or a slow walk'],
  follicular: ['A good week for harder workouts', 'Plans and new things, if you feel like it', 'Regular meals to keep energy steady'],
  ovulation: ['Notice your discharge: clear and stretchy is normal now', 'Drink water', 'If you are trying to avoid pregnancy, this app is not contraception'],
  luteal: ['Steady meals with protein and complex carbs', 'Less salt can ease bloating', 'An earlier bedtime', 'Fewer big decisions on short-fuse days'],
};

export function WhySheet({ visible, onClose, day, params }: { visible: boolean; onClose: () => void; day: number; params: Partial<CycleParams> }) {
  const { width } = useWindowDimensions();
  const W = Math.min(width, 520);
  const [page, setPage] = useState(0);
  const ref = useRef<any>(null);
  const g = gardenState(day, params);
  const pages = [
    { label: 'Hormones', title: 'Your hormones today', body: <HormoneBars h={g.hormones} /> },
    {
      label: 'Lining', title: `Your lining is ${liningWords(g.endometriumMm, g.phase)}`,
      body: <View><View style={{ aspectRatio: 340 / 194 }}><BodyView day={day} params={params} still /></View><Say size={18} style={{ marginTop: 12 }}>{explainStructure('uterus', g).body[0]}</Say><Ui size={14} color={c.inkSoft} style={{ marginTop: 8 }}>Typically about {Math.round(g.endometriumMm)} mm today. Over a cycle it goes from about 1 to 15 mm.</Ui></View>,
    },
    {
      label: g.follicle.ruptured ? 'Ovary' : 'Egg', title: g.follicle.ruptured ? 'Your ovary is making progesterone' : 'An egg is getting ready',
      body: <View><View style={{ aspectRatio: 2, marginBottom: 14 }}><OvaryClose f={g.follicle} /></View><Say size={18}>{explainStructure('ovary', g).body[0]}</Say><Ui size={15} color={c.inkSoft} style={{ marginTop: 10 }}>{explainStructure(g.follicle.ruptured ? 'ovary' : 'egg', g).body[1]}</Ui></View>,
    },
    {
      label: 'What helps', title: 'What often helps now',
      body: <View style={{ gap: 12 }}>{HELPS[g.phase].map((h) => <View key={h} style={{ flexDirection: 'row', gap: 10 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.rose, marginTop: 9 }} /><Say size={18} style={{ flex: 1 }}>{h}</Say></View>)}<View style={{ marginTop: 18, padding: 16, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}><Label>Worth a check-up</Label><Ui size={14} color={c.inkSoft} style={{ marginTop: 6 }}>{PHASES[g.phase].flag}</Ui></View></View>,
    },
  ];
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPage(Math.round(e.nativeEvent.contentOffset.x / W));
  const go = (i: number) => { ref.current?.scrollTo({ x: i * W, animated: true }); setPage(i); };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center' }}>
        <View style={{ width: W, flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 22 }}>
            <Label>Why · day {Math.round(day)}</Label>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={12}><IconClose /></Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 22, marginTop: 14 }}>
            {pages.map((p, i) => (
              <Pressable key={p.label} onPress={() => go(i)} accessibilityRole="tab" accessibilityState={{ selected: page === i }} accessibilityLabel={p.label} style={{ flex: 1, paddingVertical: 6 }}>
                <View style={{ height: 3, borderRadius: 2, backgroundColor: i <= page ? c.ink : c.line }} />
              </Pressable>
            ))}
          </View>
          <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} onScroll={onScroll} scrollEventThrottle={64} style={{ flex: 1 }}>
            {pages.map((p) => (
              <View key={p.label} style={{ width: W, paddingHorizontal: 22, paddingTop: 20 }}>
                <Say size={30} style={{ marginBottom: 22 }}>{p.title}</Say>
                {p.body}
              </View>
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: 34 }}>
            <Pressable onPress={() => (page > 0 ? go(page - 1) : onClose())} accessibilityRole="button" hitSlop={10}><Ui size={16} color={c.inkSoft}>{page > 0 ? 'Back' : 'Close'}</Ui></Pressable>
            <Pressable onPress={() => (page < pages.length - 1 ? go(page + 1) : onClose())} accessibilityRole="button" hitSlop={10}><Ui size={16} weight="600" color={c.rose}>{page < pages.length - 1 ? `Next: ${pages[page + 1].label}` : 'Done'}</Ui></Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
