import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { c, phase as phaseTone, r } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Primary } from './ui';
import { IconChevron, SymptomIcon } from './icons';
import { useStore } from '../state/store';
import { CareTry } from '../state/types';
import { CareTopic, EVIDENCE, FEELINGS, RED_FLAGS, Tip, careById } from '../content/care';
import { DatedTry, pastNote, pendingCheckIns, rankedTips, tipRecord, topicForSymptom, topicOrder } from '../engine/care';
import { PhaseId } from '../engine/cycle';
import { formatShort } from '../engine/dates';
import { LIBRARY, PHASE_COPY } from '../content/library';

type Mode = 'pick' | 'help' | 'flags';

/**
 * "How are you feeling?" on Home, made for bad days.
 * Pick everything you feel (each tap is logged), see one idea for each, tick the ones you'll try,
 * and later answer "did it help?" with one tap per idea.
 */
export function CareCard({ today, day, phase }: { today: string; day: number; phase: PhaseId }) {
  const { data, logDay } = useStore();
  const [mode, setMode] = useState<Mode | null>(null);
  const [more, setMore] = useState(false);
  const [hideCheckIn, setHideCheckIn] = useState(false);
  const [feelFor, setFeelFor] = useState<string | null>(null);
  const tone = phaseTone[phase];
  const name = data.settings.name?.trim();
  const todayLog = data.logs[today] ?? {};
  const symptoms = todayLog.symptoms ?? [];
  const pending = pendingCheckIns(data, today);

  const toggle = (id: string) => {
    const next = symptoms.includes(id) ? symptoms.filter((s) => s !== id) : [...symptoms, id];
    logDay(today, { symptoms: next, noSymptoms: next.length ? false : todayLog.noSymptoms });
  };

  // Topics with tips for what's selected today (cramps + back pain are one topic).
  const topics: CareTopic[] = [];
  for (const s of symptoms) { const t = topicForSymptom(s); if (t && !topics.includes(t)) topics.push(t); }
  const noTips = symptoms.filter((s) => !topicForSymptom(s));

  let body: React.ReactNode;
  const m: Mode = mode ?? 'pick';

  const answeredToday = (todayLog.tries ?? []).filter((t) => t.result);
  if (!mode && pending.length && !hideCheckIn) {
    body = (
      <View>
        <CheckIns pending={pending} today={today} tone={tone.deep} onBetter={setFeelFor} onMore={() => { setHideCheckIn(true); setMode('pick'); }} />
        {feelFor ? <FeelPicker title={feelFor} onClose={() => setFeelFor(null)} /> : null}
      </View>
    );
  } else if (!mode && answeredToday.length) {
    const helped = answeredToday.filter((t) => t.result === 'better').map((t) => careById(t.topic)?.tips.find((x) => x.id === t.tip)?.short).filter(Boolean);
    body = (
      <View>
        <Title size={21}>You looked after yourself today ✨</Title>
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>
          {helped.length ? `Saved to your playbook: ${helped.join(', ')} helped. ` : 'Thanks for telling me. Next time I’ll suggest something else first. '}Today glows on your ring.
        </Ui>
        {feelFor ? <FeelPicker title={feelFor} onClose={() => setFeelFor(null)} /> : null}
        <Link label="Feeling something else?" onPress={() => setMode('pick')} />
      </View>
    );
  } else if (m === 'flags') {
    body = (
      <View>
        <Title size={21}>Please contact a doctor today</Title>
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>These need a doctor, not tips:</Ui>
        <View style={{ gap: 6, marginTop: 8 }}>{RED_FLAGS.map((f) => <Ui key={f} size={14}>•  {f}</Ui>)}</View>
        <Ui size={14} weight="700" color={c.berry} style={{ marginTop: 10 }}>In an emergency, call 911. For thoughts of self-harm, call or text 988, any time.</Ui>
        <Link label="Back" onPress={() => setMode('pick')} />
      </View>
    );
  } else if (m === 'help') {
    body = <Ideas topics={topics} noTips={noTips} today={today} day={day} tone={tone.deep}
      onBack={() => setMode('pick')} onDone={() => { setHideCheckIn(false); setMode(null); }} />;
  } else {
    const order = topicOrder(data, phase, today).map((id) => careById(id)!.logs);
    const main = Array.from(new Set([...order.slice(0, 6), ...symptoms]));
    const rest = Array.from(new Set([...order, ...LIBRARY.map((s) => s.id)])).filter((id) => !main.includes(id));
    const label = (id: string) => (topicForSymptom(id)?.logs === id ? topicForSymptom(id)!.label : LIBRARY.find((s) => s.id === id)?.label ?? id);
    const chip = (id: string) => (
      <Chip key={id} label={label(id)} selected={symptoms.includes(id)} tone={c.berry}
        icon={<SymptomIcon id={LIBRARY.find((s) => s.id === id)?.icon ?? topicForSymptom(id)?.icon ?? id} size={18} color={symptoms.includes(id) ? '#fff' : undefined} />}
        onPress={() => toggle(id)} />
    );
    body = (
      <View>
        <Ui size={12} weight="700" color={tone.deep}>DAY {day} · {PHASE_COPY[phase].name.toUpperCase()}</Ui>
        <Title size={22} style={{ marginTop: 2 }}>How are you feeling{name ? `, ${name}` : ''}?</Title>
        <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>Pick everything that fits. Each tap is logged.</Ui>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {main.map(chip)}
          {more ? <>{rest.map(chip)}<Chip label="Show less" onPress={() => setMore(false)} /></> : <Chip label="More…" onPress={() => setMore(true)} />}
        </View>
        {symptoms.length ? (
          <View style={{ marginTop: 14 }}>
            <Primary label={topics.length ? `See what might help (${topics.length})` : 'Done'} onPress={() => (topics.length ? setMode('help') : setMode(null))} />
          </View>
        ) : null}
        <Link label="Something feels really wrong?" onPress={() => setMode('flags')} />
      </View>
    );
  }

  return <Glass strong style={{ padding: 16, marginTop: 14 }}>{body}</Glass>;
}

