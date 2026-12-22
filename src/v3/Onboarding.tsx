import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { c, r } from './tokens';
import { Say, Title, Ui } from './type';
import { Background, Chip, Glass, Primary, RoundButton } from './ui';
import { IconCycle, IconLock, IconUterus, MonogramTile } from './icons';
import { EmailForm, fieldStyle } from './EmailForm';
import { CycleRing } from './CycleRing';
import { phase as phaseTone } from './tokens';
import { DEFAULT_PARAMS, phaseOf } from '../engine/cycle';
import { PHASE_COPY } from '../content/library';
import { useCloud } from '../cloud/CloudProvider';
import { useStore } from '../state/store';
import { addDays, diffDays, formatLong, todayISO } from '../engine/dates';
import { HealthImport, ImportOutcome, cycleRange } from '../v2/HealthImport';
import { canPickFiles } from '../util/pickFile';

/**
 * First screen: a typical cycle going round, phase by phase. Then sign-in, so data always comes back.
 */
export function Welcome({ onNext }: { onNext: () => void }) {
  const cloud = useCloud();
  const [step, setStep] = useState<'hello' | 'signin'>('hello');
  const [waiting, setWaiting] = useState(false);

  // After sign-in the backup is restored; if it had finished setup, the app moves on by itself.
  useEffect(() => { if (waiting && (cloud.state === 'synced' || cloud.state === 'error')) { setWaiting(false); onNext(); } }, [waiting, cloud.state, onNext]);
  const apple = async () => { if (!cloud.configured) { onNext(); return; } if (await cloud.signIn()) setWaiting(true); };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Background />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 26, paddingTop: 56, paddingBottom: 34, justifyContent: 'space-between' }} keyboardShouldPersistTaps="handled">
        {step === 'hello' ? (
          <>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MonogramTile size={36} />
                <Title size={30} italic>monthlies</Title>
              </View>
              <WelcomeRing />
              <Title size={34} style={{ marginTop: 22, letterSpacing: -0.4 }}>Understand your body, not just your period.</Title>
              <View style={{ gap: 12, marginTop: 20 }}>
                <Point icon={<IconCycle size={22} />} text="See what’s happening in your cycle each day, and why." />
                <Point icon={<IconUterus size={22} />} text="Learn how your hormones and body change, in plain words." />
                <Point icon={<IconLock size={22} />} text="Private and free. No ads, never sold or shared." />
              </View>
            </View>
            <View style={{ marginTop: 28 }}>
              <Primary label="Get started" onPress={() => setStep('signin')} />
            </View>
          </>
        ) : (
          <>
            <View>
              <RoundButton label="Back" onPress={() => setStep('hello')}><Ui size={22} color={c.berry}>‹</Ui></RoundButton>
              <Title size={30} style={{ marginTop: 22 }}>Keep your data safe</Title>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 8 }}>Sign in once, and your logs come back if you delete the app or change phones. Only you can read them.</Ui>
              <View style={{ marginTop: 22 }}>
                {waiting ? (
                  <View style={{ height: 54, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 }}><ActivityIndicator color={c.berry} /><Ui color={c.inkSoft}>Looking for your data…</Ui></View>
                ) : (
                  <>
                    {Platform.OS !== 'web' ? <View style={{ marginBottom: 14 }}><Primary label="Continue with Apple" onPress={apple} /></View> : null}
                    <EmailForm onSignedIn={() => setWaiting(true)} />
                  </>
                )}
              </View>
            </View>
            <Pressable onPress={onNext} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 20, minHeight: 44, justifyContent: 'center' }}>
              <Ui size={15} color={c.inkSoft} style={{ textDecorationLine: 'underline' }}>Continue without backup</Ui>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const Point = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
    <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.glassStrong, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
    <Ui size={15} style={{ flex: 1 }}>{text}</Ui>
  </View>
);

type Msg = { from: 'app' | 'me'; text: string };
type Step = 'name' | 'last' | 'pick' | 'length' | 'period' | 'conditions' | 'nudges' | 'privacy' | 'done';

