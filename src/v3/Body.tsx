import React, { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { c, hormone as hormoneTone, phase as phaseTone, r, sans } from './tokens';
import { Say, Title, Ui } from './type';
import { Chip, Glass, Header, Primary, Secondary, Segmented, SectionTitle } from './ui';
import { IconCheck, IconChevron, IconDown, IconZoomIn, IconZoomOut } from './icons';
import { PhaseIcon } from './CycleInsight';
import { useCycle } from './useCycle';
import { useStore } from '../state/store';
import { Art } from '../art/Art';
import { ART } from '../art/registry';
import { phaseOf, PhaseId } from '../engine/cycle';
import { PHASE_COPY } from '../content/library';
import { PHASE_ORDER } from '../content/phases';
import { ALL_LESSONS, FAQS, PARTS, RELATED, TRACKS } from '../content/body';
import { SOURCES } from '../content/insight';

type Go = (route: string) => void;
type Tab = 'explore' | 'learn' | 'faqs';

export function Body({ initial = 'explore', go, onBack, onTab }: { initial?: Tab; go: Go; onBack: () => void; onTab: (t: Tab) => void }) {
  const [tab, setTabState] = useState<Tab>(initial);
  const setTab = (t: Tab) => { setTabState(t); onTab(t); };
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Header title="Your Body" onBack={onBack} />
      <Segmented<Tab> value={tab} onChange={setTab} tone={c.matchaDeep} items={[{ id: 'explore', label: 'Explore' }, { id: 'learn', label: 'Learn' }, { id: 'faqs', label: 'FAQs' }]} />
      {tab === 'explore' ? <Explore go={go} /> : tab === 'learn' ? <Learn go={go} /> : <Faqs />}
    </ScrollView>
  );
}