/** One idea per topic; tick the ones to try, then save them all at once. */
function Ideas({ topics, noTips, today, day, tone, onBack, onDone }: {
  topics: CareTopic[]; noTips: string[]; today: string; day: number; tone: string; onBack: () => void; onDone: () => void;
}) {
  const { data, logDay } = useStore();
  const [idx, setIdx] = useState<Record<string, number>>({});
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const tipFor = (t: CareTopic) => { const list = rankedTips(data, t.id); return { tip: list[(idx[t.id] ?? 0) % list.length], n: list.length }; };
  const picked = topics.filter((t) => chosen[t.id]);
  const save = () => {
    const tries: CareTry[] = picked.map((t) => ({ topic: t.id, tip: tipFor(t).tip.id }));
    logDay(today, { tries: [...(data.logs[today]?.tries ?? []), ...tries] });
    onDone();
  };
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel="Back to how you feel" onPress={onBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ transform: [{ rotate: '180deg' }] }}><IconChevron size={16} color={c.inkSoft} /></View>
        <Ui size={13} weight="700" color={tone}>EDIT HOW YOU FEEL · DAY {day}</Ui>
      </Pressable>
      <Title size={21} style={{ marginTop: 6 }}>Ideas for today</Title>
      <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>Tick what you’ll try. Might help, not a cure.</Ui>
      {topics.map((t) => {
        const { tip, n } = tipFor(t);
        return (
          <IdeaRow key={t.id} topic={t} tip={tip} count={n} today={today} on={!!chosen[t.id]}
            onToggle={() => setChosen({ ...chosen, [t.id]: !chosen[t.id] })}
            onAnother={() => setIdx({ ...idx, [t.id]: (idx[t.id] ?? 0) + 1 })} />
        );
      })}
      {noTips.length ? (
        <Ui size={12.5} color={c.inkSoft} style={{ marginTop: 10 }}>
          Logged: {noTips.map((id) => LIBRARY.find((s) => s.id === id)?.label ?? id).join(', ')}. No ideas for {noTips.length === 1 ? 'this' : 'these'} yet.
        </Ui>
      ) : null}
      <View style={{ marginTop: 14 }}>
        <Primary label={picked.length ? `I’ll try ${picked.length === 1 ? 'this' : `these ${picked.length}`}` : 'Tick at least one idea'} onPress={save} disabled={!picked.length} />
      </View>
    </View>
  );
}

