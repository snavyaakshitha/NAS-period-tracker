import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '../theme';
import { H, T } from '../state/ui';
import { hashPin, useStore } from '../state/store';

export function Lock({ onUnlock }: { onUnlock: () => void }) {
  const { data, setDecoy } = useStore();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const s = data.settings;

  useEffect(() => {
    if (!s.biometric) return;
    (async () => {
      try {
        const LA = await import('expo-local-authentication');
        if (await LA.hasHardwareAsync() && await LA.isEnrolledAsync()) {
          const r = await LA.authenticateAsync({ promptMessage: 'Unlock' });
          if (r.success) onUnlock();
        }
      } catch { /* fall back to PIN */ }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (p: string) => {
    const h = hashPin(p);
    if (h === s.pinHash) { setDecoy(false); onUnlock(); }
    else if (s.decoyPinHash && h === s.decoyPinHash) { setDecoy(true); onUnlock(); }
    else { setErr('That PIN did not match.'); setPin(''); }
  };
  const press = (d: string) => {
    setErr('');
    const next = (pin + d).slice(0, 8);
    setPin(next);
    if (s.pinHash && hashPin(next) === s.pinHash || (s.decoyPinHash && hashPin(next) === s.decoyPinHash)) submit(next);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <T size={40}>🍵</T>
      <H size={24} style={{ marginTop: 8 }}>Enter your PIN</H>
      <View accessible accessibilityLabel={`${pin.length} digits entered`} style={{ flexDirection: 'row', gap: 10, marginVertical: 18, height: 18 }}>
        {pin.split('').map((_, i) => <View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: colors.cocoa }} />)}
      </View>
      {err ? <T size={14} color={colors.strawberryDeep} accessibilityLiveRegion="polite">{err}</T> : null}
      <View style={{ width: 264, flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 8 }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].map((k) => (
          <Pressable key={k} accessibilityRole="button" accessibilityLabel={k === '⌫' ? 'Delete' : k} onPress={() => (k === '⌫' ? setPin(pin.slice(0, -1)) : k === 'OK' ? submit(pin) : press(k))}
            style={{ width: 76, height: 60, borderRadius: 30, backgroundColor: k === 'OK' ? colors.matcha : colors.oat, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.cocoa }}>
            <T size={22} weight="bold">{k}</T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
