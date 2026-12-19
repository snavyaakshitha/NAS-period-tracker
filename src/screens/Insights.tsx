import React from 'react';
import { View } from 'react-native';
import { colors, phaseColors } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Notice } from '../components/ui';
import { useStore } from '../state/store';
import { doctorSummary, insights } from '../engine/insights';
import { todayISO } from '../engine/dates';
import { PhaseId } from '../engine/cycle';
import { PHASES, RED_FLAGS } from '../content/phases';
import { shareText } from '../util/share';

export function Insights({ go }: { go: (t: string) => void }) {
  const { data } = useStore();
  const today = todayISO();
  const i = insights(data, today);
  const max = Math.max(35, ...i.st.lengths);
  const conf = { low: 'Low: the window is wide because there is little data.', medium: 'Medium: your cycles are fairly steady.', high: 'High: your cycles have been steady for a while.' }[i.pr.confidence];
  return (
    <View>
      <H size={26}>Insights</H>
      <Card style={{ marginTop: 12 }}>
        <H size={18}>Cycle length</H>
        {i.st.n === 0 ? <T size={15} style={{ marginTop: 6 }}>Log at least two period starts to see your pattern. Until then, predictions use a wide window.</T> : (
          <View>
            <T size={15} style={{ marginTop: 6 }}>Average {i.st.mean.toFixed(1)} days{i.range ? `, ranging ${i.range[0]} to ${i.range[1]}` : ''}. Typical variation is a few days. Yours is about {i.st.sd.toFixed(1)}.</T>
            <View style={{ marginTop: 12, gap: 6 }}>
              {i.st.lengths.slice(-8).map((l, k) => (
                <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <T size={12} color={colors.cocoaSoft} style={{ width: 54 }}>Cycle {i.st.lengths.length - Math.min(8, i.st.lengths.length) + k + 1}</T>
                  <View accessible accessibilityLabel={`${l} days`} style={{ height: 16, width: `${(l / max) * 78}%`, backgroundColor: l > 35 ? colors.strawberry : colors.matcha, borderRadius: 8, borderWidth: 1.5, borderColor: colors.cocoa }} />
                  <T size={12} weight="bold">{l}</T>
                </View>
              ))}
            </View>
          </View>
        )}
        {i.lateCycles ? <Notice>{i.lateCycles} of your cycles were longer than usual. Occasional long cycles are common. If it keeps happening, mention it to a clinician.</Notice> : null}
      </Card>

      <Card>
        <H size={18}>Prediction confidence</H>
        <T size={15} style={{ marginTop: 6 }}>{conf}</T>
        {i.pr.windowStart ? <T size={14} color={colors.cocoaSoft} style={{ marginTop: 6 }}>Window is about ±{i.pr.halfWidth} days around the expected date. It is a range, never a promise.</T> : null}
      </Card>

      <Card>
        <H size={18}>Symptom patterns by phase</H>
        {i.bySym.length === 0 ? <T size={15} style={{ marginTop: 6 }}>Log symptoms for a few weeks and patterns will show up here.</T> : i.bySym.slice(0, 8).map((s) => (
          <View key={s.id} style={{ marginTop: 10 }}>
            <T size={14} weight="bold">{s.label} · {s.total} day{s.total > 1 ? 's' : ''}</T>
            <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', marginTop: 4, borderWidth: 1.5, borderColor: colors.cocoa }} accessible accessibilityLabel={(Object.keys(s.counts) as PhaseId[]).map((p) => `${PHASES[p].name} ${s.counts[p]}`).join(', ')}>
              {(Object.keys(s.counts) as PhaseId[]).map((p) => s.counts[p] ? <View key={p} style={{ flex: s.counts[p], backgroundColor: phaseColors[p] }} /> : null)}
            </View>
          </View>
        ))}
      </Card>

      <Card tint={colors.cream}>
        <H size={18}>Questions for your doctor</H>
        <T size={14} color={colors.cocoaSoft} style={{ marginTop: 4 }}>A shareable summary and question list. It is not a diagnosis.</T>
        <View style={{ marginTop: 10 }}><Btn kind="matcha" label="Share summary" onPress={() => shareText('cycle-summary.txt', doctorSummary(data, today), 'Cycle summary')} /></View>
      </Card>

      <Card tint={colors.strawberrySoft}>
        <H size={18}>Red-flag education</H>
        {RED_FLAGS.map((r) => <T key={r} size={15} style={{ marginTop: 4 }}>• {r}</T>)}
        <View style={{ marginTop: 10 }}><Btn small label="Delay Decoder" onPress={() => go('delay')} /></View>
      </Card>
    </View>
  );
}
