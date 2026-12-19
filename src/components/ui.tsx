import React from 'react';
import { Pressable, View, ViewStyle, StyleProp } from 'react-native';
import { colors, radius } from '../theme';
import { T } from '../state/ui';

export function Card({ children, style, tint }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; tint?: string }) {
  return (
    <View style={[{ backgroundColor: tint ?? 'rgba(255,255,255,0.62)', borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', marginBottom: 14, shadowColor: '#C98A9B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 16, elevation: 2 }, style]}>{children}</View>
  );
}

export function Btn({ label, onPress, kind = 'primary', small, disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'matcha' | 'danger'; small?: boolean; disabled?: boolean }) {
  const bg = kind === 'primary' ? colors.strawberry : kind === 'matcha' ? colors.matcha : kind === 'danger' ? '#B23A5C' : 'rgba(255,255,255,0.8)';
  const fg = kind === 'primary' || kind === 'danger' ? '#FFFFFF' : colors.cocoa;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} onPress={disabled ? undefined : onPress}
      style={({ pressed }) => ({ backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1, paddingVertical: small ? 10 : 14, paddingHorizontal: small ? 16 : 22, borderRadius: radius.pill, borderWidth: kind === 'ghost' ? 1 : 0, borderColor: 'rgba(142,36,69,0.14)', alignItems: 'center', justifyContent: 'center', minHeight: 44, alignSelf: 'flex-start' })}>
      <T size={small ? 14 : 16} weight="bold" color={fg}>{label}</T>
    </Pressable>
  );
}

export function Pill({ label, selected, onPress, emoji, color }: { label: string; selected?: boolean; onPress: () => void; emoji?: string; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} accessibilityLabel={label} onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 9, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: selected ? colors.strawberry : 'rgba(255,255,255,0.9)', backgroundColor: selected ? (color ?? colors.matcha) : colors.cream, minHeight: 44 }}>
      {emoji ? <T size={16}>{emoji}</T> : null}
      <T size={14} weight="bold">{label}</T>
    </Pressable>
  );
}

export function Row({ children, gap = 8 }: { children: React.ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>{children}</View>;
}

export function Stepper({ value, onChange, min, max, unit }: { value: number; onChange: (n: number) => void; min: number; max: number; unit?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Decrease" onPress={() => onChange(Math.max(min, value - 1))} style={sb}><T size={22} weight="bold">−</T></Pressable>
      <T size={22} weight="bold" accessibilityLiveRegion="polite">{value}{unit ? ` ${unit}` : ''}</T>
      <Pressable accessibilityRole="button" accessibilityLabel="Increase" onPress={() => onChange(Math.min(max, value + 1))} style={sb}><T size={22} weight="bold">+</T></Pressable>
    </View>
  );
}
const sb = { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.matcha, borderWidth: 0, borderColor: colors.cocoa, alignItems: 'center' as const, justifyContent: 'center' as const };

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (b: boolean) => void; hint?: string }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={label} onPress={() => onChange(!value)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 48 }}>
      <View style={{ flex: 1 }}>
        <T size={16} weight="bold">{label}</T>
        {hint ? <T size={13} color={colors.cocoaSoft}>{hint}</T> : null}
      </View>
      <View style={{ width: 52, height: 30, borderRadius: 15, backgroundColor: value ? colors.matchaMoss : colors.oatDeep, borderWidth: 0, justifyContent: 'center', paddingHorizontal: 4 }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignSelf: value ? 'flex-end' : 'flex-start' }} />
      </View>
    </Pressable>
  );
}

export function Notice({ children, kind = 'info' }: { children: React.ReactNode; kind?: 'info' | 'care' }) {
  return (
    <View style={{ backgroundColor: kind === 'care' ? colors.strawberrySoft : 'rgba(255,255,255,0.55)', borderRadius: radius.md, padding: 14, marginBottom: 14, borderLeftWidth: 4, borderLeftColor: kind === 'care' ? colors.strawberry : colors.matchaMoss }}>
      <T size={14}>{children}</T>
    </View>
  );
}
