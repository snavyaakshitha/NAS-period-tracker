import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { c, phase as phaseTone, r } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Primary } from './ui';
import { IconChevron, SymptomIcon } from './icons';
import { useStore } from '../state/store';
import { CareTry } from '../state/types';
import { EVIDENCE, FEELINGS, RED_FLAGS, Tip, careById } from '../content/care';
import { pastNote, pendingCheckIn, rankedTips, tipRecord, topicOrder } from '../engine/care';
import { PhaseId } from '../engine/cycle';
import { formatShort } from '../engine/dates';
import { PHASE_COPY } from '../content/library';

type View_ = { k: 'pick' } | { k: 'tip'; topic: string; i: number } | { k: 'feel'; date: string; index: number } | { k: 'done' } | { k: 'flags' };

/**
 * "How are you feeling?" on Home. Made for bad days: one tap to say how you feel (it's logged for you),
 * one suggestion back, one tap to try it, and one tap later to say whether it helped.
 */
export function CareCard({ today, day, phase }: { today: string; day: number; phase: PhaseId }) {
  const { data, logDay } = useStore();
  const [view, setView] = useState<View_ | null>(null);
  const [more, setMore] = useState(false);
  const [skipped, setSkipped] = useState<string | null>(null);
  const tone = phaseTone[phase];
  const name = data.settings.name?.trim();
  const todayLog = data.logs[today] ?? {};
  const todayTries = todayLog.tries ?? [];
  const pending = pendingCheckIn(data, today);
  const pendingKey = pending ? `${pending.date}:${pending.index}` : null;

  // What to show when nothing has been chosen in this visit.
  const showCheckIn = !!pending && skipped !== pendingKey && view == null;
  const v: View_ = view ?? (todayTries.some((t) => t.result) ? { k: 'done' } : { k: 'pick' });
  const [showSrc, setShowSrc] = useState(false);

  const setTry = (date: string, index: number, patch: Partial<CareTry>) => {
    const list = [...(data.logs[date]?.tries ?? [])];
    list[index] = { ...list[index], ...patch };
    logDay(date, { tries: list });
  };
  const chooseTopic = (id: string) => {
    const t = careById(id)!;
    const symptoms = todayLog.symptoms ?? [];
    if (!symptoms.includes(t.logs)) logDay(today, { symptoms: [...symptoms, t.logs], noSymptoms: false });
    setView({ k: 'tip', topic: id, i: 0 });
  };
  const tryIt = (topic: string, tip: Tip) => {
    logDay(today, { tries: [...todayTries, { topic, tip: tip.id }] });
    setView(null); setSkipped(null);
  };
  const answer = (p: NonNullable<typeof pending>, result: 'better' | 'same' | 'worse') => {
    setTry(p.date, p.index, { result });
    setView(result === 'better' ? { k: 'feel', date: p.date, index: p.index } : { k: 'done' });
  };

  let body: React.ReactNode;
  if (showCheckIn && pending) {
    const topic = careById(pending.topic);
    const tip = topic?.tips.find((t) => t.id === pending.tip);
    const fresh = pending.date === today;
    body = (
      <View>
        <Ui size={12} weight="700" color={tone.deep}>{fresh ? 'TRYING TODAY' : 'FROM YESTERDAY'}</Ui>
        <Title size={21} style={{ marginTop: 4 }}>{tip?.emoji} Did {tip?.short ?? 'it'} help your {topic?.label.toLowerCase()}?</Title>
        {fresh ? <Ui size={13} color={c.inkSoft} style={{ marginTop: 4 }}>Give it a little time. Answer whenever you know.</Ui> : null}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {([['better', '🙂', 'Better'], ['same', '😐', 'Same'], ['worse', '🙁', 'Worse']] as const).map(([k, e, l]) => (
            <Pressable key={k} accessibilityRole="button" accessibilityLabel={`It helped: ${l}`} onPress={() => answer(pending, k)}
              style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: r.lg, backgroundColor: c.glassStrong, borderWidth: 1, borderColor: c.glassEdge, opacity: pressed ? 0.7 : 1 })}>
              <Ui size={26}>{e}</Ui>
              <Ui size={13} weight="600">{l}</Ui>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => { setSkipped(pendingKey); setView({ k: 'pick' }); }} style={{ marginTop: 10, alignSelf: 'flex-start' }}>
          <Ui size={13} color={c.berry} weight="600">{fresh ? 'Feeling something else?' : 'Not now'}</Ui>
        </Pressable>
      </View>
    );
  } else if (v.k === 'feel') {
    body = (
      <View>
        <Title size={21}>So glad it helped 💗</Title>
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>How do you feel? One tap, and I’ll remind you next time.</Ui>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {FEELINGS.map((f) => <Chip key={f} label={f} onPress={() => { setTry(v.date, v.index, { feel: f }); setView({ k: 'done' }); }} />)}
          <Chip label="Skip" onPress={() => setView({ k: 'done' })} />
        </View>
      </View>
    );
  } else if (v.k === 'done') {
    const last = [...todayTries].reverse().find((t) => t.result) ?? null;
    const topic = last ? careById(last.topic) : null;
    const tip = topic?.tips.find((x) => x.id === last?.tip);
    body = (
      <View>
        <Title size={21}>You looked after yourself today ✨</Title>
        {last?.result === 'better' && tip && topic ? (
          <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>Saved to your playbook: {tip.short} helps your {topic.label.toLowerCase()}. Today glows on your ring.</Ui>
        ) : (
          <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>Thanks for telling me. Next time I’ll suggest something else first. Today glows on your ring.</Ui>
        )}
        <Pressable accessibilityRole="button" onPress={() => setView({ k: 'pick' })} style={{ marginTop: 10, alignSelf: 'flex-start' }}>
          <Ui size={13} color={c.berry} weight="600">Feeling something else?</Ui>
        </Pressable>
      </View>
    );
  } else if (v.k === 'flags') {
    body = (
      <View>
        <Title size={21}>Please contact a doctor today</Title>
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>These need a doctor, not tips:</Ui>
        <View style={{ gap: 6, marginTop: 8 }}>{RED_FLAGS.map((f) => <Ui key={f} size={14}>•  {f}</Ui>)}</View>
        <Ui size={14} weight="700" color={c.berry} style={{ marginTop: 10 }}>In an emergency, call 911. For thoughts of self-harm, call or text 988, any time.</Ui>
        <Back onPress={() => setView({ k: 'pick' })} />
      </View>
    );
  } else if (v.k === 'tip') {
    const topic = careById(v.topic)!;
    const tips = rankedTips(data, topic.id);
    const tip = tips[v.i % tips.length];
    const rec = tipRecord(data, topic.id, tip.id);
    const note = pastNote(data, topic.id, today);
    const noteTip = note ? topic.tips.find((t) => t.id === note.tip) : null;
    body = (
      <View>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => { setShowSrc(false); setView({ k: 'pick' }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ transform: [{ rotate: '180deg' }] }}><IconChevron size={16} color={c.inkSoft} /></View>
          <SymptomIcon id={topic.icon} size={20} />
          <Ui size={14} weight="700" color={tone.deep}>{topic.label} · day {day}</Ui>
        </Pressable>
        <Ui size={13} color={c.inkSoft} style={{ marginTop: 6 }}>{topic.common}</Ui>
        {note && noteTip ? (
          <View style={{ backgroundColor: c.pinkSoft, borderRadius: r.md, padding: 10, marginTop: 10 }}>
            <Ui size={13.5}>💌 <Ui size={13.5} weight="700">From you, {formatShort(note.date)}:</Ui> {noteTip.short} helped your {topic.label.toLowerCase()}{note.feel ? ` and you felt ${note.feel.toLowerCase()}` : ''}.</Ui>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 12, alignItems: 'flex-start' }}>
          <Ui size={34}>{tip.emoji}</Ui>
          <View style={{ flex: 1 }}>
            <Ui size={17} weight="700">{tip.title}</Ui>
            <Ui size={14} color={c.inkSoft} style={{ marginTop: 3 }}>{tip.why}</Ui>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              <Pill text={EVIDENCE[tip.evidence].label} />
              {rec.better ? <Pill text={`Helped you ${rec.better} of ${rec.answered}`} strong /> : null}
            </View>
          </View>
        </View>
        <View style={{ marginTop: 14 }}><Primary label="I’ll try it" onPress={() => tryIt(topic.id, tip)} /></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          {tips.length > 1 ? (
            <Pressable accessibilityRole="button" onPress={() => { setShowSrc(false); setView({ k: 'tip', topic: topic.id, i: v.i + 1 }); }}><Ui size={14} color={c.berry} weight="600">Another idea ({(v.i % tips.length) + 1}/{tips.length})</Ui></Pressable>
          ) : <View />}
          <Pressable accessibilityRole="button" onPress={() => setShowSrc(!showSrc)}><Ui size={14} color={c.inkSoft} weight="600">{showSrc ? 'Hide sources' : 'Why & sources'}</Ui></Pressable>
        </View>
        {showSrc ? (
          <View style={{ marginTop: 8, gap: 6 }}>
            <Ui size={12.5} color={c.inkSoft}>{EVIDENCE[tip.evidence].label}: {EVIDENCE[tip.evidence].note}</Ui>
            {tip.sources.map((src) => (
              <Pressable key={src.url} accessibilityRole="link" onPress={() => Linking.openURL(src.url)}>
                <Ui size={12.5} color={c.berry} style={{ textDecorationLine: 'underline' }}>{src.name}</Ui>
              </Pressable>
            ))}
            <Ui size={12.5} color={c.inkSoft}>Might help, not a cure. Everyone is different.</Ui>
          </View>
        ) : null}
        <Ui size={12} color={c.inkSoft} style={{ marginTop: 10 }}>{topic.doctor}</Ui>
      </View>
    );
  } else {
    const order = topicOrder(data, phase, today);
    const shown = more ? order : order.slice(0, 4);
    body = (
      <View>
        <Ui size={12} weight="700" color={tone.deep}>DAY {day} · {PHASE_COPY[phase].name.toUpperCase()}</Ui>
        <Title size={22} style={{ marginTop: 2 }}>How are you feeling{name ? `, ${name}` : ''}?</Title>
        <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>Tap what fits. I’ll log it and suggest one thing to try.</Ui>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {shown.map((id) => {
            const t = careById(id)!;
            return <Chip key={id} label={t.label} icon={<SymptomIcon id={t.icon} size={18} />} onPress={() => chooseTopic(id)} />;
          })}
          {!more ? <Chip label="More…" onPress={() => setMore(true)} /> : null}
        </View>
        <Pressable accessibilityRole="button" onPress={() => setView({ k: 'flags' })} style={{ marginTop: 12, alignSelf: 'flex-start' }}>
          <Ui size={13} color={c.berry} weight="600">Something feels really wrong?</Ui>
        </Pressable>
      </View>
    );
  }

  return <Glass strong style={{ padding: 16, marginTop: 14 }}>{body}</Glass>;
}

function Pill({ text, strong }: { text: string; strong?: boolean }) {
  return (
    <View style={{ backgroundColor: strong ? c.matchaSoft : 'rgba(255,255,255,0.7)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, borderWidth: 1, borderColor: c.line }}>
      <Ui size={11.5} weight="600" color={strong ? c.matchaDeep : c.inkSoft}>{text}</Ui>
    </View>
  );
}

function Back({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={{ marginTop: 12, alignSelf: 'flex-start' }}><Ui size={13} color={c.berry} weight="600">Back</Ui></Pressable>;
}

