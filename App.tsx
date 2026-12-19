import React, { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, SafeAreaView, ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors } from './src/theme';
import { StoreProvider, useStore } from './src/state/store';
import { CloudProvider } from './src/cloud/CloudProvider';
import { H, ScaleProvider, T } from './src/state/ui';
import { Onboarding } from './src/screens/Onboarding';
import { Today } from './src/screens/Today';
import { CalendarScreen } from './src/screens/Calendar';
import { Learn } from './src/screens/Learn';
import { Delay } from './src/screens/Delay';
import { Insights } from './src/screens/Insights';
import { Settings } from './src/screens/Settings';
import { Lock } from './src/screens/Lock';
import { LogForm } from './src/screens/LogForm';
import { Card } from './src/components/ui';
import { effectiveParams, predict } from './src/engine/predict';
import { gardenState } from './src/engine/cycle';
import { todayISO } from './src/engine/dates';
import { syncNotifications } from './src/util/notify';
import { PhaseId } from './src/engine/cycle';

const TABS = [
  { id: 'today', label: 'Today', icon: '🍓' },
  { id: 'calendar', label: 'Calendar', icon: '🗓️' },
  { id: 'log', label: 'Log', icon: '✏️' },
  { id: 'learn', label: 'Learn', icon: '🌱' },
  { id: 'insights', label: 'Insights', icon: '📈' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

function Shell() {
  const { data, ready, decoy } = useStore();
  const [tab, setTab] = useState('today');
  const [phase, setPhase] = useState<PhaseId | undefined>();
  const [locked, setLocked] = useState(true);
  const scroller = useRef<any>(null);
  const s = data.settings;

  // Re-lock when the app returns from the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active' && s.lockEnabled) setLocked(true); });
    return () => sub.remove();
  }, [s.lockEnabled]);

  // Keep notifications in sync with data (phone only; no-op on web).
  const sig = JSON.stringify([data.profile, s.notifications, s.neutralNotifications, s.notifyHour, s.quietStart, s.quietEnd]);
  useEffect(() => { if (ready && !decoy && s.notifications) syncNotifications(data, todayISO()); }, [sig, ready, decoy]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (t: string) => {
    if (t.startsWith('learn:')) { setPhase(t.split(':')[1] as PhaseId); setTab('learn'); } else setTab(t);
    scroller.current?.scrollTo({ y: 0, animated: false });
  };

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.cream }} />;
  if (s.lockEnabled && locked && !decoy) return <Lock onUnlock={() => setLocked(false)} />;
  if (!data.onboarded) return <Onboarding />;

  const pr = predict(data.profile, todayISO());
  const params = effectiveParams(data.profile);
  const logPhase = gardenState(Math.min(pr.cycleDay ?? 1, params.cycleLength), params).phase;
  const title = s.discreetName ? 'Daily Notes' : 'Monthlies';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.cream }}>
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 34 : 12, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <T size={24}>{s.discreetName ? '📓' : '🍓'}</T>
        <H size={20} style={{ flex: 1 }}>{title}</H>
        <Pressable accessibilityRole="button" accessibilityLabel="Quick hide: lock the app now" onPress={() => { if (s.lockEnabled) setLocked(true); else setTab('settings'); }}>
          <T size={20}>{s.lockEnabled ? '🔒' : '🔓'}</T>
        </Pressable>
      </View>
      <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40, maxWidth: 720, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        {tab === 'today' && <Today go={go} />}
        {tab === 'calendar' && <CalendarScreen />}
        {tab === 'log' && (
          <View>
            <H size={26}>Log today</H>
            <T size={14} color={colors.cocoaSoft} style={{ marginBottom: 10 }}>How are you feeling about it today?</T>
            <Card><LogForm date={todayISO()} phase={logPhase} /></Card>
          </View>
        )}
        {tab === 'learn' && <Learn key={phase} initial={phase} go={go} />}
        {tab === 'delay' && <Delay go={go} />}
        {tab === 'insights' && <Insights go={go} />}
        {tab === 'settings' && <Settings />}
      </ScrollView>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 2, borderTopColor: colors.cocoa, paddingBottom: 6 }}>
        {TABS.map((t) => {
          const on = tab === t.id || (t.id === 'learn' && tab === 'delay');
          return (
            <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t.label} onPress={() => { setPhase(undefined); go(t.id); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, minHeight: 52, backgroundColor: on ? colors.matcha + '66' : 'transparent' }}>
              <T size={20}>{t.icon}</T>
              <T size={11} weight={on ? 'bold' : 'regular'}>{t.label}</T>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function Scaled({ children }: { children: React.ReactNode }) {
  const { data } = useStore();
  return <ScaleProvider value={data.settings.textScale}>{children}</ScaleProvider>;
}

export default function App() {
  return (
    <StoreProvider>
      <CloudProvider>
        <Scaled>
          <StatusBar style="dark" />
          <Shell />
        </Scaled>
      </CloudProvider>
    </StoreProvider>
  );
}
