import React, { useRef, useState } from 'react';
import { PanResponder, Pressable, View, LayoutChangeEvent, AccessibilityActionEvent } from 'react-native';
import { colors, phaseColors } from '../theme';
import { CycleParams, normalizeParams, phaseOf } from '../engine/cycle';
import { T } from '../state/ui';

interface Props { day: number; params: Partial<CycleParams>; todayDay: number; onChange: (d: number) => void }

export function Scrubber({ day, params, todayDay, onChange }: Props) {
  const p = normalizeParams(params);
  const n = p.cycleLength;
  const [w, setW] = useState(300);
  const wRef = useRef(300);
  const nRef = useRef(n);
  nRef.current = n;
  const cb = useRef(onChange); cb.current = onChange;
  const toDay = (x: number) => 1 + Math.min(1, Math.max(0, x / wRef.current)) * (nRef.current - 1);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => cb.current(toDay(e.nativeEvent.locationX)),
    onPanResponderMove: (e) => cb.current(toDay(e.nativeEvent.locationX)),
  })).current;
  const onLayout = (e: LayoutChangeEvent) => { wRef.current = e.nativeEvent.layout.width; setW(e.nativeEvent.layout.width); };
  const x = ((Math.min(day, n) - 1) / (n - 1)) * w;
  const step = (dx: number) => cb.current(Math.min(n, Math.max(1, Math.round(day) + dx)));
  const onAction = (e: AccessibilityActionEvent) => { if (e.nativeEvent.actionName === 'increment') step(1); if (e.nativeEvent.actionName === 'decrement') step(-1); };
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous day" onPress={() => step(-1)} style={btn}><T size={18} weight="bold">‹</T></Pressable>
        <View
          style={{ flex: 1, height: 52, justifyContent: 'center' }}
          onLayout={onLayout}
          accessible accessibilityRole="adjustable" accessibilityLabel="Day scrubber"
          accessibilityValue={{ min: 1, max: n, now: Math.round(day), text: `Cycle day ${Math.round(day)}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={onAction}
          {...pan.panHandlers}
        >
          <View pointerEvents="none" style={{ height: 14, borderRadius: 7, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.oat }}>
            {Array.from({ length: n }, (_, i) => <View key={i} style={{ flex: 1, backgroundColor: phaseColors[phaseOf(i + 1, p)], opacity: i + 1 <= day ? 0.95 : 0.35 }} />)}
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', left: ((todayDay - 1) / (n - 1)) * w - 3, top: 8, width: 6, height: 6, borderRadius: 3, backgroundColor: colors.cocoa }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: x - 15, top: 11, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.cream, borderWidth: 3, borderColor: colors.cocoa, alignItems: 'center', justifyContent: 'center' }}>
            <T size={11} weight="bold">{Math.round(day)}</T>
          </View>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Next day" onPress={() => step(1)} style={btn}><T size={18} weight="bold">›</T></Pressable>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
        <T size={12} color={colors.cocoaSoft}>Day 1</T>
        <Pressable accessibilityRole="button" accessibilityLabel="Jump to today" onPress={() => cb.current(todayDay)}><T size={13} weight="bold" color={colors.strawberryDeep}>● Today (day {Math.round(todayDay)})</T></Pressable>
        <T size={12} color={colors.cocoaSoft}>Day {n}</T>
      </View>
    </View>
  );
}
const btn = { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.oat, alignItems: 'center' as const, justifyContent: 'center' as const };
