import React, { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, SafeAreaView, ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from './src/state/store';
import { CloudProvider } from './src/cloud/CloudProvider';
import { ScaleProvider } from './src/state/ui';
import { CalendarScreen } from './src/screens/Calendar';
import { Learn } from './src/screens/Learn';
import { Delay } from './src/screens/Delay';
import { Insights } from './src/screens/Insights';
import { Settings } from './src/screens/Settings';
import { Lock } from './src/screens/Lock';
import { c } from './src/v2/tokens';
import { Ui } from './src/v2/type';
import { IconCalendar, IconToday, IconYou } from './src/v2/icons';
import { TodayV2 } from './src/v2/TodayV2';
import { Welcome } from './src/v2/Welcome';
import { Intro } from './src/v2/Intro';
import { InstallGuide } from './src/v2/InstallGuide';
import { shouldOfferInstall, skipInstall } from './src/util/pwa';
import { todayISO } from './src/engine/dates';
import { syncNotifications } from './src/util/notify';
import { PhaseId } from './src/engine/cycle';

const TABS = [
  { id: 'today', label: 'Today', Icon: IconToday },
  { id: 'calendar', label: 'Calendar', Icon: IconCalendar },
  { id: 'you', label: 'You', Icon: IconYou },
] as const;

function Shell() {
  const { data, ready, decoy } = useStore();
  const [tab, setTab] = useState('today');
  const [phase, setPhase] = useState<PhaseId | undefined>();
  const [locked, setLocked] = useState(true);
  const [welcomed, setWelcomed] = useState(false);
  const [offerInstall, setOfferInstall] = useState(shouldOfferInstall);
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
    if (t.startsWith('learn:')) { setPhase(t.split(':')[1] as PhaseId); setTab('learn'); } else setTab(t === 'settings' || t === 'insights' ? 'you' : t === 'log' ? 'today' : t);
    scroller.current?.scrollTo({ y: 0, animated: false });
  };

  if (!ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (offerInstall) return <InstallGuide onSkip={() => { skipInstall(); setOfferInstall(false); }} />;
  if (s.lockEnabled && locked && !decoy) return <Lock onUnlock={() => setLocked(false)} />;
  if (!data.onboarded) return welcomed ? <Intro /> : <Welcome onNext={() => setWelcomed(true)} />;

  const old = (node: React.ReactNode) => (
    <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{node}</ScrollView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ height: Platform.OS === 'android' ? 30 : 8 }} />
      <View style={{ flex: 1 }}>
        {tab === 'today' && <TodayV2 onLate={() => go('delay')} />}
        {tab === 'calendar' && old(<CalendarScreen />)}
        {tab === 'you' && old(<><Insights go={go} /><View style={{ height: 24 }} /><Settings /></>)}
        {tab === 'learn' && old(<Learn key={phase} initial={phase} go={go} />)}
        {tab === 'delay' && old(<Delay go={go} />)}
      </View>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: c.bg, borderTopWidth: 1, borderTopColor: c.line, paddingTop: 6, paddingBottom: 4 }}>
        {TABS.map(({ id, label, Icon }) => {
          const on = tab === id || (id === 'today' && (tab === 'learn' || tab === 'delay'));
          return (
            <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={() => { setPhase(undefined); go(id); }} style={{ flex: 1, alignItems: 'center', minHeight: 50, justifyContent: 'center', gap: 3 }}>
              <Icon size={24} color={on ? c.ink : c.inkFaint} />
              <Ui size={11} color={on ? c.ink : c.inkFaint} weight={on ? '600' : '400'}>{label}</Ui>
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