function IdeaRow({ topic, tip, count, today, on, onToggle, onAnother }: {
  topic: CareTopic; tip: Tip; count: number; today: string; on: boolean; onToggle: () => void; onAnother: () => void;
}) {
  const { data } = useStore();
  const [src, setSrc] = useState(false);
  const rec = tipRecord(data, topic.id, tip.id);
  const note = pastNote(data, topic.id, today);
  const noteTip = note ? topic.tips.find((x) => x.id === note.tip) : null;
  return (
    <View style={{ marginTop: 12, padding: 12, borderRadius: r.lg, backgroundColor: on ? 'rgba(249,214,223,0.55)' : 'rgba(255,255,255,0.6)', borderWidth: on ? 2 : 1, borderColor: on ? c.berry : c.glassEdge }}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`Try for ${topic.label}: ${tip.title}`} onPress={onToggle}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <SymptomIcon id={topic.icon} size={18} />
          <Ui size={12.5} weight="700" color={c.inkSoft} style={{ flex: 1 }}>{topic.label.toUpperCase()}</Ui>
          <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: c.berry, backgroundColor: on ? c.berry : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            {on ? <Ui size={13} weight="700" color="#fff">✓</Ui> : null}
          </View>
        </View>
        {note && noteTip ? (
          <Ui size={12.5} style={{ marginTop: 6 }}>💌 <Ui size={12.5} weight="700">From you, {formatShort(note.date)}:</Ui> {noteTip.short} helped{note.feel ? `, you felt ${note.feel.toLowerCase()}` : ''}.</Ui>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Ui size={26}>{tip.emoji}</Ui>
          <View style={{ flex: 1 }}>
            <Ui size={15} weight="700">{tip.title}</Ui>
            <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>{tip.why}</Ui>
          </View>
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 8 }}>
        <Pill text={EVIDENCE[tip.evidence].label} />
        {rec.better ? <Pill text={`Helped you ${rec.better} of ${rec.answered}`} strong /> : null}
        <View style={{ flex: 1 }} />
        {count > 1 ? <Pressable accessibilityRole="button" accessibilityLabel={`Another idea for ${topic.label}`} onPress={() => { setSrc(false); onAnother(); }}><Ui size={13} color={c.berry} weight="600">Another idea</Ui></Pressable> : null}
        <Pressable accessibilityRole="button" onPress={() => setSrc(!src)}><Ui size={13} color={c.inkSoft} weight="600">{src ? 'Hide' : 'Sources'}</Ui></Pressable>
      </View>
      {src ? (
        <View style={{ marginTop: 8, gap: 5 }}>
          <Ui size={12} color={c.inkSoft}>{EVIDENCE[tip.evidence].label}: {EVIDENCE[tip.evidence].note}</Ui>
          {tip.sources.map((s) => (
            <Pressable key={s.url} accessibilityRole="link" onPress={() => Linking.openURL(s.url)}>
              <Ui size={12} color={c.berry} style={{ textDecorationLine: 'underline' }}>{s.name}</Ui>
            </Pressable>
          ))}
          <Ui size={12} color={c.inkSoft}>{topic.common}</Ui>
          <Ui size={12} color={c.inkSoft}>{topic.doctor}</Ui>
        </View>
      ) : null}
    </View>
  );
}

