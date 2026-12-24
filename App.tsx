import React, { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, SafeAreaView, ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from './src/state/store';
import { CloudProvider } from './src/cloud/CloudProvider';
import { ScaleProvider } from './src/state/ui';
import { Delay } from './src/screens/Delay';
import { InsightsV3 } from './src/v3/Insights';
import { Lock } from './src/screens/Lock';
import { c } from './src/v3/tokens';
import { Ui } from './src/v3/type';
import { Background, Glass, Header } from './src/v3/ui';
import { IconCalendar, IconHome, IconInsights, IconPlus, IconYou } from './src/v3/icons';
import { Home } from './src/v3/Home';
import { LogToday } from './src/v3/LogToday';
import { CalendarV3 } from './src/v3/Calendar';
import { Wellness, WellnessArea } from './src/v3/Wellness';
import { You, YouScreen } from './src/v3/You';
import { Doctor } from './src/v3/Doctor';
import { Body, LessonScreen } from './src/v3/Body';
import { CycleInsight, HormoneDetail, PhaseDetail } from './src/v3/CycleInsight';
import { HormoneId } from './src/v3/tokens';
import { Setup, Welcome } from './src/v3/Onboarding';
import { InstallGuide } from './src/v2/InstallGuide';
import { shouldOfferInstall, skipInstall } from './src/util/pwa';
import { todayISO } from './src/engine/dates';
import { syncNotifications } from './src/util/notify';
import { PhaseId } from './src/engine/cycle';
import { History } from './src/v3/History';

const TABS = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'calendar', label: 'Calendar', Icon: IconCalendar },
  { id: 'log', label: 'Log', Icon: IconPlus },
  { id: 'insights', label: 'Insights', Icon: IconInsights },
  { id: 'you', label: 'You', Icon: IconYou },
] as const;
const MAIN = ['home', 'calendar', 'insights', 'you'];
const TITLES: Record<string, string> = {}; // older screens carry their own titles

function Shell() {
  const { data, ready, decoy } = useStore();
  const [tab, setTab] = useState('home'); // a main tab, or a screen opened from one (e.g. phase:luteal)
  const [hist, setHist] = useState<string[]>([]);
  const [logDate, setLogDate] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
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

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);

  const go = (t: string) => {
    if (t === 'log' || t.startsWith('log:')) { setLogDate(t.split(':')[1] ?? todayISO()); return; }
    const to = t === 'settings' ? 'you' : t === 'today' ? 'home' : t === 'learn' ? 'cycle' : t.startsWith('learn:') ? 'phase:' + t.slice(6) : t;
    if (MAIN.includes(to)) setHist([]); else setHist((h) => [...h, tab]);
    setTab(to);
    scroller.current?.scrollTo({ y: 0, animated: false });
  };

  const back = () => { setTab(hist[hist.length - 1] ?? 'home'); setHist((h) => h.slice(0, -1)); scroller.current?.scrollTo({ y: 0, animated: false }); };
  const [route, arg] = tab.split(':');

  if (!ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (offerInstall) return <InstallGuide onSkip={() => { skipInstall(); setOfferInstall(false); }} />;
  if (s.lockEnabled && locked && !decoy) return <Lock onUnlock={() => setLocked(false)} />;
  if (!data.onboarded) return welcomed ? <Setup /> : <Welcome onNext={() => setWelcomed(true)} />;

  // Screens not redesigned yet keep their content, inside the new frame.
  const old = (node: React.ReactNode, withBack?: boolean) => (
    <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {TITLES[tab] || withBack ? <Header title={TITLES[tab] ?? ''} onBack={withBack ? back : undefined} /> : <View style={{ height: 12 }} />}
      {node}
    </ScrollView>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Background />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ height: Platform.OS === 'android' ? 30 : 6 }} />
        {logDate ? (
          <LogToday key={logDate} initialDate={logDate} onClose={(saved) => { setLogDate(null); if (saved) setToast('Log saved'); }} />
        ) : (
          <>
            <View style={{ flex: 1 }}>
              {tab === 'home' && <Home go={go} />}
              {tab === 'calendar' && <CalendarV3 onLog={(d) => go('log:' + d)} onHistory={() => go('history')} />}
              {tab === 'insights' && <InsightsV3 go={go} />}
              {tab === 'you' && <You go={go} />}
              {route === 'you' && arg && <YouScreen key={tab} id={arg as any} go={go} onBack={back} />}
              {tab === 'doctor' && <Doctor onBack={back} />}
              {route === 'cycle' && <CycleInsight initial={(arg as any) || 'cycle'} go={go} onBack={back} onTab={(t) => setTab('cycle:' + t)} />}
              {route === 'body' && <Body initial={(arg as any) || 'explore'} go={go} onBack={back} onTab={(t) => setTab('body:' + t)} />}
              {route === 'lesson' && <LessonScreen key={tab} id={arg} go={go} onBack={back} />}
              {route === 'phase' && <PhaseDetail key={tab} ph={arg as PhaseId} go={go} onBack={back} />}
              {route === 'hormone' && <HormoneDetail key={tab} id={arg as HormoneId} onBack={back} />}
              {tab === 'delay' && old(<Delay go={go} />, true)}
              {tab === 'history' && <History go={go} onBack={back} />}
              {tab === 'wellness' && <Wellness go={go} onBack={back} />}
              {route === 'wellness' && arg && <WellnessArea key={tab} id={arg as any} go={go} onBack={back} />}
            </View>
            <Glass strong style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginBottom: 6, paddingHorizontal: 6, paddingVertical: 6, borderRadius: 28 }}>
              {TABS.map(({ id, label, Icon }) => {
                if (id === 'log') {
                  return (
                    <Pressable key={id} accessibilityRole="button" accessibilityLabel="Log today" onPress={() => go('log')} style={{ flex: 1, alignItems: 'center' }}>
                      <View style={{ width: 58, height: 58, borderRadius: 29, marginTop: -26, backgroundColor: c.berry, borderWidth: 3, borderColor: c.matcha, alignItems: 'center', justifyContent: 'center',
                        shadowColor: c.berry, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 }}>
                        <Icon size={28} color="#fff" />
                      </View>
                    </Pressable>
                  );
                }
                const on = tab === id || (id === 'home' && !MAIN.includes(tab) && (hist[0] ?? 'home') === 'home') || (id !== 'home' && !MAIN.includes(tab) && hist[0] === id);
                return (
                  <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={() => go(id)}
                    style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 52, borderRadius: 20, backgroundColor: on ? 'rgba(243,201,211,0.75)' : 'transparent' }}>
                    <Icon size={23} color={on ? c.berry : c.ink} />
                    <Ui size={11} color={on ? c.berry : c.ink} weight={on ? '700' : '500'}>{label}</Ui>
                  </Pressable>
                );
              })}
            </Glass>
          </>
        )}
        {toast ? (
          <View pointerEvents="none" style={{ position: 'absolute', bottom: 96, left: 0, right: 0, alignItems: 'center' }} accessibilityLiveRegion="polite">
            <Glass strong style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999 }}><Ui size={15} weight="600" color={c.matchaDeep}>✓ {toast}</Ui></Glass>
          </View>
        ) : null}
      </SafeAreaView>
    </View>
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
