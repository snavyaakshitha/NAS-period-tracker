import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { c, phase as phaseTone, sans } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Header, Secondary, Segmented, SectionTitle } from './ui';
import { IconChevron, IconDown, SymptomIcon } from './icons';
import { useStore } from '../state/store';
import { predict } from '../engine/predict';
import { fromISO, todayISO } from '../engine/dates';
import { PhaseId } from '../engine/cycle';
import { cycles, cycleSummary, ENOUGH, symptomStats, trends, PHASES, PhaseTrend } from '../engine/analytics';
import { ENERGY_LEVELS, FLOW_LEVELS, LIBRARY, MOOD_LIST, PHASE_COPY, SEVERITY, SLEEP_LEVELS } from '../content/library';
import { RED_FLAGS } from '../content/phases';
import { playbook } from '../engine/care';

type Tab = 'cycle' | 'symptoms' | 'trends';
const RANGES = [[3, '3 months'], [6, '6 months'], [12, '12 months'], [0, 'All']] as const;
const short = (iso: string) => fromISO(iso).toLocaleDateString(undefined, { month: 'short' });
const phaseName = (p: PhaseId) => PHASE_COPY[p].name.replace(' Phase', '').toLowerCase();

function useWidth() { const [w, setW] = useState(0); return [w, (e: any) => setW(e.nativeEvent.layout.width)] as const; }

export function InsightsV3({ go }: { go: (r: string) => void }) {
  const [tab, setTab] = useState<Tab>('cycle');
  const [months, setMonths] = useState<number>(6);
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title="Insights" />
      <Segmented<Tab> value={tab} onChange={setTab} items={[{ id: 'cycle', label: 'My Cycle' }, { id: 'symptoms', label: 'Symptoms' }, { id: 'trends', label: 'Trends' }]} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 12 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {RANGES.map(([m, l]) => <Chip key={m} label={l} selected={months === m} tone={c.matchaDeep} onPress={() => setMonths(m)} />)}
      </ScrollView>
      {tab === 'cycle' ? <CycleTab months={months} go={go} /> : tab === 'symptoms' ? <SymptomsTab months={months} /> : <TrendsTab months={months} />}
    </ScrollView>
  );
}

function Empty({ title, children }: { title: string; children: string }) {
  return (
    <Glass style={{ padding: 18, marginTop: 12, alignItems: 'center' }}>
      <SymptomIcon id="custom" size={30} color={c.inkFaint} />
      <Ui size={16} weight="700" center style={{ marginTop: 8 }}>{title}</Ui>
      <Ui size={14} color={c.inkSoft} center style={{ marginTop: 4 }}>{children}</Ui>
    </Glass>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Glass style={{ flex: 1, padding: 12, alignItems: 'center' }}>
      <Ui size={12} color={c.inkSoft} center>{label}</Ui>
      <Title size={22} center style={{ marginTop: 2 }}>{value}</Title>
      <Ui size={11} color={c.inkSoft} center>{sub}</Ui>
    </Glass>
  );
}

