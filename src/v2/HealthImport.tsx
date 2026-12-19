import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { c, r } from './tokens';
import { Label, Say, Ui } from './type';
import { Primary } from './ui';
import { IconClose } from './icons';
import { useStore } from '../state/store';
import { pickFile } from '../util/pickFile';
import { HealthRecord, HealthSummary, Learned, learnFromHistory, readHealthExport, summarizeHealth } from '../import/appleHealth';
import { looksLikeShortcutText, parseShortcutText, SHORTCUT_MARK, SHORTCUT_NAME } from '../import/shortcutText';
import { applyHistory } from '../import/applyHistory';
import { isPdf, readCycleSummaryPdf } from '../import/healthPdf';
import { diffDays, formatLong, fromISO, todayISO } from '../engine/dates';

const ACCEPT = '.pdf,.zip,.xml,application/pdf,application/zip,application/x-zip-compressed,application/xml,text/xml';

type Phase = 'intro' | 'setup' | 'waiting' | 'paste' | 'file' | 'reading' | 'preview' | 'empty' | 'error';
export interface ImportOutcome { learned: Learned; added: number; days: number; lastStart: string | null }

const month = (s: string) => fromISO(s).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
export const cycleRange = (cy: NonNullable<Learned['cycle']>) => (cy.low === cy.high ? `${cy.low} days` : `${cy.low} to ${cy.high} days`);

const READY_KEY = 'sm:healthShortcut';
const shortcutReady = () => { try { return localStorage.getItem(READY_KEY) === '1'; } catch { return false; } };
const markReady = () => { try { localStorage.setItem(READY_KEY, '1'); } catch {} };

