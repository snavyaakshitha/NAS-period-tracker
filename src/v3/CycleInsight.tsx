import React, { useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { c, hormone, HormoneId, phase as phaseTone, r } from './tokens';
import { Say, Title, Ui } from './type';
import { Chip, Glass, Header, Segmented, SectionTitle, Sheet } from './ui';
import { IconBolt, IconCalendar, IconCheck, IconChevron, IconDrop, IconInfo, IconMoon, SymptomIcon } from './icons';
import { CycleRing, phaseRuns } from './CycleRing';
import { HormoneChart, levelWord } from './Hormones';
import { useCycle } from './useCycle';
import { Art } from '../art/Art';
import { CycleMovie } from './CycleMovie';
import { CycleParams, gardenState, phaseOf, PhaseId } from '../engine/cycle';
import { addDays, formatShort } from '../engine/dates';
import { GLANCE, GLANCE_ICONS, GLANCE_LABEL, GlanceId, PHASE_COPY } from '../content/library';
import { PHASES, PHASE_ORDER } from '../content/phases';
import { cycleEvents, HORMONES, PHASE_HORMONES, PHASE_SHORT, SIMPLE, SOURCES, TIPS } from '../content/insight';

type Go = (route: string) => void;
type Tab = 'cycle' | 'hormones' | 'body';
const H_IDS: HormoneId[] = ['estrogen', 'progesterone', 'lh', 'fsh'];

const range = (p: CycleParams, ph: PhaseId): [number, number] => { const run = phaseRuns(p).find((x) => x[0] === ph); return run ? [run[1], run[2]] : [1, 1]; };
const rangeText = ([a, b]: [number, number]) => (a === b ? `Day ${a}` : `Days ${a}–${b}`);
export function PhaseIcon({ ph, size = 26, color }: { ph: PhaseId; size?: number; color?: string }) {
  const k = color ?? phaseTone[ph].deep;
  if (ph === 'menstrual') return <IconDrop size={size} color={k} />;
  if (ph === 'follicular') return <SymptomIcon id="focus" size={size} color={k} />; // a follicle: rings around an egg
  if (ph === 'ovulation') return <SymptomIcon id="twinge" size={size} color={k} />;
  return <IconMoon size={size} color={k} />;
}

function useWidth() { const [w, setW] = useState(0); return [w, (e: any) => setW(e.nativeEvent.layout.width)] as const; }

export function CycleInsight({ initial = 'cycle', go, onBack, onTab }: { initial?: Tab; go: Go; onBack: () => void; onTab: (t: Tab) => void }) {
  const [tab, setTabState] = useState<Tab>(initial);
  const setTab = (t: Tab) => { setTabState(t); onTab(t); };
  const [about, setAbout] = useState(false);
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title="Cycle Insight" onBack={onBack} right={<Pressable accessibilityRole="button" accessibilityLabel="About these estimates" onPress={() => setAbout(true)} hitSlop={8}><IconInfo size={26} color={c.ink} /></Pressable>} />
      <Segmented<Tab> value={tab} onChange={setTab} items={[{ id: 'cycle', label: 'My Cycle' }, { id: 'hormones', label: 'Hormones' }, { id: 'body', label: 'Body' }]} />
      {tab === 'cycle' ? <MyCycle go={go} /> : tab === 'hormones' ? <HormonesTab go={go} /> : <BodyTab go={go} />}
      <Sheet visible={about} onClose={() => setAbout(false)} title="How this works">
        <Glass style={{ padding: 16, gap: 8 }}>
          <Ui size={15}>Phases are worked out from the dates of your periods and your average cycle length. Ovulation is estimated by counting back about 14 days from your expected next period, never by assuming day 14.</Ui>
          <Ui size={15}>Hormone charts show the typical pattern of a cycle like yours. They are not your measured levels; only a blood or urine test can measure those.</Ui>
          <Ui size={15}>The fertile window is an estimate and is not a method of contraception.</Ui>
        </Glass>
        <Ui size={12} color={c.inkFaint} style={{ marginTop: 10 }}>{SOURCES}</Ui>
      </Sheet>
    </ScrollView>
  );
}