function CycleTab({ months, go }: { months: number; go: (r: string) => void }) {
  const { data } = useStore();
  const today = todayISO();
  const cs = useMemo(() => cycles(data, today, months), [data, today, months]);
  const s = cycleSummary(cs);
  const pr = predict(data.profile, today);
  const [w, onLayout] = useWidth();
  const [flags, setFlags] = useState(false);
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
  return (
    <View>
      {s.n === 0 ? (
        <Empty title="Not enough data yet">{`Insights need at least one finished cycle in this range: two period starts. ${months ? 'Try a longer range, or ' : ''}log your next period start and patterns will appear.`}</Empty>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Stat label="Average cycle" value={`${Math.round(s.mean)} days`} sub={`from ${plural(s.n, 'cycle')}`} />
            <Stat label="Average period" value={s.periodMean != null ? `${Math.round(s.periodMean)} days` : '—'} sub={s.periodMean != null ? `from ${plural(s.periodN, 'period')}` : 'log flow to see'} />
            <Stat label="Regularity" value={s.regularity ?? '—'} sub={s.regularity ? `±${s.sd.toFixed(1)} days` : 'needs 3+ cycles'} />
          </View>
          <Glass style={{ padding: 16, marginTop: 12 }}>
            <Ui size={16} weight="700" color={c.berry}>Cycle length</Ui>
            <Ui size={13} color={c.inkSoft}>Shortest {s.min}, longest {s.max} days. The green band is 21–35 days, a common range for adults.</Ui>
            <View style={{ marginTop: 12 }} onLayout={onLayout}><LengthChart cs={cs.slice(-12)} mean={s.mean} width={w} /></View>
          </Glass>
          {s.outside ? (
            <Glass style={{ padding: 14, marginTop: 12, backgroundColor: 'rgba(249,214,223,0.7)' }}>
              <Ui size={14}>{plural(s.outside, 'cycle')} in this range {s.outside === 1 ? 'was' : 'were'} outside 21–35 days. An occasional one is common; if it keeps happening, it’s worth mentioning to a doctor.</Ui>
            </Glass>
          ) : null}
          <SectionTitle>Cycle history</SectionTitle>
          <Glass style={{ paddingHorizontal: 14, paddingVertical: 4 }}>
            {[...cs].reverse().map((cy, i) => (
              <View key={cy.start} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <Ui size={15} weight="600" style={{ flex: 1 }}>{fromISO(cy.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</Ui>
                <Ui size={14} color={c.inkSoft} style={{ width: 92 }}>{cy.periodDays != null ? `${cy.periodDays}-day period` : ''}</Ui>
                <Ui size={15} weight="700" style={{ width: 66, textAlign: 'right' }}>{cy.length} days</Ui>
              </View>
            ))}
          </Glass>
        </>
      )}

      <Glass style={{ padding: 16, marginTop: 14 }}>
        <Ui size={16} weight="700" color={c.berry}>Prediction confidence: {pr.confidence}</Ui>
        <Ui size={14} style={{ marginTop: 4 }}>{pr.confidence === 'high' ? 'Your cycles have been steady for a while.' : pr.confidence === 'medium' ? 'Your cycles are fairly steady.' : 'The window is wide because there is little data or your cycles vary.'}{pr.windowStart ? ` Your next period is expected within about ±${pr.halfWidth} days of the date shown on Home.` : ''}</Ui>
      </Glass>

      <Glass style={{ padding: 16, marginTop: 12 }}>
        <Ui size={16} weight="700" color={c.berry}>Questions for your doctor</Ui>
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 2 }}>A summary of your cycles and symptoms with questions to ask. It’s not a diagnosis.</Ui>
        <View style={{ marginTop: 10, alignItems: 'flex-start' }}><Secondary label="Open doctor summary" onPress={() => go('doctor')} /></View>
      </Glass>

      <Glass style={{ marginTop: 12, overflow: 'hidden' }}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: flags }} onPress={() => setFlags(!flags)} style={{ flexDirection: 'row', alignItems: 'center', padding: 16, minHeight: 52 }}>
          <Ui size={16} weight="700" color={c.berry} style={{ flex: 1 }}>When to get help</Ui>
          <View style={{ transform: [{ rotate: flags ? '180deg' : '0deg' }] }}><IconDown size={20} color={c.ink} /></View>
        </Pressable>
        {flags ? <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 6 }}>{RED_FLAGS.map((r) => <Ui key={r} size={14}>• {r}</Ui>)}</View> : null}
      </Glass>
      <Glass style={{ flexDirection: 'row', alignItems: 'center', padding: 16, marginTop: 12 }} onPress={() => go('delay')} label="Why a period can be late">
        <Ui size={15} weight="600" style={{ flex: 1 }}>Why a period can be late</Ui><IconChevron size={20} color={c.ink} />
      </Glass>
    </View>
  );
}