/** Bring period history in from Apple Health: through the "Monthlies Import" Shortcut, or an export file. */
export function HealthImport({ visible, onClose, onAdded }: { visible: boolean; onClose: () => void; onAdded?: (o: ImportOutcome) => void }) {
  const { data, importHistory } = useStore();
  const [phase, setPhase] = useState<Phase>('intro');
  const [pct, setPct] = useState(0);
  const [error, setError] = useState('');
  const [pasted, setPasted] = useState('');
  const [found, setFound] = useState<{ summary: HealthSummary; learned: Learned; fromPdf?: boolean } | null>(null);
  const run = useRef(0);

  // Start fresh each time the sheet opens (not on close, so it doesn't change while sliding away).
  useEffect(() => { if (visible) { setPhase(shortcutReady() ? 'intro' : 'file'); setFound(null); setPct(0); setPasted(''); } }, [visible]);
  const close = () => { run.current++; onClose(); };

  const showSummary = (summary: HealthSummary, fromPdf = false) => {
    if (!summary.starts.length) { setPhase('empty'); return; }
    setFound({ summary, learned: learnFromHistory(summary), fromPdf });
    setPhase('preview');
  };
  const show = (records: HealthRecord[], fromShortcut: boolean) => {
    const summary = summarizeHealth(records);
    if (fromShortcut && summary.starts.length) markReady();
    showSummary(summary);
  };

  // Opens the Shortcuts app; the shortcut reads Health and copies the period days.
  const runShortcut = () => {
    setPhase('waiting');
    window.location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT_NAME)}`;
  };

  const takeText = (text: string) => {
    if (!looksLikeShortcutText(text)) {
      setError('Your Health data isn’t on the clipboard yet. Tap Import from Health, let the shortcut finish, then come back and tap Paste.');
      setPhase('error'); return;
    }
    show(parseShortcutText(text), true);
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      takeText(text);
    } catch {
      setPhase('paste'); // clipboard not readable here: paste into a box instead
    }
  };

  // Called straight from the tap, so Safari opens the file picker.
  const choose = async () => {
    const file = await pickFile(ACCEPT);
    if (!file) return;
    const id = ++run.current;
    setPhase('reading'); setPct(0);
    try {
      if (await isPdf(file)) {
        setPct(30);
        const summary = await readCycleSummaryPdf(file);
        if (run.current !== id) return;
        showSummary(summary, true);
        return;
      }
      let shown = 0;
      const records = await readHealthExport(file, (f) => { const p = Math.floor(f * 100); if (p !== shown && run.current === id) { shown = p; setPct(p); } });
      if (run.current !== id) return;
      show(records, false);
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

  const fileLink = <TextLink label="Use the Health PDF instead" onPress={() => setPhase('file')} />;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 14 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} hitSlop={10} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <IconClose size={22} />
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 26, paddingBottom: 48, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          {phase === 'intro' && (
            <View>
              <Label>Apple Health</Label>
              <Say size={30} style={{ marginTop: 8, letterSpacing: -0.5 }}>Bring in your periods from Health</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>monthlies learns your usual rhythm from them. More cycles mean better predictions.</Ui>
              <View style={{ marginTop: 26 }}><Primary label="Import from Health" onPress={runShortcut} /></View>
              <Ui size={14} color={c.inkSoft} style={{ marginTop: 12, textAlign: 'center' }}>Opens your “{SHORTCUT_NAME}” shortcut, then come back here.</Ui>
              <TextLink label="Set up the shortcut again" onPress={() => setPhase('setup')} />
              {fileLink}
            </View>
          )}
          {phase === 'setup' && <Setup onDone={runShortcut} fileLink={fileLink} />}
          {phase === 'waiting' && (
            <View>
              <Say size={28} style={{ letterSpacing: -0.4 }}>Back from Health?</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>When the shortcut says it’s done, tap Paste. Your iPhone may ask to allow pasting.</Ui>
              <View style={{ marginTop: 24 }}><Primary label="Paste from Health" onPress={paste} /></View>
              <TextLink label="Run the shortcut again" onPress={runShortcut} />
            </View>
          )}
          {phase === 'paste' && (
            <View>
              <Say size={28} style={{ letterSpacing: -0.4 }}>Paste here</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>Touch and hold the box, then tap Paste.</Ui>
              <TextInput value={pasted} onChangeText={setPasted} multiline accessibilityLabel="Health data" placeholder="Paste here"
                style={{ marginTop: 16, minHeight: 120, borderWidth: 1, borderColor: c.line, borderRadius: r.sm, padding: 12, backgroundColor: c.surface, color: c.ink, fontSize: 14 }} />
              <View style={{ marginTop: 16 }}><Primary label="Continue" onPress={() => takeText(pasted)} /></View>
            </View>
          )}
          {phase === 'file' && <FileIntro onChoose={choose} onShortcut={() => setPhase('setup')} />}
          {phase === 'reading' && <Reading pct={pct} />}
          {phase === 'preview' && found && <Preview learned={found.learned} fromPdf={found.fromPdf} onAdd={add} onCancel={close} />}
          {phase === 'empty' && (
            <View>
              <Say size={28} style={{ letterSpacing: -0.4 }}>No periods found</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>This file has no period days in it. The quickest fix: export the Cycle Summary PDF from Health → Cycle Tracking and choose that instead.</Ui>
              <View style={{ marginTop: 24 }}><Primary label="Try again" onPress={() => setPhase('file')} /></View>
            </View>
          )}
          {phase === 'error' && (
            <View>
              <Say size={28} style={{ letterSpacing: -0.4 }}>That didn’t work</Say>
              <Ui size={16} color={c.inkSoft} style={{ marginTop: 10 }}>{error}</Ui>
              <View style={{ marginTop: 24 }}><Primary label="Try again" onPress={() => setPhase('file')} /></View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ alignItems: 'center', paddingVertical: 12 }}>
      <Ui size={15} color={c.rose} weight="500">{label}</Ui>
    </Pressable>
  );
}

function Steps({ steps }: { steps: React.ReactNode[] }) {
  return (
    <View style={{ marginTop: 20, gap: 14 }}>
      {steps.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Ui size={13} weight="600">{i + 1}</Ui>
          </View>
          <Ui size={15} style={{ flex: 1, marginTop: 4 }}>{s}</Ui>
        </View>
      ))}
    </View>
  );
}

const B = ({ children }: { children: React.ReactNode }) => <Ui size={15} weight="600">{children}</Ui>;

/** One-time: build the shortcut that reads periods from Health (a website can't read Health itself). */
function Setup({ onDone, fileLink }: { onDone: () => void; fileLink: React.ReactNode }) {
  return (
    <View>
      <Label>One-time setup · about 3 minutes</Label>
      <Say size={28} style={{ marginTop: 8, letterSpacing: -0.4 }}>Make a shortcut that reads Health</Say>
      <Ui size={15} color={c.inkSoft} style={{ marginTop: 10 }}>Websites can’t read Apple Health directly, so a small shortcut does it for monthlies. After this, importing is one tap.</Ui>
      <Steps steps={[
        <>Open the <B>Shortcuts</B> app, tap <B>+</B>, and name the shortcut <B>{SHORTCUT_NAME}</B>.</>,
        <>Add <B>Find Health Samples</B>. Set Type to <B>Menstruation</B>. Sort by <B>Start Date</B>, <B>Oldest First</B>.</>,
        <>Add <B>Repeat with Each</B>.</>,
        <>Inside it, add <B>Text</B>. Insert <B>Repeat Item</B>, tap it, choose <B>Start Date</B> and set Date Format to <B>Custom: yyyy-MM-dd</B>. Type <B>|</B>, then insert <B>Repeat Item</B> again and choose <B>Value</B>.</>,
        <>After <B>End Repeat</B>, add <B>Combine Text</B> with <B>Repeat Results</B>, separated by <B>New Lines</B>.</>,
        <>Add <B>Text</B>: type <B>{SHORTCUT_MARK}</B>, a new line, then insert <B>Combined Text</B>.</>,
        <>Add <B>Copy to Clipboard</B>. Done.</>,
      ]} />
      <View style={{ marginTop: 20, padding: 16, borderRadius: r.md, backgroundColor: c.sageSoft }}>
        <Ui size={14}>The first time it runs, your iPhone asks to let the shortcut read Health. It only copies your period days, nothing else.</Ui>
      </View>
      <View style={{ marginTop: 22 }}><Primary label="I’ve made it — import now" onPress={onDone} /></View>
      {fileLink}
    </View>
  );
}

const PDF_STEPS = [
  'Open the Health app, tap Browse, then Cycle Tracking.',
  'Scroll down and tap Export PDF. Pick the longest time range.',
  'Tap the share button, then Save to Files.',
  'Come back here and choose that PDF.',
];

/** The main way in: the Cycle Summary PDF (fast), or a full export.zip (also brings symptoms). */
function FileIntro({ onChoose, onShortcut }: { onChoose: () => void; onShortcut: () => void }) {
  return (
    <View>
      <Label>Apple Health · about 1 minute</Label>
      <Say size={30} style={{ marginTop: 8, letterSpacing: -0.5 }}>Bring in your periods from Health</Say>
      <Ui size={15} color={c.inkSoft} style={{ marginTop: 10 }}>Use the Cycle Summary PDF that Health makes for you. More cycles mean better predictions.</Ui>
      <Steps steps={PDF_STEPS} />
      <View style={{ marginTop: 22 }}><Primary label="Choose PDF or export file" onPress={onChoose} /></View>
      <View style={{ marginTop: 18, padding: 16, borderRadius: r.md, backgroundColor: c.sageSoft }}>
        <Ui size={14} color={c.ink}>Read on this phone only. From the PDF, monthlies keeps just your period start dates and lengths. Your name and date of birth on it are not saved.</Ui>
      </View>
      <Ui size={14} color={c.inkSoft} style={{ marginTop: 14 }}>Already have a full Health export (export.zip)? Choose it with the same button. It also brings in symptoms and flow.</Ui>
      <TextLink label="Use a Shortcut instead" onPress={onShortcut} />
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
      <Ui size={15} color={c.inkSoft} style={{ marginTop: 18 }}>A full Health export can take a minute. Keep monthlies open.</Ui>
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

function Preview({ learned, fromPdf, onAdd, onCancel }: { learned: Learned; fromPdf?: boolean; onAdd: () => void; onCancel: () => void }) {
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
      {fromPdf ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 14 }}>The PDF has start dates and lengths, not flow for each day. You can log flow in monthlies from now on.</Ui> : null}
      {stale && to ? <Ui size={14} color={c.inkSoft} style={{ marginTop: 14 }}>Your last period in Health started {formatLong(to)}. You can add newer ones in monthlies.</Ui> : null}
      <View style={{ marginTop: 26 }}><Primary label="Add to monthlies" onPress={onAdd} /></View>
      <Pressable accessibilityRole="button" onPress={onCancel} style={{ alignItems: 'center', paddingVertical: 14 }}>
        <Ui size={15} color={c.inkSoft}>Cancel</Ui>
      </Pressable>
    </View>
  );
}
