import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { colors } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Pill, Row, Stepper, Toggle } from '../components/ui';
import { useStore } from '../state/store';
import { addDays, formatLong, todayISO } from '../engine/dates';

const GENDERS = ['Prefer not to say', 'Woman', 'Non-binary', 'Trans man', 'Trans woman', 'Intersex', 'Another term'];
const GOALS: [string, string][] = [['track', 'Just understand my body'], ['conceive', 'Learn about fertile-window estimates'], ['avoid-info', 'Learn my pattern (not contraception)'], ['perimenopause', 'Understand changing cycles']];
const CONDITIONS: [string, string][] = [['pcos', 'PCOS'], ['endo', 'Endometriosis'], ['peri', 'Perimenopause'], ['postpartum', 'Postpartum']];

export function Onboarding() {
  const { update } = useStore();
  const [offset, setOffset] = useState(0); // days ago
  const [skipDate, setSkipDate] = useState(false);
  const [cycle, setCycle] = useState(28);
  const [unsure, setUnsure] = useState(false);
  const [period, setPeriod] = useState(5);
  const [gender, setGender] = useState('');
  const [goal, setGoal] = useState('track');
  const [conds, setConds] = useState<string[]>([]);
  const [neutral, setNeutral] = useState(true);
  const [discreet, setDiscreet] = useState(false);

  const finish = () => {
    const start = skipDate ? null : addDays(todayISO(), -offset);
    update((d) => ({
      ...d, onboarded: true,
      profile: { ...d.profile, periodStarts: start ? [start] : [], typicalCycle: unsure ? null : cycle, typicalPeriod: period, irregular: conds.includes('pcos') || conds.includes('peri') },
      settings: { ...d.settings, gender, goal: goal as any, conditions: conds, neutralNotifications: neutral, discreetName: discreet },
    }));
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ padding: 20, paddingTop: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
      <T size={44}>🍓🍵</T>
      <H size={34} style={{ marginTop: 6 }}>Hi, welcome to your inner garden</H>
      <T size={17} style={{ marginTop: 8 }}>A free, private cycle companion. It explains what is happening in your body each day, in plain words. No account. Your data stays on this device.</T>

      <Card style={{ marginTop: 20 }}>
        <H size={20}>When did your last period start?</H>
        <T size={15} color={colors.cocoaSoft} style={{ marginTop: 4 }}>{skipDate ? 'No problem. You can add it later.' : formatLong(addDays(todayISO(), -offset))}</T>
        <Row gap={8}>
          {[['Today', 0], ['Yesterday', 1], ['3 days ago', 3], ['A week ago', 7], ['2 weeks ago', 14]].map(([l, n]) => (
            <View key={l as string} style={{ marginTop: 10 }}><Pill label={l as string} selected={!skipDate && offset === n} onPress={() => { setSkipDate(false); setOffset(n as number); }} /></View>
          ))}
        </Row>
        <View style={{ marginTop: 12 }}>
          <T size={14} color={colors.cocoaSoft}>Or pick the exact number of days ago:</T>
          <View style={{ marginTop: 8 }}><Stepper value={offset} onChange={(n) => { setSkipDate(false); setOffset(n); }} min={0} max={90} unit="days ago" /></View>
        </View>
        <View style={{ marginTop: 10 }}><Pill label="I'm not sure / skip" selected={skipDate} onPress={() => setSkipDate(!skipDate)} /></View>
      </Card>

      <Card>
        <H size={20}>How long is your cycle, usually?</H>
        <T size={14} color={colors.cocoaSoft} style={{ marginTop: 4 }}>From the first day of one period to the first day of the next.</T>
        <View style={{ marginTop: 12, opacity: unsure ? 0.4 : 1 }}><Stepper value={cycle} onChange={setCycle} min={21} max={45} unit="days" /></View>
        <View style={{ marginTop: 12 }}><Pill label="Not sure (use 28 and learn from my logs)" selected={unsure} onPress={() => setUnsure(!unsure)} /></View>
        <H size={20} style={{ marginTop: 20 }}>And your period?</H>
        <View style={{ marginTop: 10 }}><Stepper value={period} onChange={setPeriod} min={2} max={10} unit="days" /></View>
      </Card>

      <Card>
        <H size={20}>About you (optional)</H>
        <T size={14} color={colors.cocoaSoft} style={{ marginTop: 4, marginBottom: 8 }}>Pick any words you like, or skip. This only changes wording on your device.</T>
        <Row>{GENDERS.map((g) => <Pill key={g} label={g} selected={gender === g} onPress={() => setGender(gender === g ? '' : g)} />)}</Row>
        <H size={18} style={{ marginTop: 18 }}>What would you like from the app?</H>
        <View style={{ marginTop: 8 }}><Row>{GOALS.map(([id, l]) => <Pill key={id} label={l} selected={goal === id} onPress={() => setGoal(id)} />)}</Row></View>
        <H size={18} style={{ marginTop: 18 }}>Anything that affects your cycle?</H>
        <T size={13} color={colors.cocoaSoft} style={{ marginBottom: 8 }}>Optional. This widens the prediction windows and adds notes.</T>
        <Row>{CONDITIONS.map(([id, l]) => <Pill key={id} label={l} selected={conds.includes(id)} onPress={() => setConds(conds.includes(id) ? conds.filter((c) => c !== id) : [...conds, id])} />)}</Row>
      </Card>

      <Card>
        <H size={20}>Privacy and discretion</H>
        <Toggle label="Neutral notification text" hint="Notifications say 'Daily check-in' and nothing about your cycle." value={neutral} onChange={setNeutral} />
        <Toggle label="Discreet app name inside the app" hint="Shows 'Daily Notes' instead of cycle words in the header." value={discreet} onChange={setDiscreet} />
        <T size={13} color={colors.cocoaSoft} style={{ marginTop: 6 }}>You can set an app lock in Settings later.</T>
      </Card>

      <Btn label="Open my garden 🌱" onPress={finish} />
      <T size={12} color={colors.cocoaSoft} style={{ marginTop: 16 }}>This app is for cycle awareness and education. It does not diagnose, treat or prevent anything, and it is not contraception.</T>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
