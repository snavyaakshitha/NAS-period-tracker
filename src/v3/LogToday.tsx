import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { c, phase as phaseTone, r, sans } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Header, Note, Primary, Segmented, Sheet } from './ui';
import { IconBack, IconBolt, IconCalendar, IconCheck, IconChevron, IconDown, IconDrop, IconGrid, IconInfo, IconMoon, IconNote, IconSmile, IconStar, IconStarFill, IconSymptoms, SymptomIcon } from './icons';
import { DayLog, useStore } from '../state/store';
import { moodsOf } from '../state/types';
import { cycleDayFor, effectiveParams } from '../engine/predict';
import { phaseOf } from '../engine/cycle';
import { addDays, fromISO, todayISO } from '../engine/dates';
import { DEFAULT_FAVOURITES, ENERGY_LEVELS, FLOW_LEVELS, GROUPS, LIBRARY, MOOD_LIST, PHASE_COPY, SEVERITY, SLEEP_LEVELS, SymptomDef, SymptomGroup } from '../content/library';
import { CRAVINGS, DISCHARGE, MEDS } from '../content/symptoms';
import { PHASES } from '../content/phases';

type Tab = 'symptoms' | 'flow' | 'mood' | 'sleep' | 'notes';
const toggle = (a: string[] | undefined, id: string) => { const x = a ?? []; return x.includes(id) ? x.filter((y) => y !== id) : [...x, id]; };