/** Anatomy with numbered parts; pick a phase to see how each part changes. */
export function Explore({ go }: { go: Go }) {
  const { params, day } = useCycle();
  const today: PhaseId | null = day != null ? phaseOf(day, params) : null;
  const [ph, setPh] = useState<PhaseId>(today ?? 'follicular');
  const [partId, setPartIdState] = useState('ovary');
  const [spot, setSpot] = useState<string | undefined>('ovary');
  const [zoom, setZoom] = useState(false);
  const [faq, setFaq] = useState<string | null>(null);
  const setPartId = (id: string) => { setPartIdState(id); setSpot(PARTS.find((p) => p.id === id)?.spot); setFaq(null); };
  const part = PARTS.find((p) => p.id === partId)!;
  const rel = RELATED[part.id];
  const idx = PARTS.indexOf(part);
  const stages = part.stages?.(params) ?? [];
  return (
    <View style={{ marginTop: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {PHASE_ORDER.map((p) => <Chip key={p} label={`${PHASE_COPY[p].name.replace(' Phase', '')}${p === today ? ' (now)' : ''}`} selected={ph === p} tone={phaseTone[p].deep} icon={<PhaseIcon ph={p} size={16} color={ph === p ? '#fff' : undefined} />} onPress={() => setPh(p)} />)}
      </ScrollView>
      <View style={{ marginTop: 12 }}>
        <Art id="system-front" phase={ph} selected={spot} zoom={zoom && spot ? 2.2 : 1}
          onHotspot={(h) => { if (h.part && h.part !== partId) { setPartIdState(h.part); setFaq(null); } setSpot(h.id); }} />
        <Pressable accessibilityRole="button" accessibilityLabel={zoom ? 'Zoom out' : 'Zoom in on the selected part'} onPress={() => setZoom(!zoom)} hitSlop={8}
          style={{ position: 'absolute', right: 6, top: 6, width: 40, height: 40, borderRadius: 20, backgroundColor: c.glassStrong, borderWidth: 1, borderColor: c.glassEdge, alignItems: 'center', justifyContent: 'center' }}>
          {zoom ? <IconZoomOut size={22} /> : <IconZoomIn size={22} />}
        </Pressable>
      </View>
      <Ui size={12} color={c.inkSoft} center style={{ marginTop: 6 }}>An illustration of typical anatomy, not your body or a scan. Tap a dot to explore.</Ui>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 12 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {PARTS.map((p, i) => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityState={{ selected: p.id === partId }} accessibilityLabel={p.name} onPress={() => setPartId(p.id)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingLeft: 8, paddingRight: 14, borderRadius: r.pill, minHeight: 42, backgroundColor: p.id === partId ? c.matchaSoft : c.glassStrong, borderWidth: 1, borderColor: p.id === partId ? c.matcha : c.glassEdge }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.berry, alignItems: 'center', justifyContent: 'center' }}><Ui size={12} weight="700" color="#fff">{i + 1}</Ui></View>
            <Ui size={14} weight={p.id === partId ? '700' : '500'}>{p.name}</Ui>
          </Pressable>
        ))}
      </ScrollView>

      <Glass style={{ padding: 16, marginTop: 12 }}>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          {ART[part.art].ready ? <View style={{ width: 96 }}><Art id={part.art} width={96} /></View> : null}
          <View style={{ flex: 1 }}>
            <Title size={22}>{idx + 1}. {part.name}</Title>
            <Ui size={14} style={{ marginTop: 4 }}>{part.what}</Ui>
          </View>
        </View>
        <Ui size={15} weight="700" color={c.berry} style={{ marginTop: 12 }}>What it does</Ui>
        <Ui size={14} style={{ marginTop: 2 }}>{part.does}</Ui>
        <View style={{ marginTop: 12, padding: 12, borderRadius: 16, backgroundColor: phaseTone[ph].soft }}>
          <Ui size={14} weight="700" color={phaseTone[ph].deep}>In the {PHASE_COPY[ph].name.toLowerCase()}{ph === today ? ' (now)' : ''}</Ui>
          <Ui size={14} style={{ marginTop: 2 }}>{part.byPhase[ph]}</Ui>
        </View>
        {rel ? (
          <>
            <Ui size={15} weight="700" color={c.berry} style={{ marginTop: 14 }}>Hormones involved</Ui>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {rel.hormones.map((hId) => (
                <Chip key={hId} label={hormoneTone[hId].label} onPress={() => go('hormone:' + hId)} icon={<View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: hormoneTone[hId].main }} />} />
              ))}
            </View>
            <Ui size={15} weight="700" color={c.berry} style={{ marginTop: 14 }}>Learn more</Ui>
            {rel.lessons.map((lId) => {
              const l = ALL_LESSONS.find((x) => x.id === lId);
              return l ? (
                <Pressable key={lId} accessibilityRole="button" accessibilityLabel={l.title} onPress={() => go('lesson:' + lId)} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, borderBottomWidth: 1, borderBottomColor: c.line }}>
                  <Ui size={14} weight="600" style={{ flex: 1 }}>{l.title}</Ui>
                  <Ui size={12} color={c.inkSoft}>{l.minutes} min</Ui>
                  <IconChevron size={18} color={c.inkSoft} />
                </Pressable>
              ) : null;
            })}
            {rel.faqs.map((q) => {
              const f = FAQS.find((x) => x.q === q);
              if (!f) return null;
              const on = faq === q;
              return (
                <Pressable key={q} accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => setFaq(on ? null : q)} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ui size={14} weight="600" style={{ flex: 1 }}>{f.q}</Ui>
                    <IconDown size={18} color={c.inkSoft} />
                  </View>
                  {on ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 6 }}>{f.a}</Ui> : null}
                </Pressable>
              );
            })}
          </>
        ) : null}
      </Glass>

      {stages.length ? (
        <>
          <SectionTitle>See it in your cycle</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            {stages.map((s) => {
              const now = day != null && day >= s.days[0] && day <= s.days[1];
              return (
                <Glass key={s.art + s.label} style={{ width: 128, padding: 10, alignItems: 'center', borderWidth: now ? 2 : 1, borderColor: now ? c.berry : c.glassEdge }}>
                  {ART[s.art].ready ? <Art id={s.art} width={104} /> : null}
                  <Ui size={13} weight="700" center style={{ marginTop: 8 }}>{s.label}</Ui>
                  <Ui size={12} color={now ? c.berry : c.inkSoft} weight={now ? '700' : '400'} center>{s.days[0] === s.days[1] ? `Day ${s.days[0]}` : `Days ${s.days[0]}–${s.days[1]}`}{now ? ' · now' : ''}</Ui>
                </Glass>
              );
            })}
          </ScrollView>
          <Ui size={12} color={c.inkFaint} style={{ marginTop: 8 }}>Days are estimated from your cycle length; your body may differ.</Ui>
        </>
      ) : null}
    </View>
  );
}

