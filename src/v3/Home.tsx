import React, { useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { c, phase as phaseTone } from './tokens';
import { Say, Title, Ui } from './type';
import { Glass, RoundButton, SectionTitle, Sheet, Primary, Secondary } from './ui';
import { IconBell, IconCalendar, IconCycle, IconChart, IconChevron, IconDumbbell, IconLog, IconUterus, IconYou, MonogramTile, SymptomIcon } from './icons';
import { CycleRing } from './CycleRing';
import { CareCard } from './CareCard';
import { PeriodWatch } from './PeriodWatch';
import { careDays } from '../engine/care';
import { HormonesToday } from './Hormones';
import { storyFor } from './CycleMovie';
import { Art } from '../art/Art';
import { greeting, useCycle } from './useCycle';
import { phaseOf } from '../engine/cycle';
import { addDays, formatShort } from '../engine/dates';
import { GLANCE, GLANCE_ICONS, GLANCE_LABEL, GlanceId, PHASE_COPY } from '../content/library';

export type Go = (route: string) => void;
const GLANCE_ORDER: GlanceId[] = ['energy', 'focus', 'mood', 'skin', 'sleep', 'appetite', 'comfort'];

export function Home({ go }: { go: Go }) {
  const { data, today, pr, params, rawDay, day, late, fertile } = useCycle();
  const { width } = useWindowDimensions();
  const [pick, setPick] = useState<number | null>(null);
  const [sheet, setSheet] = useState<null | 'glance' | 'estimates'>(null);
  const shown = pick ?? day ?? 1;
  const ph = phaseOf(shown, params);
  const tone = phaseTone[ph];
  const copy = PHASE_COPY[ph];
  const ringSize = Math.min(width - 40, 350);
  const name = data.settings.name?.trim();
  const shownDate = pr.lastStart && pick != null ? addDays(pr.lastStart, pick - 1) : null;
  const future = pick != null && day != null && pick > day;
  const overdue = late || (rawDay != null && rawDay > params.cycleLength); // past the expected day, even if still inside the window

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
        <MonogramTile size={42} />
        <Title size={36} italic weight="600" style={{ flex: 1, letterSpacing: -0.5 }} numberOfLines={1}>{data.settings.discreetName ? 'daily notes' : 'monthlies'}</Title>
        <RoundButton label="Reminders" onPress={() => go('you')}><IconBell size={22} color={c.ink} /></RoundButton>
        <RoundButton label="You" onPress={() => go('you')}><IconYou size={22} color={c.ink} /></RoundButton>
      </View>
      <Say size={19} center color={c.ink} style={{ marginTop: 12 }}>{greeting()}{name ? `, ${name}` : ''}</Say>
      <PeriodWatch pr={pr} today={today} periodLength={params.periodLength} go={go} />

      <View style={{ marginTop: 10 }}>
        {day == null ? (
          <CycleRing size={ringSize} params={params} day={shown} today={null} onDay={setPick}>
            <Title size={24} center>Let’s find your day</Title>
            <Ui size={14} center color={c.inkSoft} style={{ marginTop: 6, marginBottom: 12 }}>Tell monthlies when your last period started.</Ui>
            <Primary label="Add your period" onPress={() => go('calendar')} />
          </CycleRing>
        ) : (
          <CycleRing size={ringSize} params={params} day={shown} today={day} onDay={setPick} glow={careDays(data, pr.lastStart, today)}>
            <Ui size={16} weight="600" center color={c.ink}>
              {pick == null && overdue ? `Day ${rawDay}` : `Day ${shown} of ${params.cycleLength}`}{shownDate ? ` · ${formatShort(shownDate)}` : ''}
            </Ui>
            <Title size={ringSize > 320 ? 34 : 29} center color={tone.deep} style={{ marginTop: 2 }}>{copy.name}</Title>
            <View style={{ backgroundColor: tone.soft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5, marginTop: 8 }}>
              <Ui size={14} weight="700" color={tone.deep}>{pick == null && overdue ? 'Period not started yet' : copy.tag}</Ui>
            </View>
            <Ui size={14} center color={c.inkSoft} style={{ marginTop: 8 }} numberOfLines={3}>
              {future ? 'Predicted. ' : ''}{copy.line}
            </Ui>
          </CycleRing>
        )}
        {pick != null && day != null ? (
          <View style={{ alignItems: 'center', marginTop: 8 }}><Secondary label="Back to today" onPress={() => setPick(null)} /></View>
        ) : day != null ? (
          <Ui size={12} center color={c.inkFaint} style={{ marginTop: 6 }}>Drag around the ring to explore your cycle</Ui>
        ) : null}
      </View>

      {day != null ? <CareCard today={today} day={rawDay ?? day} phase={phaseOf(day, params)} /> : null}
      <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginTop: 12 }} onPress={() => go('history')} label="Your history: everything you’ve logged">
        <IconCalendar size={22} />
        <View style={{ flex: 1 }}>
          <Ui size={15} weight="700">Your history</Ui>
          <Ui size={13} color={c.inkSoft}>Every day you’ve logged: bleeding, spotting, symptoms, moods</Ui>
        </View>
        <IconChevron size={20} color={c.inkSoft} />
      </Glass>


      {pr.lastStart ? (
        <Glass style={{ flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 8, marginTop: 16 }} onPress={() => setSheet('estimates')} label="About these estimates">
          <Stat icon={<IconCalendar size={24} />} top="Next period" value={late ? 'Any day' : pr.expected ? formatShort(pr.expected) : '—'} />
          <Stat icon={<IconCycle size={24} />} top="Cycle length" value={`${params.cycleLength} days`} />
          <Stat icon={<SymptomIcon id="twinge" size={24} color={c.matchaDeep} />} top="Fertile window" value={late ? 'After period' : fertile ? (fertile[0].slice(5, 7) === fertile[1].slice(5, 7) ? `${formatShort(fertile[0])}–${Number(fertile[1].slice(8))}` : `${formatShort(fertile[0])}–${formatShort(fertile[1])}`) : '—'} />
        </Glass>
      ) : null}

      {day != null ? (
        <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginTop: 14 }} onPress={() => go('phase:' + phaseOf(day, params))} label="Your body today: see what’s happening, animated">
          <View style={{ width: 92, borderRadius: 14, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.5)' }}><Art id="system-front" width={92} /></View>
          <View style={{ flex: 1 }}>
            <Ui size={12} weight="700" color={tone.deep}>YOUR BODY TODAY</Ui>
            <Ui size={16} weight="700" style={{ marginTop: 2 }}>{storyFor(day, params).title}</Ui>
            <Ui size={13} color={c.inkSoft} style={{ marginTop: 2 }}>Watch what’s happening inside, day by day</Ui>
          </View>
          <IconChevron size={20} color={c.inkSoft} />
        </Glass>
      ) : null}

      {day != null ? (
        <View style={{ marginTop: 16 }}>
          <HormonesToday params={params} day={shown} label={pick == null ? 'Hormones today' : `Hormones on day ${shown}`} onPress={() => go('cycle:hormones')} />
        </View>
      ) : null}

      <SectionTitle right={<Pressable accessibilityRole="button" onPress={() => setSheet('glance')} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center' }}><Ui size={14} color={c.ink}>See details</Ui><IconChevron size={16} color={c.ink} /></Pressable>}>
        {pick == null ? 'Today at a glance' : `Day ${shown} at a glance`}
      </SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
        {GLANCE_ORDER.map((g) => (
          <Glass key={g} style={{ width: 112, padding: 13 }} onPress={() => setSheet('glance')} label={`${GLANCE_LABEL[g]}: ${GLANCE[ph][g].word}`}>
            <SymptomIcon id={GLANCE_ICONS[g]} size={26} color={g === 'energy' ? c.gold : c.berry} />
            <Ui size={16} weight="700" style={{ marginTop: 8 }}>{GLANCE_LABEL[g]}</Ui>
            <Ui size={13} color={c.inkSoft}>{GLANCE[ph][g].word}</Ui>
          </Glass>
        ))}
      </ScrollView>

      <SectionTitle>Explore</SectionTitle>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Tile label={'Log\nToday'} icon={<IconLog size={30} />} onPress={() => go('log')} />
        <Tile label={'My Cycle\nInsights'} icon={<IconUterus size={30} />} onPress={() => go('cycle')} />
        <Tile label={'Hormones\n& Trends'} icon={<IconChart size={30} />} onPress={() => go('cycle:hormones')} />
        <Tile label={'Health &\nWellness'} icon={<IconDumbbell size={30} />} onPress={() => go('wellness')} />
      </View>

      <Ui size={12} center color={c.inkFaint} style={{ marginTop: 22 }}>Dates are estimates from your history, not medical advice.</Ui>

      <Sheet visible={sheet === 'glance'} onClose={() => setSheet(null)} title={pick == null ? 'Today at a glance' : `Day ${shown}`}>
        <Ui size={14} color={c.inkSoft} style={{ marginBottom: 12 }}>What many people notice in the {copy.name.toLowerCase()}. Everyone is different, so your own logs matter more than these patterns.</Ui>
        {GLANCE_ORDER.map((g) => (
          <Glass key={g} style={{ flexDirection: 'row', gap: 12, padding: 14, marginBottom: 10 }}>
            <SymptomIcon id={GLANCE_ICONS[g]} size={26} />
            <View style={{ flex: 1 }}>
              <Ui size={16} weight="700">{GLANCE_LABEL[g]} · <Ui size={16} weight="400" color={c.inkSoft}>{GLANCE[ph][g].word}</Ui></Ui>
              <Ui size={14} color={c.inkSoft} style={{ marginTop: 2 }}>{GLANCE[ph][g].more}</Ui>
            </View>
          </Glass>
        ))}
        <Ui size={12} color={c.inkFaint} style={{ marginTop: 6 }}>Sources: ACOG, NHS, Cleveland Clinic. General information, not medical advice.</Ui>
      </Sheet>

      <Sheet visible={sheet === 'estimates'} onClose={() => setSheet(null)} title="About these dates">
        <Glass style={{ padding: 16, gap: 10 }}>
          <Ui size={15}><Ui weight="700">Next period: </Ui>{pr.windowStart ? `most likely ${formatShort(pr.windowStart)} to ${formatShort(pr.windowEnd!)}${pr.expected ? `, around ${formatShort(pr.expected)}` : ''}.` : 'not enough history yet.'}</Ui>
          <Ui size={15}><Ui weight="700">Cycle length: </Ui>{params.cycleLength} days, worked out from your logged periods. Confidence: {pr.confidence}.</Ui>
          <Ui size={15}><Ui weight="700">Fertile window: </Ui>{fertile ? `${formatShort(fertile[0])} to ${formatShort(fertile[1])}` : '—'}. It’s counted back from your expected next period, so it can be off by several days, especially if your cycles vary.</Ui>
        </Glass>
        <Glass style={{ padding: 16, marginTop: 12, backgroundColor: 'rgba(249,214,223,0.7)' }}>
          <Ui size={15} weight="700" color={c.berry}>Not a method of contraception</Ui>
          <Ui size={14} color={c.inkSoft} style={{ marginTop: 4 }}>monthlies can’t tell when you actually ovulate. Please don’t rely on these dates to avoid or plan a pregnancy.</Ui>
        </Glass>
      </Sheet>
    </ScrollView>
  );
}

function Stat({ icon, top, value }: { icon: React.ReactNode; top: string; value: string }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 3 }}>
      {icon}
      <View style={{ flexShrink: 1 }}>
        <Ui size={11} color={c.inkSoft} numberOfLines={1}>{top}</Ui>
        <Ui size={14} weight="700" numberOfLines={1}>{value}</Ui>
      </View>
    </View>
  );
}

function Tile({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Glass style={{ flex: 1, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4, gap: 8 }} onPress={onPress} label={label.replace('\n', ' ')}>
      {icon}
      <Ui size={13} weight="600" center>{label}</Ui>
    </Glass>
  );
}