export function LogToday({ initialDate, onClose }: { initialDate?: string; onClose: (saved: boolean) => void }) {
  const { data, logDay, update, markPeriodStart, removePeriodStart } = useStore();
  const today = todayISO();
  const [date, setDate] = useState(initialDate && initialDate <= today ? initialDate : today);
  const [tab, setTab] = useState<Tab>('symptoms');
  const [more, setMore] = useState(false);
  const [info, setInfo] = useState(false);
  const log: DayLog = data.logs[date] ?? {};
  const params = effectiveParams(data.profile);
  const cd = cycleDayFor(date, data.profile);
  const ph = cd != null ? phaseOf(Math.min(cd, params.cycleLength), params) : null;
  const tone = ph ? phaseTone[ph] : phaseTone.follicular;

  const all: SymptomDef[] = useMemo(() => [...LIBRARY, ...data.settings.customSymptoms.map((s) => ({ ...s, group: 'other' as const, icon: 'custom' }))], [data.settings.customSymptoms]);
  const byId = (id: string) => all.find((s) => s.id === id);
  const favs = (data.settings.favSymptoms ?? DEFAULT_FAVOURITES).filter((id) => byId(id));
  const picked = log.symptoms ?? [];

  const set = (patch: DayLog) => logDay(date, patch);
  const toggleSym = (id: string) => {
    const next = toggle(picked, id);
    const sev = { ...(log.severity ?? {}) }; if (!next.includes(id)) delete sev[id];
    set({ symptoms: next, severity: sev, noSymptoms: false });
  };
  const toggleFav = (id: string) => update((d) => ({ ...d, settings: { ...d.settings, favSymptoms: toggle(d.settings.favSymptoms ?? DEFAULT_FAVOURITES, id) } }));
  const d = fromISO(date);
  const dateLabel = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + (cd != null ? ` (Day ${cd})` : '');
  const isStart = data.profile.periodStarts.includes(date);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Header title="Log Today" onBack={() => onClose(false)} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous day" onPress={() => setDate(addDays(date, -1))} hitSlop={8} style={{ padding: 8 }}><IconBack size={20} color={c.ink} /></Pressable>
          <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 10, borderRadius: r.pill }}>
            <IconCalendar size={22} />
            <Ui size={16} weight="500">{date === today ? '' : ''}{dateLabel}</Ui>
          </Glass>
          <Pressable accessibilityRole="button" accessibilityLabel="Next day" accessibilityState={{ disabled: date >= today }} onPress={() => date < today && setDate(addDays(date, 1))} hitSlop={8} style={{ padding: 8, opacity: date >= today ? 0.25 : 1 }}><IconChevron size={20} color={c.ink} /></Pressable>
        </View>

        {ph ? (
          <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginTop: 14, borderRadius: r.xl }} onPress={() => setInfo(true)} label={`${PHASE_COPY[ph].name}. More about this phase`}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: tone.main, alignItems: 'center', justifyContent: 'center' }}>
              {ph === 'menstrual' ? <IconDrop size={28} color="#fff" /> : ph === 'luteal' ? <IconMoon size={28} color="#fff" /> : <IconBolt size={28} color="#fff" />}
            </View>
            <View style={{ flex: 1 }}>
              <Title size={22}>{PHASE_COPY[ph].name}</Title>
              <Ui size={13} color={c.inkSoft}>{PHASE_COPY[ph].hormones}</Ui>
            </View>
            <IconInfo size={22} color={c.berry} />
          </Glass>
        ) : null}

        <View style={{ marginTop: 14 }}>
          <Segmented<Tab> tall value={tab} onChange={setTab} items={[
            { id: 'symptoms', label: 'Symptoms', icon: (k) => <IconSymptoms size={22} color={k} /> },
            { id: 'flow', label: 'Flow', icon: (k) => <IconDrop size={22} color={k} /> },
            { id: 'mood', label: 'Mood', icon: (k) => <IconSmile size={22} color={k} /> },
            { id: 'sleep', label: 'Sleep', icon: (k) => <IconMoon size={22} color={k} /> },
            { id: 'notes', label: 'Notes', icon: (k) => <IconNote size={22} color={k} /> },
          ]} />
        </View>

        {tab === 'symptoms' ? (
          <View>
            <Title size={23} style={{ marginTop: 20 }}>How are you feeling today?</Title>
            <Ui size={15} color={c.inkSoft} style={{ marginTop: 2 }}>Select any symptoms you’re experiencing.</Ui>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              {favs.map((id) => { const s = byId(id)!; return <SymptomTile key={id} def={s} on={picked.includes(id)} onPress={() => toggleSym(id)} />; })}
            </View>
            <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, marginTop: 12, borderRadius: r.xl }} onPress={() => setMore(true)} label="More symptoms">
              <IconGrid size={24} />
              <Ui size={17} weight="600" style={{ flex: 1 }}>More Symptoms</Ui>
              {picked.filter((id) => !favs.includes(id)).length ? <Ui size={14} color={c.berry} weight="600">+{picked.filter((id) => !favs.includes(id)).length}</Ui> : null}
              <IconChevron size={20} color={c.ink} />
            </Glass>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Chip label="No symptoms today" selected={!!log.noSymptoms} tone={c.matchaDeep} icon={log.noSymptoms ? <IconCheck size={16} color="#fff" /> : undefined}
                onPress={() => set(log.noSymptoms ? { noSymptoms: false } : { noSymptoms: true, symptoms: [], severity: {} })} />
            </View>
            {picked.length ? (
              <View style={{ marginTop: 18 }}>
                <Ui size={15} weight="700" color={c.berry}>How strong?</Ui>
                {picked.map((id) => (
                  <Glass key={id} style={{ padding: 10, paddingLeft: 14, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <SymptomIcon id={byId(id)?.icon ?? id} size={22} />
                    <Ui size={14} weight="600" style={{ flex: 1 }} numberOfLines={1}>{byId(id)?.label ?? id}</Ui>
                    {SEVERITY.map((lab, i) => {
                      const on = log.severity?.[id] === i + 1;
                      return (
                        <Pressable key={lab} accessibilityRole="button" accessibilityLabel={`${byId(id)?.label ?? id}: ${lab}`} accessibilityState={{ selected: on }}
                          onPress={() => set({ severity: { ...(log.severity ?? {}), [id]: on ? 0 : i + 1 } })}
                          style={{ paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, backgroundColor: on ? c.berry : 'rgba(255,255,255,0.7)', minHeight: 34, justifyContent: 'center' }}>
                          <Ui size={12} weight="600" color={on ? '#fff' : c.inkSoft}>{lab}</Ui>
                        </Pressable>
                      );
                    })}
                  </Glass>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {tab === 'flow' ? (
          <View>
            <Title size={23} style={{ marginTop: 20 }}>How heavy is your flow?</Title>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              {FLOW_LEVELS.map((f) => {
                const on = (log.flow ?? -1) === f.v;
                return (
                  <Glass key={f.v} style={{ flex: 1, alignItems: 'center', paddingVertical: 14, gap: 6, borderWidth: on ? 2 : 1, borderColor: on ? c.berry : c.glassEdge, backgroundColor: on ? 'rgba(249,214,223,0.9)' : c.glass }}
                    onPress={() => set({ flow: on ? undefined : f.v })} label={`Flow: ${f.label}`}>
                    <View style={{ flexDirection: 'row', height: 24, alignItems: 'center' }}>
                      {f.v === 0 ? <IconDrop size={18} color={c.inkFaint} /> : Array.from({ length: Math.max(1, f.v - 1) }, (_, i) => <IconDrop key={i} size={f.v === 1 ? 14 : 18} color={c.pinkDeep} />)}
                    </View>
                    <Ui size={12} weight="600">{f.label}</Ui>
                  </Glass>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', marginTop: 14 }}>
              <Chip label={isStart ? 'Period started this day ✓' : 'My period started this day'} selected={isStart} tone={c.pinkDeep} onPress={() => (isStart ? removePeriodStart(date) : markPeriodStart(date))} />
            </View>
            <Ui size={13} color={c.inkSoft} style={{ marginTop: 8 }}>Logging light, medium or heavy flow after a dry day marks a new period for you.</Ui>
            <Title size={20} style={{ marginTop: 22 }}>Discharge</Title>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {DISCHARGE.map((x) => <Chip key={x.id} label={x.label} selected={log.discharge === x.id} onPress={() => set({ discharge: log.discharge === x.id ? undefined : x.id })} />)}
            </View>
          </View>
        ) : null}

        {tab === 'mood' ? (
          <View>
            <Title size={23} style={{ marginTop: 20 }}>How’s your mood?</Title>
            <Ui size={13} color={c.inkSoft} style={{ marginTop: 4 }}>Pick as many as you feel.</Ui>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              {MOOD_LIST.map((m) => {
                const picked = moodsOf(log);
                const on = picked.includes(m.id);
                return (
                  <Glass key={m.id} style={{ width: '22.6%', alignItems: 'center', paddingVertical: 12, gap: 6, borderWidth: on ? 2 : 1, borderColor: on ? c.berry : c.glassEdge }} onPress={() => { const next = on ? picked.filter((x) => x !== m.id) : [...picked, m.id]; set({ moods: next.length ? next : undefined, mood: undefined }); }} label={`Mood: ${m.label}`} selected={on}>
                    <SymptomIcon id={m.icon} size={28} />
                    <Ui size={12} weight="600">{m.label}</Ui>
                  </Glass>
                );
              })}
            </View>
            <Title size={20} style={{ marginTop: 22 }}>Energy</Title>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
              {ENERGY_LEVELS.map((lab, i) => <Level key={lab} label={lab} on={log.energy === i} onPress={() => set({ energy: log.energy === i ? undefined : i })} />)}
            </View>
          </View>
        ) : null}

        {tab === 'sleep' ? (
          <View>
            <Title size={23} style={{ marginTop: 20 }}>How did you sleep?</Title>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
              {SLEEP_LEVELS.map((lab, i) => <Level key={lab} label={lab} on={log.sleep === i} onPress={() => set({ sleep: log.sleep === i ? undefined : i })} />)}
            </View>
            <Title size={20} style={{ marginTop: 22 }}>Hours of sleep</Title>
            <Glass style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, marginTop: 10 }}>
              <Step label="Less sleep" sign="−" onPress={() => set({ sleepHours: Math.max(0, (log.sleepHours ?? 7.5) - 0.5) })} />
              <Ui size={22} weight="700" accessibilityLiveRegion="polite">{log.sleepHours != null ? `${log.sleepHours} h` : 'Not logged'}</Ui>
              <Step label="More sleep" sign="+" onPress={() => set({ sleepHours: Math.min(16, (log.sleepHours ?? 7) + 0.5) })} />
            </Glass>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Chip label="Woke up in the night" selected={picked.includes('insomnia')} onPress={() => toggleSym('insomnia')} />
            </View>
          </View>
        ) : null}

        {tab === 'notes' ? (
          <View>
            <Title size={23} style={{ marginTop: 20 }}>Anything else?</Title>
            <Glass style={{ padding: 4, marginTop: 12 }}>
              <TextInput accessibilityLabel="Note" value={log.note ?? ''} onChangeText={(note) => set({ note })} multiline placeholder="Only you can see this." placeholderTextColor={c.inkFaint}
                style={{ minHeight: 120, padding: 12, fontSize: 16, color: c.ink, fontFamily: sans, textAlignVertical: 'top' }} />
            </Glass>
            <Title size={20} style={{ marginTop: 22 }}>Cravings</Title>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {CRAVINGS.map((x) => <Chip key={x.id} label={x.label} selected={log.cravings?.includes(x.id)} onPress={() => set({ cravings: toggle(log.cravings, x.id) })} />)}
            </View>
            <Title size={20} style={{ marginTop: 22 }}>What helped</Title>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {MEDS.map((x) => <Chip key={x.id} label={x.label} selected={log.meds?.includes(x.id)} onPress={() => set({ meds: toggle(log.meds, x.id) })} />)}
            </View>
          </View>
        ) : null}

        <View style={{ marginTop: 26 }}><Primary label="Save Log" onPress={() => onClose(true)} /></View>
        <Ui size={12} center color={c.inkFaint} style={{ marginTop: 8 }}>Everything is saved on this device as you tap.</Ui>
      </ScrollView>

      <MoreSymptoms visible={more} onClose={() => setMore(false)} all={all} picked={picked} favs={favs} onToggle={toggleSym} onFav={toggleFav}
        onAdd={(label) => {
          const id = 'c-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
          if (!label.trim() || all.some((s) => s.id === id || s.label.toLowerCase() === label.trim().toLowerCase())) return;
          update((dd) => ({ ...dd, settings: { ...dd.settings, customSymptoms: [...dd.settings.customSymptoms, { id, label: label.trim() }] } }));
          toggleSym(id);
        }} />

      <Sheet visible={info} onClose={() => setInfo(false)} title={ph ? PHASE_COPY[ph].name : ''}>
        {ph ? (
          <View style={{ gap: 10 }}>
            <Glass style={{ padding: 16 }}><Ui size={15}>{PHASES[ph].what}</Ui></Glass>
            <Glass style={{ padding: 16 }}><Ui size={15} weight="700" color={c.berry}>Hormones</Ui><Ui size={15} style={{ marginTop: 4 }}>{PHASES[ph].hormones}</Ui></Glass>
            <Glass style={{ padding: 16 }}><Ui size={15} weight="700" color={c.berry}>Common in this phase</Ui><Ui size={15} style={{ marginTop: 4 }}>{PHASES[ph].common.join(' · ')}</Ui></Glass>
            <Ui size={12} color={c.inkFaint}>Day {cd} of about {params.cycleLength}. Phases are estimated from your period dates.</Ui>
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

function SymptomTile({ def, on, onPress }: { def: SymptomDef; on: boolean; onPress: () => void }) {
  return (
    <Glass style={{ width: '31.3%', minHeight: 104, alignItems: 'center', justifyContent: 'center', padding: 8, gap: 8, borderWidth: on ? 2 : 1, borderColor: on ? c.berry : c.glassEdge, backgroundColor: on ? 'rgba(249,214,223,0.85)' : c.glass }}
      onPress={onPress} label={`${def.label}${on ? ', selected' : ''}`}>
      {on ? <View style={{ position: 'absolute', top: 7, right: 7, width: 22, height: 22, borderRadius: 11, backgroundColor: c.berry, alignItems: 'center', justifyContent: 'center' }}><IconCheck size={14} color="#fff" /></View> : null}
      <SymptomIcon id={def.icon ?? def.id} size={34} />
      <Ui size={14} weight="600" center numberOfLines={2}>{def.label}</Ui>
    </Glass>
  );
}

function Level({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={onPress}
      style={{ flex: 1, minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, backgroundColor: on ? c.berry : c.glassStrong, borderWidth: 1, borderColor: on ? c.berry : c.glassEdge }}>
      <Ui size={12} weight="600" center color={on ? '#fff' : c.ink}>{label}</Ui>
    </Pressable>
  );
}

function Step({ label, sign, onPress }: { label: string; sign: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.berry, alignItems: 'center', justifyContent: 'center' }}>
      <Ui size={24} weight="600" color="#fff">{sign}</Ui>
    </Pressable>
  );
}

function MoreSymptoms({ visible, onClose, all, picked, favs, onToggle, onFav, onAdd }: {
  visible: boolean; onClose: () => void; all: SymptomDef[]; picked: string[]; favs: string[]; onToggle: (id: string) => void; onFav: (id: string) => void; onAdd: (label: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | SymptomGroup>('all');
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [q, setQ] = useState('');
  const [custom, setCustom] = useState('');
  const groups = GROUPS.filter((g) => filter === 'all' || g.id === filter);
  const match = (s: SymptomDef) => !q.trim() || s.label.toLowerCase().includes(q.trim().toLowerCase());
  return (
    <Sheet visible={visible} onClose={onClose} title="More Symptoms">
      <Note title="Symptoms can be different for everyone." icon={<IconInfo size={26} color={c.berry} />}>
        Your experience may vary in type, intensity and timing. Select what feels relevant for you. Tap the star to keep a symptom on your Log Today screen.
      </Note>
      <Glass style={{ marginTop: 12, paddingHorizontal: 14, borderRadius: r.pill }}>
        <TextInput accessibilityLabel="Search symptoms" value={q} onChangeText={setQ} placeholder="Search symptoms" placeholderTextColor={c.inkFaint} style={{ height: 44, fontSize: 16, color: c.ink, fontFamily: sans }} />
      </Glass>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
        <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
        {GROUPS.map((g) => <Chip key={g.id} label={g.label} selected={filter === g.id} onPress={() => setFilter(g.id)} />)}
      </ScrollView>
      {groups.map((g) => {
        const items = all.filter((s) => s.group === g.id && match(s));
        if (!items.length) return null;
        const open = !closed[g.id] || !!q.trim();
        return (
          <Glass key={g.id} style={{ padding: 12, marginBottom: 12 }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={g.label} onPress={() => setClosed({ ...closed, [g.id]: open })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 }}>
              <SymptomIcon id={g.icon} size={24} />
              <Title size={20} style={{ flex: 1 }}>{g.label}</Title>
              <View style={{ transform: [{ rotate: open ? '0deg' : '-90deg' }] }}><IconDown size={22} color={c.ink} /></View>
            </Pressable>
            {open ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {items.map((s) => {
                  const on = picked.includes(s.id); const fav = favs.includes(s.id);
                  return (
                    <View key={s.id} style={{ width: '48.5%', flexDirection: 'row', alignItems: 'center', backgroundColor: on ? 'rgba(249,214,223,0.9)' : 'rgba(255,255,255,0.75)', borderRadius: 999, borderWidth: 1, borderColor: on ? c.berry : c.glassEdge }}>
                      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={s.label} onPress={() => onToggle(s.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingLeft: 11, minHeight: 46 }}>
                        {on ? <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: c.berry, alignItems: 'center', justifyContent: 'center' }}><IconCheck size={14} color="#fff" /></View> : <SymptomIcon id={s.icon ?? s.id} size={22} />}
                        <Ui size={14} weight={on ? '600' : '500'} style={{ flex: 1 }} numberOfLines={2}>{s.label}</Ui>
                      </Pressable>
                      <Pressable accessibilityRole="button" accessibilityLabel={fav ? `Remove ${s.label} from favourites` : `Add ${s.label} to favourites`} onPress={() => onFav(s.id)} hitSlop={4} style={{ paddingLeft: 4, paddingRight: 10, minHeight: 46, justifyContent: 'center' }}>
                        {fav ? <IconStarFill size={18} color={c.gold} /> : <IconStar size={18} color={c.inkFaint} />}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </Glass>
        );
      })}
      <Glass style={{ padding: 14 }}>
        <Ui size={15} weight="700" color={c.berry}>Add your own</Ui>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center' }}>
          <TextInput accessibilityLabel="New symptom name" value={custom} onChangeText={setCustom} placeholder="e.g. Jaw pain" placeholderTextColor={c.inkFaint} maxLength={40}
            onSubmitEditing={() => { onAdd(custom); setCustom(''); }}
            style={{ flex: 1, height: 44, paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.85)', fontSize: 16, color: c.ink, fontFamily: sans }} />
          <Chip label="Add" selected onPress={() => { onAdd(custom); setCustom(''); }} />
        </View>
      </Glass>
      <View style={{ marginTop: 18 }}><Primary label="Done" onPress={onClose} /></View>
    </Sheet>
  );
}