function LengthChart({ cs, mean, width }: { cs: { start: string; length: number }[]; mean: number; width: number }) {
  const H = 140, top = 18, bottom = 20;
  if (!width) return <View style={{ height: H }} />;
  const lo = Math.min(18, ...cs.map((x) => x.length - 3)), hi = Math.max(38, ...cs.map((x) => x.length + 3));
  const y = (v: number) => top + (1 - (v - lo) / (hi - lo)) * (H - top - bottom);
  const slot = width / Math.max(cs.length, 1);
  const bw = Math.min(26, slot * 0.6);
  return (
    <Svg width={width} height={H} accessibilityLabel={`Cycle lengths: ${cs.map((x) => x.length).join(', ')} days`}>
      <Rect x={0} y={y(35)} width={width} height={y(21) - y(35)} fill={c.matchaSoft} opacity={0.7} rx={6} />
      <Line x1={0} x2={width} y1={y(mean)} y2={y(mean)} stroke={c.berry} strokeWidth={1.2} strokeDasharray="4 4" />
      {cs.map((x, i) => {
        const cx = slot * i + slot / 2; const out = x.length < 21 || x.length > 35;
        return (
          <React.Fragment key={x.start}>
            <Rect x={cx - bw / 2} y={y(x.length)} width={bw} height={H - bottom - y(x.length)} rx={bw / 3} fill={out ? c.pink : c.lavender} />
            <SvgText x={cx} y={y(x.length) - 4} fontSize={11} fontFamily={sans} fontWeight="700" fill={c.ink} textAnchor="middle">{String(x.length)}</SvgText>
            <SvgText x={cx} y={H - 5} fontSize={10} fontFamily={sans} fill={c.inkSoft} textAnchor="middle">{short(x.start)}</SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

function PhaseBar({ byPhase }: { byPhase: Record<PhaseId, number> }) {
  const total = PHASES.reduce((a, p) => a + byPhase[p], 0) || 1;
  return (
    <View style={{ flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: 'rgba(142,36,69,0.08)' }}>
      {PHASES.map((p) => byPhase[p] ? <View key={p} style={{ flex: byPhase[p] / total, backgroundColor: phaseTone[p].main }} /> : null)}
    </View>
  );
}

function SymptomsTab({ months }: { months: number }) {
  const { data } = useStore();
  const today = todayISO();
  const st = useMemo(() => symptomStats(data, today, months), [data, today, months]);
  const [open, setOpen] = useState<string | null>(null);
  const label = (id: string) => LIBRARY.find((s) => s.id === id)?.label ?? data.settings.customSymptoms.find((s) => s.id === id)?.label ?? id;
  if (!st.list.length) return <View><Playbook /><Empty title="No symptoms logged yet">{'Log how you feel for a few weeks with the + button. Patterns by phase will show up here once a symptom has been logged on 3 or more days.'}</Empty></View>;
  return (
    <View>
      <Playbook />
      <Ui size={13} color={c.inkSoft} style={{ marginTop: 14 }}>{st.logged} day{st.logged === 1 ? '' : 's'} with symptoms logged in this range.</Ui>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
        {PHASES.map((p) => <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: phaseTone[p].main }} /><Ui size={12} color={c.inkSoft}>{PHASE_COPY[p].name.replace(' Phase', '')}</Ui></View>)}
      </View>
      {st.list.slice(0, 15).map((s) => {
        const on = open === s.id;
        const sevN = s.severity[0] + s.severity[1] + s.severity[2];
        return (
          <Glass key={s.id} style={{ marginTop: 10, overflow: 'hidden' }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} accessibilityLabel={`${label(s.id)}, ${s.days} days`} onPress={() => setOpen(on ? null : s.id)} style={{ padding: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <SymptomIcon id={LIBRARY.find((x) => x.id === s.id) ? s.id : 'custom'} size={24} />
                <Ui size={16} weight="700" style={{ flex: 1 }}>{label(s.id)}</Ui>
                <Ui size={14} color={c.inkSoft}>{s.days} day{s.days === 1 ? '' : 's'}</Ui>
              </View>
              <View style={{ marginTop: 10 }}><PhaseBar byPhase={s.byPhase} /></View>
              <Ui size={13} color={c.inkSoft} style={{ marginTop: 8 }}>
                {s.topPhase ? `Most often in your ${phaseName(s.topPhase)} phase.` : s.days < 3 ? 'Not enough days logged to see a pattern yet.' : 'Spread across your cycle, no clear pattern.'}
                {s.beforeNext != null && s.topPhase === 'luteal' ? ` Usually about ${s.beforeNext} day${s.beforeNext === 1 ? '' : 's'} before your period.` : ''}
              </Ui>
            </Pressable>
            {on ? (
              <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 4 }}>
                {PHASES.map((p) => <Ui key={p} size={13}>{PHASE_COPY[p].name}: {s.byPhase[p]} day{s.byPhase[p] === 1 ? '' : 's'}</Ui>)}
                <Ui size={13} style={{ marginTop: 6 }}>{sevN ? `Strength: ${SEVERITY.map((l, i) => `${l.toLowerCase()} ${s.severity[i]}`).join(', ')}` : 'No strength logged. Tap Mild, Moderate or Severe in Log Today to track it.'}</Ui>
              </View>
            ) : null}
          </Glass>
        );
      })}
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 12 }}>Patterns describe your logs only and are not a diagnosis. Phases for past days are estimated from your period dates.</Ui>
    </View>
  );
}

function PhaseRows({ rows, max, fmt, title, unit }: { rows: PhaseTrend[]; max: number; fmt: (v: number) => string; title: string; unit: string }) {
  const enough = rows.filter((r) => r.n >= ENOUGH.phaseDays).length >= 2;
  return (
    <Glass style={{ padding: 16, marginTop: 12 }}>
      <Ui size={16} weight="700" color={c.berry}>{title}</Ui>
      {!enough ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>Not enough data yet. Log {unit} on at least {ENOUGH.phaseDays} days in two different phases.</Ui> : rows.map((r) => (
        <View key={r.phase} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <Ui size={13} style={{ width: 80 }}>{PHASE_COPY[r.phase].name.replace(' Phase', '')}</Ui>
          <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(142,36,69,0.08)', overflow: 'hidden' }}>
            {r.avg != null && r.n >= ENOUGH.phaseDays ? <View style={{ width: `${Math.max(4, (r.avg / max) * 100)}%`, height: 10, borderRadius: 5, backgroundColor: phaseTone[r.phase].main }} /> : null}
          </View>
          <Ui size={12} color={c.inkSoft} style={{ width: 86, textAlign: 'right' }}>{r.avg != null && r.n >= ENOUGH.phaseDays ? `${fmt(r.avg)} · ${r.n}d` : 'too few'}</Ui>
        </View>
      ))}
    </Glass>
  );
}

function TrendsTab({ months }: { months: number }) {
  const { data } = useStore();
  const today = todayISO();
  const t = useMemo(() => trends(data, today, months), [data, today, months]);
  const moodLabel = (id: string) => MOOD_LIST.find((m) => m.id === id)?.label ?? id;
  const anyMood = t.moods.some((m) => m.mood);
  return (
    <View>
      <Glass style={{ padding: 16, marginTop: 14 }}>
        <Ui size={16} weight="700" color={c.berry}>Mood by phase</Ui>
        {!anyMood ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>Not enough data yet. Log your mood on at least {ENOUGH.phaseDays} days in a phase to see your most common mood there.</Ui> : t.moods.map((m) => (
          <View key={m.phase} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: phaseTone[m.phase].main }} />
            <Ui size={14} style={{ width: 84 }}>{PHASE_COPY[m.phase].name.replace(' Phase', '')}</Ui>
            {m.mood ? <><SymptomIcon id={MOOD_LIST.find((x) => x.id === m.mood)?.icon ?? 'happy'} size={20} /><View style={{ flex: 1 }}><Ui size={14} weight="600">{moodLabel(m.mood)}</Ui><Ui size={12} color={c.inkSoft}>{Math.round(m.share * 100)}% of {m.n} logged days</Ui></View></> : <Ui size={13} color={c.inkSoft} style={{ flex: 1 }}>{m.n ? `only ${m.n} day${m.n === 1 ? '' : 's'} logged` : 'nothing logged'}</Ui>}
          </View>
        ))}
      </Glass>
      <PhaseRows title="Energy by phase" unit="energy" rows={t.energy} max={4} fmt={(v) => ENERGY_LEVELS[Math.round(v)]} />
      <PhaseRows title="Sleep quality by phase" unit="sleep" rows={t.sleep} max={3} fmt={(v) => SLEEP_LEVELS[Math.round(v)]} />
      <PhaseRows title="Hours of sleep by phase" unit="hours of sleep" rows={t.hours} max={10} fmt={(v) => `${v.toFixed(1)} h`} />
      <Glass style={{ padding: 16, marginTop: 12 }}>
        <Ui size={16} weight="700" color={c.berry}>Heaviest flow per period</Ui>
        {t.flow.length < ENOUGH.cycles ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>Not enough data yet. Log your flow for at least {ENOUGH.cycles} periods.</Ui> : (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 12, height: 90 }}>
            {t.flow.slice(-12).map((f) => (
              <View key={f.start} style={{ flex: 1, alignItems: 'center', gap: 4 }} accessible accessibilityLabel={`${short(f.start)}: ${FLOW_LEVELS[f.peak].label}`}>
                <View style={{ width: '70%', maxWidth: 24, height: f.peak * 16, borderRadius: 6, backgroundColor: c.pink }} />
                <Ui size={10} color={c.inkSoft}>{short(f.start)}</Ui>
              </View>
            ))}
          </View>
        )}
        {t.flow.length >= ENOUGH.cycles ? <Ui size={12} color={c.inkSoft} style={{ marginTop: 6 }}>Bar height: spotting, light, medium, heavy.</Ui> : null}
      </Glass>
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 12 }}>Trends use only what you’ve logged in this range. They describe you, not people in general.</Ui>
    </View>
  );
}

