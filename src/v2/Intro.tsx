import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { c, r } from './tokens';
import { Say, Ui } from './type';
import { Chip, Primary } from './ui';
import { useStore } from '../state/store';
import { addDays, diffDays, formatLong, todayISO } from '../engine/dates';
import { HealthImport, ImportOutcome, cycleRange } from './HealthImport';
import { canPickFiles } from '../util/pickFile';

type Msg = { from: 'app' | 'me'; text: string };
type Step = 'last' | 'pick' | 'length' | 'conditions' | 'nudges' | 'done';

const ASK: Record<Exclude<Step, 'pick'>, string> = {
  last: 'When did your last period start?',
  length: 'And how long is your cycle, usually? From the first day of one period to the first day of the next.',
  conditions: 'Anything that affects your cycle? It helps me be more careful with predictions.',
  nudges: 'Want a gentle note on key days, like when your period might start? It will just say “Daily check-in”, nothing private.',
  done: 'All set. Let me show you what’s happening in your body today.',
};

/** Setup as a short conversation: one question at a time, tap to answer. */
export function Intro() {
  const { update } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'app', text: 'Hi, I’m Monthlies. A few quick questions and you’re in.' }, { from: 'app', text: ASK.last }]);
  const [step, setStep] = useState<Step>('last');
  const [ago, setAgo] = useState<number | null>(null);
  const [pickAgo, setPickAgo] = useState(10);
  const [len, setLen] = useState<number | null>(null);
  const [conds, setConds] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);
  const [knowsCycle, setKnowsCycle] = useState(false); // true once imported history shows the usual cycle
  const [imported, setImported] = useState(false);
  const scroller = useRef<any>(null);
  useEffect(() => { setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60); }, [msgs.length, step]);

  const say = (me: string, next: Step) => {
    const add: Msg[] = [{ from: 'me', text: me }];
    if (next !== 'pick') add.push({ from: 'app', text: ASK[next] });
    setMsgs((m) => [...m, ...add]); setStep(next);
  };
  const answerLast = (n: number | null, label: string) => { setAgo(n); say(label, knowsCycle ? 'conditions' : 'length'); };
  const answerLen = (n: number | null, label: string) => { setLen(n); say(label, 'conditions'); };
  const answerConds = (list: string[], label: string) => {
    setConds(list);
    if (Platform.OS === 'web') { say(label, 'done'); save(list, false); } else say(label, 'nudges');
  };
  // After an Apple Health import: say what was learned, then ask only what the history can't tell.
  const afterImport = (o: ImportOutcome) => {
    const l = o.learned;
    const lines: Msg[] = [{ from: 'me', text: 'Imported from Apple Health' }];
    const when = l.from && l.to && l.from !== l.to ? `, from ${monthYear(l.from)} to ${monthYear(l.to)}` : '';
    lines.push({ from: 'app', text: `Got it. I found ${l.periods === 1 ? '1 period' : `${l.periods} periods`}${when}.` });
    if (l.cycle) lines.push({ from: 'app', text: `Your cycle usually runs ${cycleRange(l.cycle)}, about ${l.cycle.mean} on average${l.periodDays ? `, and your period lasts about ${l.periodDays} days` : ''}.` });
    if (l.patterns.length) lines.push({ from: 'app', text: `Something I noticed: ${l.patterns[0].charAt(0).toLowerCase()}${l.patterns[0].slice(1)}.` });
    const recent = !!o.lastStart && diffDays(todayISO(), o.lastStart) <= (l.cycle?.high ?? 35) + 3;
    let next: Step;
    if (recent) next = l.cycle ? 'conditions' : 'length';
    else { lines.push({ from: 'app', text: `Your last period in Health started ${formatLong(o.lastStart!)}. When did your most recent one start?` }); next = 'last'; }
    if (next !== 'last') lines.push({ from: 'app', text: ASK[next] });
    setImported(true); setKnowsCycle(!!l.cycle);
    setMsgs((m) => [...m, ...lines]); setStep(next);
  };
  const finish = (nudges: boolean) => { say(nudges ? 'Yes please' : 'Not now', 'done'); save(conds, nudges); };
  const save = (condList: string[], nudges: boolean) => {
    setTimeout(() => update((d) => ({
      ...d, onboarded: true,
      profile: { ...d.profile, periodStarts: ago != null ? Array.from(new Set([...d.profile.periodStarts, addDays(todayISO(), -ago)])).sort() : d.profile.periodStarts, typicalCycle: len, irregular: condList.includes('pcos') || condList.includes('peri') },
      settings: { ...d.settings, conditions: condList, notifications: nudges, neutralNotifications: true },
    })), 1400);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView ref={scroller} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 72, paddingBottom: 16, gap: 10 }}>
        {msgs.map((m, i) => <Bubble key={i} m={m} />)}
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 12, paddingBottom: 36, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.bg }}>
        {step === 'last' && (
          <Wrap>
            <Chip label="Today" onPress={() => answerLast(0, 'Today')} />
            <Chip label="Yesterday" onPress={() => answerLast(1, 'Yesterday')} />
            <Chip label="About a week ago" onPress={() => answerLast(7, 'About a week ago')} />
            <Chip label="About 2 weeks ago" onPress={() => answerLast(14, 'About 2 weeks ago')} />
            <Chip label="About 3 weeks ago" onPress={() => answerLast(21, 'About 3 weeks ago')} />
            <Chip label="Pick a date" onPress={() => setStep('pick')} />
            <Chip label="I don’t remember" onPress={() => answerLast(null, 'I don’t remember')} />
            {canPickFiles && !imported ? <Chip label="Import from Apple Health" tone={c.rose} selected onPress={() => setImporting(true)} /> : null}
          </Wrap>
        )}
        {step === 'pick' && (
          <View>
            <Ui size={14} color={c.inkSoft} style={{ textAlign: 'center' }}>{formatLong(addDays(todayISO(), -pickAgo))}</Ui>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, marginVertical: 10 }}>
              <Round label="−" a11y="One day later" onPress={() => setPickAgo(Math.max(0, pickAgo - 1))} />
              <Say size={22}>{pickAgo} days ago</Say>
              <Round label="+" a11y="One day earlier" onPress={() => setPickAgo(Math.min(90, pickAgo + 1))} />
            </View>
            <Primary label="That’s it" onPress={() => answerLast(pickAgo, formatLong(addDays(todayISO(), -pickAgo)))} />
          </View>
        )}
        {step === 'length' && (
          <Wrap>
            {[24, 26, 28, 30, 32, 35].map((n) => <Chip key={n} label={`${n} days`} onPress={() => answerLen(n, `About ${n} days`)} />)}
            <Chip label="It varies a lot" onPress={() => { setConds((x) => [...x]); answerLen(null, 'It varies a lot'); }} />
            <Chip label="Not sure" onPress={() => answerLen(null, 'Not sure')} />
          </Wrap>
        )}
        {step === 'conditions' && (
          <Wrap>
            <Chip label="None of these" onPress={() => answerConds([], 'None of these')} />
            <Chip label="PCOS" onPress={() => answerConds(['pcos'], 'PCOS')} />
            <Chip label="Endometriosis" onPress={() => answerConds(['endo'], 'Endometriosis')} />
            <Chip label="Perimenopause" onPress={() => answerConds(['peri'], 'Perimenopause')} />
            <Chip label="Recently pregnant" onPress={() => answerConds(['postpartum'], 'Recently pregnant')} />
          </Wrap>
        )}
        {step === 'nudges' && (
          <Wrap>
            <Chip label="Yes please" onPress={() => finish(true)} />
            <Chip label="Not now" onPress={() => finish(false)} />
          </Wrap>
        )}
        {step === 'done' && <Ui size={14} color={c.inkSoft} style={{ textAlign: 'center' }}>Opening today…</Ui>}
      </View>
      {canPickFiles ? <HealthImport visible={importing} onClose={() => setImporting(false)} onAdded={afterImport} /> : null}
    </View>
  );
}

const monthYear = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

function Bubble({ m }: { m: Msg }) {
  const me = m.from === 'me';
  return (
    <View style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '84%', backgroundColor: me ? c.ink : 'transparent', borderRadius: r.md, paddingVertical: me ? 10 : 2, paddingHorizontal: me ? 14 : 0, marginTop: me ? 4 : 6 }}>
      {me ? <Ui size={16} color="#fff">{m.text}</Ui> : <Say size={21}>{m.text}</Say>}
    </View>
  );
}
const Wrap = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
const Round = ({ label, onPress, a11y }: { label: string; onPress: () => void; a11y: string }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
    <Ui size={22}>{label}</Ui>
  </Pressable>
);