const ASK: Record<Exclude<Step, 'pick' | 'name'>, string> = {
  last: 'When did your last period start?',
  length: 'How long is your cycle, usually? That’s from the first day of one period to the first day of the next.',
  period: 'And how many days does your period usually last?',
  conditions: 'Anything that affects your cycle? It helps me be more careful with predictions.',
  nudges: 'Want a gentle note on key days, like when your period might start? It will just say “Daily check-in”, nothing private.',
  privacy: 'One last thing: your logs stay on this phone, and in your private backup if you signed in. No ads, and nothing is sold or shared. I’m here to explain, not to diagnose, and my fertile-window estimate isn’t contraception.',
  done: 'All set. Let me show you what’s happening in your body today.',
};

/** Setup as a short conversation: one question at a time, “I don’t know” always allowed. */
export function Setup() {
  const { update } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'app', text: 'Hi, I’m monthlies. A few quick questions and you’re in.' }, { from: 'app', text: 'First, what should I call you?' }]);
  const [step, setStep] = useState<Step>('name');
  const [name, setName] = useState('');
  const [ago, setAgo] = useState<number | null>(null);
  const [pickAgo, setPickAgo] = useState(10);
  const [len, setLen] = useState<number | null>(null);
  const [plen, setPlen] = useState<number | null>(null);
  const [conds, setConds] = useState<string[]>([]);
  const [nudges, setNudges] = useState(false);
  const [importing, setImporting] = useState(false);
  const [knows, setKnows] = useState({ cycle: false, period: false }); // learned from an Apple Health import
  const [imported, setImported] = useState(false);
  const scroller = useRef<any>(null);
  useEffect(() => { setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60); }, [msgs.length, step]);

  const say = (me: string, next: Step, extra: string[] = []) => {
    const add: Msg[] = [{ from: 'me', text: me }, ...extra.map((text) => ({ from: 'app' as const, text }))];
    if (next !== 'pick') add.push({ from: 'app', text: ASK[next as keyof typeof ASK] });
    setMsgs((m) => [...m, ...add]); setStep(next);
  };
  const afterLast = () => (knows.cycle ? (knows.period ? 'conditions' : 'period') : 'length');
  const answerName = (n: string) => { const v = n.trim().slice(0, 30); setName(v); say(v || 'Skip', 'last', v ? [`Nice to meet you, ${v}.`] : []); };
  const answerLast = (n: number | null, label: string) => { setAgo(n); say(label, afterLast()); };
  const answerLen = (n: number | null, label: string) => { setLen(n); say(label, knows.period ? 'conditions' : 'period'); };
  const answerPeriod = (n: number | null, label: string) => { setPlen(n); say(label, 'conditions'); };
  const answerConds = (list: string[], label: string) => { setConds(list); say(label, Platform.OS === 'web' ? 'privacy' : 'nudges'); };
  const answerNudges = (yes: boolean) => { setNudges(yes); say(yes ? 'Yes please' : 'Not now', 'privacy'); };

  const afterImport = (o: ImportOutcome) => {
    const l = o.learned;
    const lines: Msg[] = [{ from: 'me', text: 'Imported from Apple Health' }];
    const when = l.from && l.to && l.from !== l.to ? `, from ${monthYear(l.from)} to ${monthYear(l.to)}` : '';
    lines.push({ from: 'app', text: `Got it. I found ${l.periods === 1 ? '1 period' : `${l.periods} periods`}${when}.` });
    if (l.cycle) lines.push({ from: 'app', text: `Your cycle usually runs ${cycleRange(l.cycle)}, about ${l.cycle.mean} on average${l.periodDays ? `, and your period lasts about ${l.periodDays} days` : ''}.` });
    if (l.patterns.length) lines.push({ from: 'app', text: `Something I noticed: ${l.patterns[0].charAt(0).toLowerCase()}${l.patterns[0].slice(1)}.` });
    const k = { cycle: !!l.cycle, period: !!l.periodDays };
    if (l.periodDays) setPlen(l.periodDays);
    const recent = !!o.lastStart && diffDays(todayISO(), o.lastStart) <= (l.cycle?.high ?? 35) + 3;
    let next: Step;
    if (recent) next = k.cycle ? (k.period ? 'conditions' : 'period') : 'length';
    else { lines.push({ from: 'app', text: `Your last period in Health started ${formatLong(o.lastStart!)}. When did your most recent one start?` }); next = 'last'; }
    if (next !== 'last') lines.push({ from: 'app', text: ASK[next as keyof typeof ASK] });
    setImported(true); setKnows(k);
    setMsgs((m) => [...m, ...lines]); setStep(next);
  };

  const finish = () => {
    say('Sounds good', 'done');
    setTimeout(() => update((d) => ({
      ...d, onboarded: true,
      profile: {
        ...d.profile,
        periodStarts: ago != null ? Array.from(new Set([...d.profile.periodStarts, addDays(todayISO(), -ago)])).sort() : d.profile.periodStarts,
        typicalCycle: knows.cycle ? d.profile.typicalCycle : len,
        typicalPeriod: plen ?? d.profile.typicalPeriod,
        irregular: conds.includes('pcos') || conds.includes('peri') || d.profile.irregular,
      },
      settings: { ...d.settings, name: name || d.settings.name, conditions: conds, notifications: nudges, neutralNotifications: true },
    })), 1400);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Background />
      <ScrollView ref={scroller} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}><MonogramTile size={28} /><Title size={22} italic>monthlies</Title></View>
        {msgs.map((m, i) => <Bubble key={i} m={m} />)}
      </ScrollView>
      <Glass strong style={{ marginHorizontal: 12, marginBottom: 12, padding: 14, borderRadius: r.xl }}>
        {step === 'name' && <NameInput onDone={answerName} />}
        {step === 'last' && (
          <Wrap>
            <Chip label="Today" onPress={() => answerLast(0, 'Today')} />
            <Chip label="Yesterday" onPress={() => answerLast(1, 'Yesterday')} />
            <Chip label="About a week ago" onPress={() => answerLast(7, 'About a week ago')} />
            <Chip label="About 2 weeks ago" onPress={() => answerLast(14, 'About 2 weeks ago')} />
            <Chip label="About 3 weeks ago" onPress={() => answerLast(21, 'About 3 weeks ago')} />
            <Chip label="Pick a date" onPress={() => setStep('pick')} />
            <Chip label="I don’t know" onPress={() => answerLast(null, 'I don’t know')} />
            {canPickFiles && !imported ? <Chip label="Import from Apple Health" tone={c.matchaDeep} selected onPress={() => setImporting(true)} /> : null}
          </Wrap>
        )}
        {step === 'pick' && (
          <View>
            <Ui size={14} color={c.inkSoft} center>{formatLong(addDays(todayISO(), -pickAgo))}</Ui>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, marginVertical: 10 }}>
              <RoundButton label="One day later" onPress={() => setPickAgo(Math.max(0, pickAgo - 1))}><Ui size={22} color={c.berry}>−</Ui></RoundButton>
              <Say size={22}>{pickAgo} days ago</Say>
              <RoundButton label="One day earlier" onPress={() => setPickAgo(Math.min(90, pickAgo + 1))}><Ui size={22} color={c.berry}>+</Ui></RoundButton>
            </View>
            <Primary label="That’s it" onPress={() => answerLast(pickAgo, formatLong(addDays(todayISO(), -pickAgo)))} />
          </View>
        )}
        {step === 'length' && (
          <Wrap>
            {[24, 26, 28, 30, 32, 35].map((n) => <Chip key={n} label={`${n} days`} onPress={() => answerLen(n, `About ${n} days`)} />)}
            <Chip label="It varies a lot" onPress={() => answerLen(null, 'It varies a lot')} />
            <Chip label="I don’t know" onPress={() => answerLen(null, 'I don’t know')} />
          </Wrap>
        )}
        {step === 'period' && (
          <Wrap>
            {[3, 4, 5, 6, 7].map((n) => <Chip key={n} label={`${n} days`} onPress={() => answerPeriod(n, `About ${n} days`)} />)}
            <Chip label="8 or more" onPress={() => answerPeriod(8, '8 days or more')} />
            <Chip label="I don’t know" onPress={() => answerPeriod(null, 'I don’t know')} />
          </Wrap>
        )}
        {step === 'conditions' && (
          <Wrap>
            <Chip label="None of these" onPress={() => answerConds([], 'None of these')} />
            <Chip label="PCOS" onPress={() => answerConds(['pcos'], 'PCOS')} />
            <Chip label="Endometriosis" onPress={() => answerConds(['endo'], 'Endometriosis')} />
            <Chip label="Perimenopause" onPress={() => answerConds(['peri'], 'Perimenopause')} />
            <Chip label="Recently pregnant" onPress={() => answerConds(['postpartum'], 'Recently pregnant')} />
            <Chip label="I’d rather not say" onPress={() => answerConds([], 'I’d rather not say')} />
          </Wrap>
        )}
        {step === 'nudges' && (
          <Wrap>
            <Chip label="Yes please" onPress={() => answerNudges(true)} />
            <Chip label="Not now" onPress={() => answerNudges(false)} />
          </Wrap>
        )}
        {step === 'privacy' && <Primary label="Sounds good" onPress={finish} />}
        {step === 'done' && <Ui size={14} color={c.inkSoft} center>Opening today…</Ui>}
      </Glass>
      {canPickFiles ? <HealthImport visible={importing} onClose={() => setImporting(false)} onAdded={afterImport} /> : null}
    </View>
  );
}

