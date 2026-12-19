import React from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleProp, View, ViewStyle, useWindowDimensions } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { c, r } from './tokens';
import { Title, Ui } from './type';
import { IconBack, IconClose } from './icons';

const blur = (px: number): ViewStyle => (Platform.OS === 'web' ? ({ backdropFilter: `blur(${px}px) saturate(140%)`, WebkitBackdropFilter: `blur(${px}px) saturate(140%)` } as any) : {});

/** Strawberry-milk background with a soft matcha haze. Sits behind every screen. */
export function Background() {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.bgTop} /><Stop offset="1" stopColor={c.bgBottom} />
          </LinearGradient>
          <RadialGradient id="m" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#CFE0A8" stopOpacity="0.55" /><Stop offset="1" stopColor="#CFE0A8" stopOpacity="0" /></RadialGradient>
          <RadialGradient id="p" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#F2B6C6" stopOpacity="0.7" /><Stop offset="1" stopColor="#F2B6C6" stopOpacity="0" /></RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#bg)" />
        <Ellipse cx={width * 0.05} cy={height * 0.32} rx={width * 0.45} ry={width * 0.45} fill="url(#m)" />
        <Ellipse cx={width * 0.95} cy={height * 0.78} rx={width * 0.5} ry={width * 0.5} fill="url(#m)" />
        <Ellipse cx={width * 0.9} cy={height * 0.08} rx={width * 0.55} ry={width * 0.4} fill="url(#p)" />
      </Svg>
    </View>
  );
}

/** Frosted glass card. */
export function Glass({ children, style, strong, onPress, label }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; strong?: boolean; onPress?: () => void; label?: string }) {
  const base: ViewStyle = {
    backgroundColor: strong ? c.glassStrong : c.glass, borderRadius: r.lg, borderWidth: 1, borderColor: c.glassEdge,
    shadowColor: c.glassShade, shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 2, ...blur(18),
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [base, style, pressed && { opacity: 0.8, transform: [{ scale: 0.985 }] }]}>
      {children}
    </Pressable>
  );
}

export function Primary({ label, onPress, icon, disabled, tone = c.berry }: { label: string; onPress: () => void; icon?: React.ReactNode; disabled?: boolean; tone?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} onPress={disabled ? undefined : onPress}
      style={({ pressed }) => ({ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 54, paddingHorizontal: 24, borderRadius: r.pill, backgroundColor: tone, opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        shadowColor: tone, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 })}>
      {icon}
      <Ui size={17} weight="600" color="#fff">{label}</Ui>
    </Pressable>
  );
}

export function Secondary({ label, onPress, icon, tone = c.berry }: { label: string; onPress: () => void; icon?: React.ReactNode; tone?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', minHeight: 46, paddingHorizontal: 18, borderRadius: r.pill, backgroundColor: c.glassStrong, borderWidth: 1, borderColor: c.line, opacity: pressed ? 0.75 : 1 })}>
      {icon}
      <Ui size={15} weight="600" color={tone}>{label}</Ui>
    </Pressable>
  );
}

export function RoundButton({ label, onPress, children, size = 44 }: { label: string; onPress: () => void; children: React.ReactNode; size?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}
      style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: c.glassStrong, borderWidth: 1, borderColor: c.glassEdge, opacity: pressed ? 0.7 : 1, ...blur(12) })}>
      {children}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, tone = c.berry, icon }: { label: string; selected?: boolean; onPress: () => void; tone?: string; icon?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 9, paddingHorizontal: 15, borderRadius: r.pill, minHeight: 42, backgroundColor: selected ? tone : c.glassStrong, borderWidth: 1, borderColor: selected ? tone : c.glassEdge, opacity: pressed ? 0.75 : 1 })}>
      {icon}
      <Ui size={14} weight="600" color={selected ? '#fff' : c.ink}>{label}</Ui>
    </Pressable>
  );
}

export interface SegItem<T extends string> { id: T; label: string; icon?: (color: string) => React.ReactNode }
/** Glass segmented control. Berry for Log Today, matcha for the learning screens. */
export function Segmented<T extends string>({ items, value, onChange, tone = c.berry, tall }: { items: SegItem<T>[]; value: T; onChange: (id: T) => void; tone?: string; tall?: boolean }) {
  return (
    <Glass style={{ flexDirection: 'row', padding: 5, borderRadius: r.lg }}>
      {items.map((it) => {
        const on = it.id === value;
        return (
          <Pressable key={it.id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={it.label} onPress={() => onChange(it.id)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: tall ? 62 : 40, borderRadius: r.md, backgroundColor: on ? tone : 'transparent',
              shadowColor: tone, shadowOpacity: on ? 0.3 : 0, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }}>
            {it.icon ? it.icon(on ? '#fff' : c.berry) : null}
            <Ui size={tall ? 12 : 14} weight={on ? '600' : '500'} color={on ? '#fff' : c.ink} numberOfLines={1}>{it.label}</Ui>
          </Pressable>
        );
      })}
    </Glass>
  );
}

/** Screen header: back, centred serif title, optional right button. */
export function Header({ title, onBack, right, close }: { title: string; onBack?: () => void; right?: React.ReactNode; close?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52, marginBottom: 6 }}>
      <View style={{ width: 44 }}>
        {onBack ? <Pressable accessibilityRole="button" accessibilityLabel={close ? 'Close' : 'Back'} onPress={onBack} hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center' }}>{close ? <IconClose size={26} color={c.ink} /> : <IconBack size={26} color={c.ink} />}</Pressable> : null}
      </View>
      <Title size={27} center style={{ flex: 1 }} numberOfLines={1}>{title}</Title>
      <View style={{ width: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/** Bottom sheet in frosted glass. */
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const { height } = useWindowDimensions();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(61,34,48,0.25)' }} />
        <View style={{ maxHeight: height * 0.92, backgroundColor: '#FBEDF0', borderTopLeftRadius: r.xl, borderTopRightRadius: r.xl, overflow: 'hidden' }}>
          <Background />
          <View style={{ paddingHorizontal: 18, paddingTop: 10 }}>
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.line, marginBottom: 4 }} />
            <Header title={title} onBack={onClose} close />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/** Small "i" note in a glass card: for honest caveats. */
export function Note({ children, title, icon }: { children: React.ReactNode; title?: string; icon?: React.ReactNode }) {
  return (
    <Glass style={{ flexDirection: 'row', gap: 12, padding: 14, alignItems: 'flex-start' }}>
      {icon}
      <View style={{ flex: 1 }}>
        {title ? <Ui size={15} weight="700" color={c.berry}>{title}</Ui> : null}
        <Ui size={14} color={c.inkSoft}>{children}</Ui>
      </View>
    </Glass>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 }}>
      <Title size={22}>{children}</Title>
      {right}
    </View>
  );
}