/** "What helps you": every tip the user tried and answered, with how often it helped. */
function Playbook() {
  const { data } = useStore();
  const pb = playbook(data);
  if (!pb.length) return null;
  return (
    <View>
      <SectionTitle>What helps you</SectionTitle>
      <Glass style={{ paddingHorizontal: 14, paddingVertical: 6 }}>
        {pb.map(({ topic, tips }, i) => (
          <View key={topic.id} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <SymptomIcon id={topic.icon} size={20} />
              <Ui size={15} weight="700">{topic.label}</Ui>
            </View>
            {tips.map(({ tip, better, answered }) => (
              <View key={tip.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <Ui size={16}>{tip.emoji}</Ui>
                <Ui size={14} style={{ flex: 1 }}>{tip.short[0].toUpperCase() + tip.short.slice(1)}</Ui>
                <Ui size={13} weight="600" color={better ? c.matchaDeep : c.inkSoft}>{better ? `helped ${better} of ${answered}` : answered >= 2 ? 'didn’t help yet' : 'no change'}</Ui>
              </View>
            ))}
          </View>
        ))}
      </Glass>
      <Ui size={12} color={c.inkSoft} style={{ marginTop: 6 }}>From your check-ins on Home. The best ones are suggested first next time.</Ui>
    </View>
  );
}