function MyCycle({ go }: { go: Go }) {
  const { params, day, rawDay, late } = useCycle();
  const { width } = useWindowDimensions();
  const [pick, setPick] = useState<number | null>(null);
  const shown = pick ?? day ?? 1;
  const ph = phaseOf(shown, params); const now = day != null ? phaseOf(day, params) : null;
  const size = Math.min(width - 60, 310);
  return (
    <View>
      <View style={{ marginTop: 16 }}>
        <CycleRing size={size} params={params} day={shown} today={day} onDay={setPick}>
          <Ui size={15} weight="600" center>{pick == null && late ? `Day ${rawDay}` : `Day ${shown} of ${params.cycleLength}`}</Ui>
          <Title size={28} center color={phaseTone[ph].deep}>{PHASE_COPY[ph].name}</Title>
          <View style={{ backgroundColor: phaseTone[ph].soft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, marginTop: 6 }}><Ui size={13} weight="700" color={phaseTone[ph].deep}>{PHASE_COPY[ph].tag}</Ui></View>
          <Ui size={13} center color={c.inkSoft} style={{ marginTop: 6 }} numberOfLines={3}>{PHASE_COPY[ph].line}</Ui>
        </CycleRing>
        {pick != null ? <View style={{ alignItems: 'center', marginTop: 6 }}><Chip label="Back to today" onPress={() => setPick(null)} /></View> : null}
      </View>

      <Glass style={{ padding: 16, marginTop: 16 }}>
        <Title size={20}>Your cycle at a glance</Title>
        <View style={{ flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 16 }}>
          {phaseRuns(params).map(([p, a, b]) => <View key={p + a} style={{ flex: b - a + 1, backgroundColor: phaseTone[p].main }} />)}
        </View>
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          {PHASE_ORDER.map((p) => (
            <Pressable key={p} accessibilityRole="button" accessibilityLabel={`${PHASE_COPY[p].name}, ${rangeText(range(params, p))}`} onPress={() => go('phase:' + p)} style={{ flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 14, backgroundColor: p === now ? phaseTone[p].soft : 'transparent' }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: phaseTone[p].main, marginBottom: 4, borderWidth: 2, borderColor: '#fff' }} />
              <Ui size={13} weight="700" center>{PHASE_COPY[p].name.replace(' Phase', '')}</Ui>
              <Ui size={12} color={c.inkSoft} center>{rangeText(range(params, p))}</Ui>
            </Pressable>
          ))}
        </View>
      </Glass>

      <SectionTitle>What each phase means</SectionTitle>
      {PHASE_ORDER.map((p) => (
        <Glass key={p} onPress={() => go('phase:' + p)} label={`${PHASE_COPY[p].name}. ${PHASE_SHORT[p]}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 10, backgroundColor: p === now ? 'rgba(255,255,255,0.8)' : c.glass, borderWidth: p === now ? 2 : 1, borderColor: p === now ? phaseTone[p].main : c.glassEdge }}>
          <PhaseIcon ph={p} size={28} />
          <View style={{ flex: 1 }}>
            <Title size={18} color={c.ink}>{PHASE_COPY[p].name.replace(' Phase', '')}{p === now ? <Ui size={14} weight="600" color={phaseTone[p].deep}>{'   '}(You’re here)</Ui> : null}</Title>
            <Ui size={14} color={c.inkSoft}>{PHASE_SHORT[p]}</Ui>
          </View>
          <IconChevron size={20} color={c.ink} />
        </Glass>
      ))}
    </View>
  );
}

function HormonesTab({ go }: { go: Go }) {
  const { params, day } = useCycle();
  const [view, setView] = useState<'today' | 'phase' | 'full' | 'one'>('full');
  const [one, setOne] = useState<HormoneId>('estrogen');
  const [w, onLayout] = useWidth();
  const d = day ?? 1; const ph = phaseOf(d, params);
  const [a, b] = view === 'phase' ? range(params, ph) : view === 'today' ? [Math.max(1, d - 4), Math.min(params.cycleLength, d + 4)] : [1, params.cycleLength];
  const show = view === 'one' ? [one] : H_IDS;
  const events = view === 'full' || view === 'one' ? cycleEvents(params) : undefined;
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
        {([['today', 'Today'], ['phase', 'This phase'], ['full', 'Full cycle'], ['one', 'One at a time']] as const).map(([id, l]) => <Chip key={id} label={l} selected={view === id} tone={c.matchaDeep} onPress={() => setView(id)} />)}
      </View>
      {view === 'one' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {H_IDS.map((id) => <Chip key={id} label={hormone[id].label} selected={one === id} tone={hormone[id].main} onPress={() => setOne(id)} />)}
        </View>
      ) : null}
      <Glass style={{ padding: 16, marginTop: 12 }}>
        <Ui size={16} weight="700" color={c.berry}>{view === 'today' ? `Around today (day ${d})` : view === 'phase' ? `${PHASE_COPY[ph].name}, ${rangeText(range(params, ph)).toLowerCase()}` : view === 'one' ? HORMONES[one].name : 'A full cycle'}</Ui>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
          {show.map((id) => <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: hormone[id].main }} /><Ui size={13}>{hormone[id].label}</Ui></View>)}
        </View>
        <View style={{ marginTop: 10 }} onLayout={onLayout}>
          <HormoneChart params={params} day={day} width={w} height={170} from={a} to={b} show={show} fill axis events={events?.map((e) => ({ ...e, hormone: view === 'one' ? one : e.hormone }))} />
        </View>
        <Ui size={12} color={c.inkSoft} style={{ marginTop: 6 }}>Typical pattern, not your measured levels. The dashed line is today.</Ui>
      </Glass>

      {events ? (
        <Glass style={{ padding: 16, marginTop: 12, gap: 10 }}>
          <Ui size={16} weight="700" color={c.berry}>Key moments</Ui>
          {events.map((e, i) => (
            <View key={e.id} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.4, borderColor: c.berry, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}><Ui size={11} weight="700" color={c.berry}>{i + 1}</Ui></View>
              <View style={{ flex: 1 }}>
                <Ui size={14} weight="700">{e.label} <Ui size={13} color={c.inkSoft}>· around day {e.day}</Ui></Ui>
                <Ui size={13} color={c.inkSoft}>{e.text}</Ui>
              </View>
            </View>
          ))}
        </Glass>
      ) : null}

      <SectionTitle>{day != null ? 'Today' : 'The four hormones'}</SectionTitle>
      {H_IDS.map((id) => (
        <Glass key={id} onPress={() => go('hormone:' + id)} label={`${hormone[id].label}. Open`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10 }}>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: hormone[id].main }} />
          <View style={{ flex: 1 }}>
            <Ui size={16} weight="700">{hormone[id].label}{day != null ? <Ui size={14} weight="500" color={c.inkSoft}>{'  '}{levelWord(id, d, params)}</Ui> : null}</Ui>
            <Ui size={13} color={c.inkSoft} numberOfLines={2}>{HORMONES[id].role}</Ui>
          </View>
          <IconChevron size={20} color={c.ink} />
        </Glass>
      ))}
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 4 }}>{SOURCES}</Ui>
    </View>
  );
}

const PARTS = [
  { id: 'ovary', label: 'Ovary' }, { id: 'tube', label: 'Fallopian tube' }, { id: 'uterus', label: 'Uterus' }, { id: 'cervix', label: 'Cervix' },
] as const;
function partText(id: (typeof PARTS)[number]['id'], ph: PhaseId, day: number, p: CycleParams) {
  const g = gardenState(day, p);
  if (id === 'ovary') return `${PHASES[ph].egg}${g.follicle.ruptured ? '' : ` Today the lead follicle is typically about ${Math.round(g.follicle.follicleMm)} mm.`}`;
  if (id === 'tube') return g.egg.state === 'travelling' ? 'The released egg is likely travelling along the tube now. It lives for about 12 to 24 hours.' : g.egg.state === 'dissolving' ? 'If the egg was not fertilised, it is breaking down in the tube.' : 'The tubes are quiet for now. After ovulation, the fringed end sweeps the egg inside.';
  if (id === 'uterus') return `${PHASES[ph].uterus} Typical thickness today: about ${Math.round(g.endometriumMm)} mm.`;
  return PHASES[ph].mucus;
}

function BodyTab({ go }: { go: Go }) {
  const { params, day } = useCycle();
  const [part, setPart] = useState<(typeof PARTS)[number]['id']>('uterus');
  const d = day ?? 1; const ph = phaseOf(d, params);
  return (
    <View style={{ marginTop: 16 }}>
      <Art id="system-front" phase={ph} selected={part} only={['ovary', 'follicle', 'tube', 'uterus', 'endometrium', 'cervix']}
        onHotspot={(h) => { const to = h.part === 'follicle' ? 'ovary' : h.part; const m = PARTS.find((x) => x.id === to); if (m) setPart(m.id); }} />
      <Ui size={12} color={c.inkSoft} center style={{ marginTop: 6 }}>Typical anatomy, not your body. Changes described are typical for this day of a cycle like yours.</Ui>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {PARTS.map((x, i) => <Chip key={x.id} label={`${i + 1}  ${x.label}`} selected={part === x.id} tone={c.matchaDeep} onPress={() => setPart(x.id)} />)}
      </View>
      <Glass style={{ padding: 16, marginTop: 12 }}>
        <Title size={21}>{PARTS.find((x) => x.id === part)!.label}</Title>
        <Ui size={13} weight="600" color={phaseTone[ph].deep} style={{ marginTop: 2 }}>Today · {PHASE_COPY[ph].name}</Ui>
        <Ui size={15} style={{ marginTop: 8 }}>{partText(part, ph, d, params)}</Ui>
      </Glass>
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 10 }}>Sizes are typical ranges, not measurements of your body.</Ui>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        {([['Explore', 'body'], ['Learn', 'body:learn'], ['FAQs', 'body:faqs']] as const).map(([l, to]) => (
          <Glass key={to} onPress={() => go(to)} label={`Body: ${l}`} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}>
            <Ui size={15} weight="700" color={c.berry}>{l}</Ui>
            <Ui size={12} color={c.inkSoft}>{l === 'Explore' ? 'Every part' : l === 'Learn' ? '13 lessons' : '20 questions'}</Ui>
          </Glass>
        ))}
      </View>
    </View>
  );
}

const FEEL: GlanceId[] = ['energy', 'focus', 'mood', 'skin'];
export function PhaseDetail({ ph: initial, go, onBack }: { ph: PhaseId; go: Go; onBack: () => void }) {
  const { params, day, pr } = useCycle();
  const [ph, setPh] = useState<PhaseId>(initial);
  const [more, setMore] = useState(false);
  const [w, onLayout] = useWidth();
  const [a, b] = range(params, ph);
  const here = day != null && phaseOf(day, params) === ph;
  let when = '';
  if (here) when = 'You’re in this phase now';
  else if (pr.lastStart) {
    const base = day != null && day < a ? pr.lastStart : pr.expected ?? pr.lastStart;
    when = `Next starts about ${formatShort(addDays(base, a - 1))}`;
  }
  const show = PHASE_HORMONES[ph];
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title={PHASE_COPY[ph].name} onBack={onBack} />
      <Glass style={{ flexDirection: 'row', padding: 4, borderRadius: r.pill, gap: 2 }}>
        {PHASE_ORDER.map((p) => {
          const on = p === ph;
          return (
            <Pressable key={p} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={PHASE_COPY[p].name} onPress={() => setPh(p)}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: r.pill, backgroundColor: on ? phaseTone[p].soft : 'transparent', flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
              <PhaseIcon ph={p} size={15} />
              <Ui size={12.5} weight={on ? '700' : '500'} color={on ? phaseTone[p].deep : c.ink} numberOfLines={1}>{p === 'menstrual' ? 'Period' : PHASE_COPY[p].name.replace(' Phase', '')}</Ui>
            </Pressable>
          );
        })}
      </Glass>
      <Ui size={13} color={c.inkSoft} center style={{ marginTop: 8 }}>{rangeText([a, b])} of your cycle{when ? ` · ${when}` : ''}</Ui>

      <View style={{ marginTop: 10 }}>
        <CycleMovie params={params} phase={ph} today={day} onPhase={setPh} startPaused />
      </View>

      <SectionTitle>How you might feel</SectionTitle>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {FEEL.map((g) => (
          <Glass key={g} style={{ flex: 1, alignItems: 'center', padding: 10, gap: 6 }}>
            <SymptomIcon id={GLANCE_ICONS[g]} size={26} color={g === 'energy' ? c.gold : c.berry} />
            <Ui size={12} weight="700" center>{GLANCE_LABEL[g]}</Ui>
            <Ui size={12} color={c.inkSoft} center>{GLANCE[ph][g].word}</Ui>
          </Glass>
        ))}
      </View>

      <Glass style={{ flexDirection: 'row', gap: 12, padding: 16, marginTop: 12, backgroundColor: 'rgba(227,235,203,0.75)' }}>
        <IconBolt size={30} color={c.matchaDeep} />
        <View style={{ flex: 1 }}>
          <Title size={18} color={c.ink}>In simple terms</Title>
          <Ui size={15} style={{ marginTop: 2 }}>{SIMPLE[ph]}</Ui>
        </View>
      </Glass>

      <Glass onPress={() => setMore(!more)} label={more ? 'Hide details' : 'More about this phase'} style={{ flexDirection: 'row', alignItems: 'center', padding: 16, marginTop: 12 }}>
        <Ui size={16} weight="700" color={c.berry} style={{ flex: 1 }}>{more ? 'Hide details' : 'More about this phase'}</Ui>
        <View style={{ transform: [{ rotate: more ? '-90deg' : '90deg' }] }}><IconChevron size={18} color={c.berry} /></View>
      </Glass>
      {more ? (
        <View>
          <Glass style={{ padding: 16, marginTop: 12 }}>
            <Title size={20}>Your hormones this phase</Title>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
              {show.map((id) => <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: hormone[id].main }} /><Ui size={13}>{hormone[id].label} ({levelWord(id, here ? day! : Math.round((a + b) / 2), params).toLowerCase()})</Ui></View>)}
            </View>
            <View style={{ marginTop: 8 }} onLayout={onLayout}>
              <HormoneChart params={params} day={here ? day : null} width={w} height={150} from={a === b ? a - 1 : a} to={a === b ? b + 1 : b} show={show} fill axis bands={false} />
            </View>
            <Ui size={12} color={c.inkSoft}>Typical pattern, not your measured levels.</Ui>
          </Glass>
          <SectionTitle>What’s happening</SectionTitle>
          {([['Ovary', PHASES[ph].egg], ['Uterine lining', PHASES[ph].uterus], ['Cervical mucus', PHASES[ph].mucus], ['Hormones', PHASES[ph].hormones]] as const).map(([t, body]) => (
            <Glass key={t} style={{ padding: 14, marginBottom: 10 }}>
              <Ui size={16} weight="700" color={c.berry}>{t}</Ui>
              <Ui size={14} style={{ marginTop: 3 }}>{body}</Ui>
            </Glass>
          ))}
          <Glass style={{ padding: 16, marginTop: 6 }}>
            <Title size={20}>Tips for this phase</Title>
            {TIPS[ph].map((t) => <View key={t} style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}><IconCheck size={18} color={c.matchaDeep} /><Ui size={15} style={{ flex: 1 }}>{t}</Ui></View>)}
          </Glass>
          <Glass style={{ padding: 16, marginTop: 12 }}>
            <Ui size={16} weight="700" color={c.berry}>What’s normal</Ui>
            <Ui size={14} style={{ marginTop: 3 }}>{PHASES[ph].normal}</Ui>
            <Ui size={16} weight="700" color={c.berry} style={{ marginTop: 12 }}>Talk to a doctor if</Ui>
            <Ui size={14} style={{ marginTop: 3 }}>{PHASES[ph].flag}</Ui>
          </Glass>
          <Ui size={12} color={c.inkFaint} style={{ marginTop: 14 }}>{SOURCES}</Ui>
        </View>
      ) : null}
    </ScrollView>
  );
}

export function HormoneDetail({ id, onBack }: { id: HormoneId; onBack: () => void }) {
  const { params, day } = useCycle();
  const [w, onLayout] = useWidth();
  const info = HORMONES[id];
  const d = day ?? null;
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title={hormone[id].label} onBack={onBack} />
      <Say size={16} center color={c.inkSoft}>{info.name}</Say>
      <Glass style={{ padding: 16, marginTop: 12 }}>
        {d != null ? <Ui size={16} weight="700" color={c.berry}>Today: {levelWord(id, d, params)}</Ui> : null}
        <View style={{ marginTop: 8 }} onLayout={onLayout}>
          <HormoneChart params={params} day={d} width={w} height={150} show={[id]} fill axis />
        </View>
        <Ui size={12} color={c.inkSoft}>Typical pattern, not your measured levels.</Ui>
      </Glass>
      <Glass style={{ padding: 16, marginTop: 12 }}>
        <Ui size={16} weight="700" color={c.berry}>What it does</Ui>
        <Ui size={15} style={{ marginTop: 4 }}>{info.role}</Ui>
        {info.does.map((t) => <View key={t} style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: hormone[id].main, marginTop: 8 }} /><Ui size={14} style={{ flex: 1 }}>{t}</Ui></View>)}
        <Ui size={16} weight="700" color={c.berry} style={{ marginTop: 12 }}>Where it’s made</Ui>
        <Ui size={15} style={{ marginTop: 4 }}>{info.made}</Ui>
      </Glass>
      <SectionTitle>Across your cycle</SectionTitle>
      {PHASE_ORDER.map((p) => (
        <Glass key={p} style={{ flexDirection: 'row', gap: 12, padding: 14, marginBottom: 10, alignItems: 'flex-start' }}>
          <PhaseIcon ph={p} size={24} />
          <View style={{ flex: 1 }}>
            <Ui size={15} weight="700">{PHASE_COPY[p].name}</Ui>
            <Ui size={14} color={c.inkSoft}>{info.byPhase[p]}</Ui>
          </View>
        </Glass>
      ))}
      <Glass style={{ padding: 14, marginTop: 4, backgroundColor: 'rgba(249,214,223,0.7)' }}>
        <Ui size={14}>{info.note}</Ui>
      </Glass>
      <Ui size={12} color={c.inkFaint} style={{ marginTop: 12 }}>{SOURCES}</Ui>
    </ScrollView>
  );
}