function Learn({ go }: { go: Go }) {
  const done = useStore().data.settings.lessonsDone ?? [];
  return (
    <View style={{ marginTop: 16 }}>
      {TRACKS.map((t) => {
        const n = t.lessons.filter((l) => done.includes(l.id)).length;
        return (
          <Glass key={t.id} style={{ padding: 16, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <Title size={20} style={{ flex: 1 }}>{t.title}</Title>
              <Ui size={12} color={n === t.lessons.length ? c.matchaDeep : c.inkSoft} weight="600">{n} of {t.lessons.length}</Ui>
            </View>
            <Ui size={14} color={c.inkSoft}>{t.line}</Ui>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: 'rgba(142,36,69,0.1)', marginTop: 10, overflow: 'hidden' }}><View style={{ width: `${(n / t.lessons.length) * 100}%`, height: 4, backgroundColor: c.matcha }} /></View>
            {t.lessons.map((l) => {
              const ok = done.includes(l.id);
              return (
                <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={`${l.title}, ${l.minutes} minutes${ok ? ', done' : ''}`} onPress={() => go('lesson:' + l.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, minHeight: 44, borderTopWidth: 1, borderTopColor: c.line, marginTop: 6 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: ok ? c.matchaDeep : 'transparent', borderWidth: ok ? 0 : 1.5, borderColor: c.inkFaint, alignItems: 'center', justifyContent: 'center' }}>{ok ? <IconCheck size={14} color="#fff" /> : null}</View>
                  <Ui size={15} weight="500" style={{ flex: 1 }}>{l.title}</Ui>
                  <Ui size={12} color={c.inkSoft}>{l.minutes} min</Ui>
                  <IconChevron size={18} color={c.inkSoft} />
                </Pressable>
              );
            })}
          </Glass>
        );
      })}
      <Ui size={12} color={c.inkFaint}>{SOURCES}</Ui>
    </View>
  );
}

export function LessonScreen({ id, go, onBack }: { id: string; go: Go; onBack: () => void }) {
  const { data, update } = useStore();
  const i = ALL_LESSONS.findIndex((l) => l.id === id);
  const l = ALL_LESSONS[i];
  if (!l) return null;
  const track = TRACKS.find((t) => t.id === l.track)!;
  const next = ALL_LESSONS[i + 1];
  const done = (data.settings.lessonsDone ?? []).includes(id);
  const mark = () => { if (!done) update((d) => ({ ...d, settings: { ...d.settings, lessonsDone: [...(d.settings.lessonsDone ?? []), id] } })); };
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title={track.title} onBack={onBack} />
      <Ui size={13} color={c.inkSoft} center>{l.minutes} minute read</Ui>
      <Title size={28} center style={{ marginTop: 6 }}>{l.title}</Title>
      <Glass style={{ padding: 18, marginTop: 16, gap: 12 }}>
        {l.body.map((p, k) => <Say key={k} size={17} weight="500" style={{ lineHeight: 26 }}>{p}</Say>)}
      </Glass>
      <Glass style={{ flexDirection: 'row', gap: 12, padding: 16, marginTop: 12, backgroundColor: 'rgba(227,235,203,0.75)' }}>
        <IconCheck size={24} color={c.matchaDeep} />
        <View style={{ flex: 1 }}>
          <Ui size={15} weight="700" color={c.matchaDeep}>Key takeaway</Ui>
          <Ui size={15} style={{ marginTop: 2 }}>{l.takeaway}</Ui>
        </View>
      </Glass>
      <View style={{ marginTop: 20, gap: 10 }}>
        {next ? <Primary label={`Next: ${next.title}`} onPress={() => { mark(); go('lesson:' + next.id); }} /> : null}
        <Secondary label={done ? 'Done ✓' : 'Mark as done'} tone={c.matchaDeep} onPress={() => { mark(); onBack(); }} />
      </View>
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 16 }}>{SOURCES}</Ui>
    </ScrollView>
  );
}

function Faqs() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const t = q.trim().toLowerCase();
  const list = FAQS.map((f, i) => ({ ...f, i })).filter((f) => !t || f.q.toLowerCase().includes(t) || f.a.toLowerCase().includes(t));
  return (
    <View style={{ marginTop: 16 }}>
      <Glass style={{ paddingHorizontal: 14, borderRadius: r.pill }}>
        <TextInput accessibilityLabel="Search questions" value={q} onChangeText={setQ} placeholder="Search questions" placeholderTextColor={c.inkFaint} style={{ height: 46, fontSize: 16, color: c.ink, fontFamily: sans }} />
      </Glass>
      <View style={{ marginTop: 12 }}>
        {list.length === 0 ? <Ui size={15} color={c.inkSoft} center style={{ marginTop: 20 }}>No questions match “{q}”. Try another word, or ask your doctor.</Ui> : null}
        {list.map((f) => {
          const on = open === f.i || (!!t && list.length <= 3);
          return (
            <Glass key={f.i} style={{ marginBottom: 10, overflow: 'hidden' }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} accessibilityLabel={f.q} onPress={() => setOpen(open === f.i ? null : f.i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, minHeight: 52 }}>
                <Ui size={15} weight="700" style={{ flex: 1 }}>{f.q}</Ui>
                <View style={{ transform: [{ rotate: on ? '180deg' : '0deg' }] }}><IconDown size={20} color={c.ink} /></View>
              </Pressable>
              {on ? <Ui size={14} style={{ paddingHorizontal: 14, paddingBottom: 14, marginTop: -4 }}>{f.a}</Ui> : null}
            </Glass>
          );
        })}
      </View>
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 6 }}>{SOURCES}</Ui>
    </View>
  );
}
