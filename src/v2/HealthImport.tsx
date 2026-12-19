import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { c, r } from './tokens';
import { Label, Say, Ui } from './type';
import { Primary } from './ui';
import { IconClose } from './icons';
import { useStore } from '../state/store';
import { pickFile } from '../util/pickFile';
import { HealthSummary, Learned, learnFromHistory, readHealthExport, summarizeHealth } from '../import/appleHealth';
import { applyHistory } from '../import/applyHistory';
import { diffDays, formatLong, fromISO, todayISO } from '../engine/dates';

const ACCEPT = '.zip,.xml,application/zip,application/x-zip-compressed,application/xml,text/xml';

type Phase = 'intro' | 'reading' | 'preview' | 'empty' | 'error';
export interface ImportOutcome { learned: Learned; added: number; days: number; lastStart: string | null }

const month = (s: string) => fromISO(s).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
export const cycleRange = (cy: NonNullable<Learned['cycle']>) => (cy.low === cy.high ? `${cy.low} days` : `${cy.low} to ${cy.high} days`);

/** Bring period history in from an Apple Health export, read on the phone. */
export function HealthImport({ visible, onClose, onAdded }: { visible: boolean; onClose: () => void; onAdded?: (o: ImportOutcome) => void }) {
  const { data, importHistory } = useStore();
  const [phase, setPhase] = useState<Phase>('intro');
  const [pct, setPct] = useState(0);
  const [error, setError] = useState('');
  const [found, setFound] = useState<{ summary: HealthSummary; learned: Learned } | null>(null);
  const run = useRef(0);

  // Start fresh each time the sheet opens (not on close, so it doesn't change while sliding away).
  useEffect(() => { if (visible) { setPhase('intro'); setFound(null); setPct(0); } }, [visible]);
  const close = () => { run.current++; onClose(); };

  // Called straight from the tap, so Safari opens the file picker.
  const choose = async () => {
    const file = await pickFile(ACCEPT);
    if (!file) return;
    const id = ++run.current;
    setPhase('reading'); setPct(0);
    try {
      let shown = 0;
      const records = await readHealthExport(file, (f) => { const p = Math.floor(f * 100); if (p !== shown && run.current === id) { shown = p; setPct(p); } });
      if (run.current !== id) return;
      const summary = summarizeHealth(records);
      if (!summary.starts.length) { setPhase('empty'); return; }
      setFound({ summary, learned: learnFromHistory(summary) });
      setPhase('preview');
    } catch (e: any) {
      if (run.current !== id) return;
      setError(e?.message || 'This file couldn’t be read.');
      setPhase('error');
    }
  };

  const add = () => {
    if (!found) return;
    const res = applyHistory(data, found.summary);
    importHistory(found.summary);
    const starts = found.summary.starts;
    onAdded?.({ learned: found.learned, added: res.added + res.replaced, days: res.days, lastStart: starts[starts.length - 1] ?? null });
    close();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 14 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} hitSlop={10} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <IconClose size={22} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 26, paddingBottom: 48, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          {phase === 'intro' && <Intro onChoose={choose} />}
          {phase === 'reading' && <Reading pct={pct} />}
          {phase === 'preview' && found && <Preview learned={found.learned} onAdd={add} onCancel={close} />}
          {phase === 'empty' && (
            <View>
              <Say size={28} style={{ letterSpacing: -0.4 }}>No periods in this file</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>This export has no period days from Cycle Tracking. If you track in another app, it may not share periods with Health.</Ui>
              <View style={{ marginTop: 24 }}><Primary label="Choose another file" onPress={choose} /></View>
            </View>
          )}
          {phase === 'error' && (
            <View>
              <Say size={28} style={{ letterSpacing: -0.4 }}>That didn’t work</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>{error}</Ui>
              <View style={{ marginTop: 24 }}><Primary label="Try another file" onPress={choose} /></View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const STEPS = [
  'Open the Health app and tap your photo in the top right.',
  'Tap “Export All Health Data”, then Export. It can take a minute.',
  'Choose “Save to Files” and save it.',
  'Come back here and choose export.zip.',
];

function Intro({ onChoose }: { onChoose: () => void }) {
  return (
    <View>
      <Label>Apple Health</Label>
      <Say size={30} style={{ marginTop: 8, letterSpacing: -0.5 }}>Learn from your history</Say>
      <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>If you’ve logged periods in the Health app, Monthlies can learn your usual rhythm from them. More cycles mean better predictions.</Ui>
      <View style={{ marginTop: 24, gap: 16 }}>
        {STEPS.map((s, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
              <Ui size={13} weight="600">{i + 1}</Ui>
            </View>
            <Ui size={16} style={{ flex: 1, marginTop: 3 }}>{s}</Ui>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 24, padding: 16, borderRadius: r.md, backgroundColor: c.sageSoft }}>
        <Ui size={14} color={c.ink}>The file is read on this phone. Only period days, spotting, discharge and cycle symptoms are kept. Everything else in it, like heart rate or steps, is skipped and never saved.</Ui>
      </View>
      <View style={{ marginTop: 24 }}><Primary label="Choose export.zip" onPress={onChoose} /></View>
    </View>
  );
}

function Reading({ pct }: { pct: number }) {
  return (
    <View accessibilityLiveRegion="polite">
      <Say size={28} style={{ letterSpacing: -0.4 }}>Reading your Health file…</Say>
      <View style={{ marginTop: 24, height: 8, borderRadius: 4, backgroundColor: c.line, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: 8, borderRadius: 4, backgroundColor: c.rose }} />
      </View>
      <Ui size={14} color={c.inkSoft} style={{ marginTop: 10 }} accessibilityLabel={`${pct} percent`}>{pct}%</Ui>
      <Ui size={15} color={c.inkSoft} style={{ marginTop: 18 }}>Big files can take a minute. Keep Monthlies open.</Ui>
    </View>
  );
}

function Fact({ big, small }: { big: string; small: string }) {
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line }}>
      <Say size={24}>{big}</Say>
      <Ui size={14} color={c.inkSoft} style={{ marginTop: 2 }}>{small}</Ui>
    </View>
  );
}

function Preview({ learned, onAdd, onCancel }: { learned: Learned; onAdd: () => void; onCancel: () => void }) {
  const { periods, from, to, cycle, periodDays, patterns } = learned;
  const sinceLast = to ? diffDays(todayISO(), to) : 0;
  const stale = !!to && sinceLast > (cycle?.high ?? 35) + 10;
  return (
    <View>
      <Label>Found in Apple Health</Label>
      <Say size={30} style={{ marginTop: 8, letterSpacing: -0.5 }}>Here’s what your history says</Say>
      <View style={{ marginTop: 14 }}>
        <Fact big={periods === 1 ? '1 period' : `${periods} periods`} small={from && to && from !== to ? `${month(from)} to ${month(to)}` : from ? month(from) : ''} />
        {cycle ? <Fact big={cycleRange(cycle)} small={`Your usual cycle, from ${cycle.n} cycles. About ${cycle.mean} days on average.`} /> : null}
        {periodDays ? <Fact big={`About ${periodDays} days`} small="How long your period usually lasts" /> : null}
      </View>
      {cycle && cycle.high - cycle.low >= 8 ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 12 }}>Your cycles vary quite a bit, which is common. Predictions will show a wider window.</Ui> : null}
      {patterns.length ? (
        <View style={{ marginTop: 20, padding: 16, borderRadius: r.md, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, gap: 8 }}>
          <Label>Patterns in your logs</Label>
          {patterns.map((p) => <Say key={p} size={17}>{p}</Say>)}
        </View>
      ) : null}
      {stale && to ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 14 }}>Your last period in Health started {formatLong(to)}. You can add newer ones in Monthlies.</Ui> : null}
      <View style={{ marginTop: 26 }}><Primary label="Add to Monthlies" onPress={onAdd} /></View>
      <Pressable accessibilityRole="button" onPress={onCancel} style={{ alignItems: 'center', paddingVertical: 14 }}>
        <Ui size={15} color={c.inkSoft}>Cancel</Ui>
      </Pressable>
    </View>
  );
}