/** "Did it help?" for every idea tried today or yesterday, one tap each. */
function CheckIns({ pending, today, tone, onMore, onBetter }: { pending: DatedTry[]; today: string; tone: string; onMore: () => void; onBetter: (key: string) => void }) {
  const { data, logDay } = useStore();
  const setTry = (t: DatedTry, patch: Partial<CareTry>) => {
    const list = [...(data.logs[t.date]?.tries ?? [])];
    list[t.index] = { ...list[t.index], ...patch };
    logDay(t.date, { tries: list });
  };
  const fresh = pending.every((t) => t.date === today);
  return (
    <View>
      <Ui size={12} weight="700" color={tone}>{fresh ? 'TRYING TODAY' : 'FROM YESTERDAY'}</Ui>
      <Title size={21} style={{ marginTop: 2 }}>Did {pending.length > 1 ? 'they' : 'it'} help?</Title>
      {fresh ? <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>Answer whenever you know. One tap each.</Ui> : null}
      {pending.map((t) => {
        const topic = careById(t.topic); const tip = topic?.tips.find((x) => x.id === t.tip);
        if (!topic || !tip) return null;
        return (
          <View key={`${t.date}:${t.index}`} style={{ marginTop: 12 }}>
            <Ui size={14} weight="600">{tip.emoji} {tip.short[0].toUpperCase() + tip.short.slice(1)} <Ui size={13} color={c.inkSoft}>for {topic.label.toLowerCase()}</Ui></Ui>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
              {([['better', '🙂', 'Better'], ['same', '😐', 'Same'], ['worse', '🙁', 'Worse']] as const).map(([k, e, l]) => (
                <Pressable key={k} accessibilityRole="button" accessibilityLabel={`${tip.short}: ${l}`}
                  onPress={() => { setTry(t, { result: k }); if (k === 'better') onBetter(`${topic.label}|${tip.short}`); }}
                  style={({ pressed }) => ({ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingVertical: 8, borderRadius: r.lg, backgroundColor: c.glassStrong, borderWidth: 1, borderColor: c.glassEdge, opacity: pressed ? 0.7 : 1 })}>
                  <Ui size={20}>{e}</Ui><Ui size={13} weight="600">{l}</Ui>
                </Pressable>
              ))}
            </View>
          </View>
        );
      })}
      <Link label="Feeling something else?" onPress={onMore} />
    </View>
  );
}

/** After a "Better": one optional tap for how it felt, saved on the latest "better" answer for that tip. */
function FeelPicker({ title, onClose }: { title: string; onClose: () => void }) {
  const { data, logDay } = useStore();
  const [label, short] = title.split('|');
  const save = (f: string) => {
    const dates = Object.keys(data.logs).sort().reverse();
    for (const d of dates) {
      const list = data.logs[d].tries ?? [];
      const i = list.findIndex((t) => t.result === 'better' && !t.feel && careById(t.topic)?.label === label && careById(t.topic)?.tips.find((x) => x.id === t.tip)?.short === short);
      if (i >= 0) { const next = [...list]; next[i] = { ...next[i], feel: f }; logDay(d, { tries: next }); break; }
    }
    onClose();
  };
  return (
    <View style={{ marginTop: 12, padding: 12, borderRadius: r.lg, backgroundColor: 'rgba(227,235,203,0.6)' }}>
      <Ui size={14} weight="700">So glad {short} helped 💗 How do you feel?</Ui>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {FEELINGS.map((f) => <Chip key={f} label={f} onPress={() => save(f)} />)}
        <Chip label="Skip" onPress={onClose} />
      </View>
    </View>
  );
}

function Pill({ text, strong }: { text: string; strong?: boolean }) {
  return (
    <View style={{ backgroundColor: strong ? c.matchaSoft : 'rgba(255,255,255,0.7)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, borderWidth: 1, borderColor: c.line }}>
      <Ui size={11.5} weight="600" color={strong ? c.matchaDeep : c.inkSoft}>{text}</Ui>
    </View>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={{ marginTop: 12, alignSelf: 'flex-start' }}><Ui size={13} color={c.berry} weight="600">{label}</Ui></Pressable>;
}
