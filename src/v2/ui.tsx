import React from 'react';
import { Pressable, View, ViewStyle, StyleProp } from 'react-native';
import { c, r } from './tokens';
import { Ui } from './type';

export function Surface({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: c.surface, borderRadius: r.lg, shadowColor: '#3A2A20', shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 }, style]}>{children}</View>;
}

export function Chip({ label, selected, onPress, tone = c.ink }: { label: string; selected?: boolean; onPress: () => void; tone?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ paddingVertical: 10, paddingHorizontal: 16, borderRadius: r.pill, minHeight: 44, justifyContent: 'center', backgroundColor: selected ? tone : c.surface, borderWidth: 1, borderColor: selected ? tone : c.line, opacity: pressed ? 0.7 : 1 })}>
      <Ui size={15} weight="500" color={selected ? '#fff' : c.ink}>{label}</Ui>
    </Pressable>
  );
}

export function Primary({ label, onPress, dark, outline, icon }: { label: string; onPress: () => void; dark?: boolean; outline?: boolean; icon?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 54, borderRadius: 14, backgroundColor: outline ? c.surface : dark ? c.black : c.rose, borderWidth: outline ? 1 : 0, borderColor: c.line, opacity: pressed ? 0.85 : 1 })}>
      {icon}
      <Ui size={17} weight="600" color={outline ? c.ink : '#fff'}>{label}</Ui>
    </Pressable>
  );
}