function NameInput({ onDone }: { onDone: (v: string) => void }) {
  const [v, setV] = useState('');
  return (
    <View style={{ gap: 10 }}>
      <TextInput value={v} onChangeText={setV} placeholder="Your name or a nickname" placeholderTextColor={c.inkFaint} autoCapitalize="words" accessibilityLabel="Your name" onSubmitEditing={() => onDone(v)} returnKeyType="done" style={fieldStyle} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Primary label="Next" disabled={!v.trim()} onPress={() => onDone(v)} /></View>
        <Chip label="Skip" onPress={() => onDone('')} />
      </View>
    </View>
  );
}

const monthYear = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

function Bubble({ m }: { m: Msg }) {
  const me = m.from === 'me';
  if (me) return (
    <View style={{ alignSelf: 'flex-end', maxWidth: '84%', backgroundColor: c.berry, borderRadius: r.md, borderBottomRightRadius: 6, paddingVertical: 10, paddingHorizontal: 14, marginTop: 4 }}>
      <Ui size={16} color="#fff">{m.text}</Ui>
    </View>
  );
  return (
    <Glass style={{ alignSelf: 'flex-start', maxWidth: '88%', paddingVertical: 12, paddingHorizontal: 15, borderRadius: r.md, borderBottomLeftRadius: 6 }}>
      <Say size={17}>{m.text}</Say>
    </Glass>
  );
}
const Wrap = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;

/** A typical 28-day cycle that slowly goes round on the welcome screen. Drag it to look at any day. */
function WelcomeRing() {
  const { data } = useStore();
  const still = data.settings.reduceMotion;
  const [day, setDay] = useState(1);
  const held = useRef(0);
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => { if (Date.now() - held.current > 2500) setDay((d) => (d % DEFAULT_PARAMS.cycleLength) + 1); }, 450);
    return () => clearInterval(t);
  }, [still]);
  const ph = phaseOf(day, DEFAULT_PARAMS);
  return (
    <View style={{ alignSelf: 'center', marginTop: 22 }}>
      <CycleRing size={200} params={DEFAULT_PARAMS} day={day} today={null} onDay={(d) => { held.current = Date.now(); setDay(d); }}>
        <View style={{ alignItems: 'center' }}>
          <Ui size={12} color={c.inkSoft}>Day {day}</Ui>
          <Title size={19} color={phaseTone[ph].deep} style={{ textAlign: 'center', marginTop: 2 }}>{PHASE_COPY[ph].name}</Title>
        </View>
      </CycleRing>
    </View>
  );
}
