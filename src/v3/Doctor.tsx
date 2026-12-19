import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { c } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Header, Primary, Secondary, SectionTitle } from './ui';
import { useStore } from '../state/store';
import { todayISO } from '../engine/dates';
import { buildReport, cycleLines, rangeLabel, reportHTML, reportText, symptomLine } from '../engine/doctor';
import { printHTML, shareText } from '../util/share';
import { RED_FLAGS } from '../content/phases';

const RANGES: [number, string][] = [[3, '3 months'], [6, '6 months'], [12, '12 months'], [0, 'All']];

/** A summary of your own logs to bring to an appointment. Preview, then share or print. */
export function Doctor({ onBack }: { onBack: () => void }) {
  const { data } = useStore();
  const [months, setMonths] = useState(6);
  const today = todayISO();
  const rep = useMemo(() => buildReport(data, today, months), [data, today, months]);
  const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title="Doctor summary" onBack={onBack} />
      <Ui size={15} color={c.inkSoft}>A one-page summary of what you’ve logged, with questions to ask. It’s your notes, not a diagnosis. Nothing is sent anywhere unless you share it.</Ui>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 14 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {RANGES.map(([m, l]) => <Chip key={m} label={l} selected={months === m} tone={c.matchaDeep} onPress={() => setMonths(m)} />)}
      </ScrollView>

      <Glass strong style={{ padding: 18, marginTop: 14 }}>
        <Title size={22}>My cycle summary</Title>
        <Ui size={13} color={c.inkSoft}>{rangeLabel(rep)}</Ui>

        <Ui size={14} weight="700" color={c.berry} style={{ marginTop: 14 }}>Cycles</Ui>
        {cycleLines(rep).map((l) => <Ui key={l} size={14}>• {l}</Ui>)}
        {rep.summary.n === 0 ? <Ui size={13} color={c.inkSoft} style={{ marginTop: 4 }}>No finished cycles in this time yet. Try a longer range, or log your next period start.</Ui> : null}
        {rep.cycles.length ? (
          <View style={{ marginTop: 8 }}>
            {rep.cycles.slice(-6).reverse().map((x) => (
              <View key={x.start} style={{ flexDirection: 'row', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: c.line }}>
                <Ui size={13} style={{ flex: 1 }}>{fmt(x.start)}</Ui>
                <Ui size={13} color={c.inkSoft} style={{ width: 92 }}>{x.periodDays ? `${x.periodDays}-day period` : ''}</Ui>
                <Ui size={13} weight="600" style={{ width: 58, textAlign: 'right' }}>{x.length} days</Ui>
              </View>
            ))}
          </View>
        ) : null}

        <Ui size={14} weight="700" color={c.berry} style={{ marginTop: 14 }}>Symptoms</Ui>
        {rep.symptoms.length ? rep.symptoms.map((x) => <Ui key={x.label} size={14}>• {symptomLine(x)}</Ui>) : <Ui size={14} color={c.inkSoft}>None logged in this time.</Ui>}

        {rep.conditions.length ? <><Ui size={14} weight="700" color={c.berry} style={{ marginTop: 14 }}>Conditions I noted</Ui><Ui size={14}>{rep.conditions.join(', ')}</Ui></> : null}
        {rep.meds.length ? <><Ui size={14} weight="700" color={c.berry} style={{ marginTop: 14 }}>Medicines I logged</Ui><Ui size={14}>{rep.meds.join(', ')}</Ui></> : null}

        <Ui size={14} weight="700" color={c.berry} style={{ marginTop: 14 }}>Questions I’d like to ask</Ui>
        {rep.questions.map((q) => <Ui key={q} size={14}>• {q}</Ui>)}
      </Glass>

      <View style={{ gap: 10, marginTop: 16 }}>
        <Primary label="Share as text" onPress={() => shareText('cycle-summary.txt', reportText(rep), 'My cycle summary')} />
        {Platform.OS === 'web' ? <Secondary label="Print or save as PDF" onPress={() => printHTML(reportHTML(rep), 'cycle-summary.html')} /> : null}
      </View>

      <SectionTitle>Don’t wait for an appointment if…</SectionTitle>
      <Glass style={{ padding: 16, gap: 6 }}>{RED_FLAGS.map((f) => <Ui key={f} size={14}>• {f}</Ui>)}</Glass>
    </ScrollView>
  );
}
