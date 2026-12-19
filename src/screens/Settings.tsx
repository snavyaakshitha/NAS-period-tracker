import React, { useState } from 'react';
import { Alert, Platform, TextInput, View } from 'react-native';
import { colors, radius } from '../theme';
import { H, T } from '../state/ui';
import { Btn, Card, Notice, Pill, Row, Stepper, Toggle } from '../components/ui';
import { hashPin, useStore } from '../state/store';
import { exportJSON } from '../engine/insights';
import { shareText } from '../util/share';
import { syncNotifications } from '../util/notify';
import { todayISO } from '../engine/dates';
import { EmailForm } from '../v2/EmailForm';
import { confirmWeb } from '../util/pwa';
import { useCloud } from '../cloud/CloudProvider';
import { HealthImport, ImportOutcome } from '../v2/HealthImport';
import { canPickFiles } from '../util/pickFile';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
function importMessage(o: ImportOutcome): string {
  const parts = [o.added ? plural(o.added, 'period', 'periods') : '', o.days ? plural(o.days, 'day of logs', 'days of logs') : ''].filter(Boolean);
  return parts.length ? `Added ${parts.join(' and ')} from Apple Health.` : 'Everything in that file was already in Monthlies.';
}

export function Settings() {
  const { data, update, wipe } = useStore();
  const cloud = useCloud();
  const s = data.settings;
  const set = (patch: Partial<typeof s>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  const [pin, setPin] = useState('');
  const [decoy, setDecoy] = useState('');
  const [msg, setMsg] = useState('');
  const [healthOpen, setHealthOpen] = useState(false);
  const [healthMsg, setHealthMsg] = useState('');

  const applyNotif = async (next: Partial<typeof s>) => {
    const merged = { ...data, settings: { ...s, ...next } };
    set(next);
    const r = await syncNotifications(merged, todayISO());
    setMsg(r === 'denied' ? 'Notifications are blocked in your device settings.' : r === 'unsupported' ? 'Notifications work in the phone app. They are not available in the browser.' : next.notifications ? 'Reminders scheduled for the next 4 weeks.' : '');
  };

  const confirmWipe = async () => {
    const run = async () => {
      try { if (cloud.signedIn) { await cloud.deleteAccount(); } } catch { setMsg('Could not delete the cloud copy. Check your connection and try again.'); return; }
      const ok = await wipe();
      setMsg(ok ? (cloud.signedIn ? 'Deleted from this phone and from your cloud backup.' : 'Deleted. We checked: nothing is left on this device.') : 'Something could not be deleted.');
    };
    const msg = cloud.signedIn ? 'All logs and settings on this phone and in your cloud backup will be erased, and your backup account closed. This cannot be undone.' : 'All logs and settings on this device will be erased. This cannot be undone.';
    if (Platform.OS === 'web') { if (confirmWeb('Delete everything?\n\n' + msg)) run(); return; }
    Alert.alert('Delete everything?', msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: run }]);
  };

  const hrs = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`;

  return (
    <View>
      <Card>
        <H size={18}>Your name</H>
        <T size={13} color={colors.cocoaSoft}>Optional. Used only for the greeting on Home.</T>
        <TextInput accessibilityLabel="Your name" value={s.name ?? ''} onChangeText={(name) => set({ name: name.slice(0, 30) })} placeholder="Name" placeholderTextColor={colors.cocoaSoft} autoCapitalize="words"
          style={{ marginTop: 8, height: 46, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.85)', fontSize: 16, color: colors.cocoa }} />
      </Card>

      <Card>
        <H size={18}>Notifications</H>
        <Toggle label="Phase-aware check-ins" hint="A gentle note on key days, like when your phase changes." value={s.notifications} onChange={(v) => applyNotif({ notifications: v })} />
        <Toggle label="Neutral text" hint="Shows 'Daily check-in' so nothing private appears on a lock screen." value={s.neutralNotifications} onChange={(v) => applyNotif({ neutralNotifications: v })} />
        <T size={14} weight="bold" style={{ marginTop: 8 }}>Send around {hrs(s.notifyHour)}</T>
        <View style={{ marginTop: 6 }}><Stepper value={s.notifyHour} onChange={(v) => applyNotif({ notifyHour: v })} min={0} max={23} unit="h" /></View>
        <T size={14} weight="bold" style={{ marginTop: 14 }}>Quiet hours: {hrs(s.quietStart)} to {hrs(s.quietEnd)}</T>
        <Row gap={14}>
          <View style={{ marginTop: 6 }}><Stepper value={s.quietStart} onChange={(v) => applyNotif({ quietStart: v })} min={0} max={23} unit="h start" /></View>
          <View style={{ marginTop: 6 }}><Stepper value={s.quietEnd} onChange={(v) => applyNotif({ quietEnd: v })} min={0} max={23} unit="h end" /></View>
        </Row>
        {msg ? <Notice>{msg}</Notice> : null}
      </Card>

      <Card>
        <H size={18}>Discretion and lock</H>
        <Toggle label="Discreet name in the app" hint="Header shows 'Daily Notes'." value={s.discreetName} onChange={(v) => set({ discreetName: v })} />
        <T size={13} color={colors.cocoaSoft}>Neutral launcher icon: set during the app build (see the README). Notifications never show cycle details unless you switch neutral text off.</T>
        <T size={14} weight="bold" style={{ marginTop: 14 }}>App lock PIN (4 to 8 digits)</T>
        <PinInput value={pin} onChange={setPin} label="PIN" />
        <T size={14} weight="bold" style={{ marginTop: 10 }}>Decoy PIN (optional)</T>
        <T size={13} color={colors.cocoaSoft}>Opens a separate, empty-looking profile. Useful on a shared device.</T>
        <PinInput value={decoy} onChange={setDecoy} label="Decoy PIN" />
        <View style={{ marginTop: 10, flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Btn small label={s.lockEnabled ? 'Update lock' : 'Turn on lock'} disabled={!/^\d{4,8}$/.test(pin) || (!!decoy && (!/^\d{4,8}$/.test(decoy) || decoy === pin))} onPress={() => { set({ lockEnabled: true, pinHash: hashPin(pin), decoyPinHash: decoy ? hashPin(decoy) : null }); setPin(''); setDecoy(''); setMsg('Lock is on. The app will ask for your PIN when opened.'); }} />
          {s.lockEnabled ? <Btn small kind="ghost" label="Turn off lock" onPress={() => { set({ lockEnabled: false, pinHash: null, decoyPinHash: null, biometric: false }); setMsg('Lock is off.'); }} /> : null}
        </View>
        {s.lockEnabled ? <Toggle label="Use Face ID / fingerprint" value={s.biometric} onChange={(v) => set({ biometric: v })} /> : null}
        <T size={12} color={colors.cocoaSoft} style={{ marginTop: 8 }}>The lock hides the app. Data on your device is not encrypted by this app, so also use your phone's own passcode.</T>
      </Card>

      <Card>
        <H size={18}>Accessibility</H>
        <T size={14} weight="bold">Text size</T>
        <Row>{[1, 1.15, 1.3, 1.5].map((v) => <Pill key={v} label={v === 1 ? 'Normal' : `${Math.round(v * 100)}%`} selected={s.textScale === v} onPress={() => set({ textScale: v })} />)}</Row>
        <Toggle label="Reduce motion" hint="Stops the gentle breathing and drifting motion." value={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
        <Toggle label="Plain-language mode" hint="Shorter explanations everywhere." value={s.plainLanguage} onChange={(v) => set({ plainLanguage: v })} />
      </Card>

      <Card>
        <H size={18}>About you</H>
        <T size={14} color={colors.cocoaSoft}>Optional. Only changes wording.</T>
        <TextInput accessibilityLabel="Words you like for yourself" placeholder="Words you like for yourself (optional)" placeholderTextColor={colors.cocoaSoft} value={s.gender} onChangeText={(gender) => set({ gender })}
          style={{ borderWidth: 2, borderColor: colors.oat, borderRadius: radius.md, padding: 12, fontSize: 16, marginTop: 8, color: colors.cocoa, backgroundColor: colors.cream }} />
        <T size={14} weight="bold" style={{ marginTop: 14 }}>Cycle settings</T>
        <T size={13} color={colors.cocoaSoft}>Typical cycle length (used until you have enough logs)</T>
        <View style={{ marginTop: 6 }}><Stepper value={data.profile.typicalCycle ?? 28} onChange={(n) => update((d) => ({ ...d, profile: { ...d.profile, typicalCycle: n } }))} min={21} max={45} unit="days" /></View>
        <Toggle label="My cycles are irregular" hint="Widens prediction windows." value={data.profile.irregular} onChange={(v) => update((d) => ({ ...d, profile: { ...d.profile, irregular: v } }))} />
        <T size={13} weight="bold" style={{ marginTop: 8 }}>Condition presets</T>
        <Row>{[['pcos', 'PCOS'], ['endo', 'Endometriosis'], ['peri', 'Perimenopause'], ['postpartum', 'Postpartum']].map(([id, l]) => (
          <Pill key={id} label={l} selected={s.conditions.includes(id)} onPress={() => set({ conditions: s.conditions.includes(id) ? s.conditions.filter((c) => c !== id) : [...s.conditions, id] })} />
        ))}</Row>
      </Card>

      {canPickFiles ? (
        <Card>
          <H size={18}>Apple Health</H>
          <T size={14} color={colors.cocoaSoft}>Bring in the periods you logged in the Health app. Monthlies learns your usual cycle from them.</T>
          <View style={{ marginTop: 10, flexDirection: 'row' }}><Btn small label="Import from Apple Health" onPress={() => { setHealthMsg(''); setHealthOpen(true); }} /></View>
          {healthMsg ? <Notice>{healthMsg}</Notice> : null}
          <HealthImport visible={healthOpen} onClose={() => setHealthOpen(false)} onAdded={(o) => setHealthMsg(importMessage(o))} />
        </Card>
      ) : null}

      <Card>
        <H size={18}>Backup</H>
        {!cloud.configured ? (
          <T size={14} color={colors.cocoaSoft} style={{ marginTop: 4 }}>Cloud backup is not set up in this build yet.</T>
        ) : cloud.signedIn ? (
          <View>
            <T size={15} style={{ marginTop: 4 }}>Backed up to your account{cloud.email ? ` (${cloud.email})` : ''}. If you delete the app, sign in again and everything comes back.</T>
            <T size={13} color={colors.cocoaSoft} style={{ marginTop: 4 }}>{cloud.state === 'syncing' ? 'Saving…' : cloud.state === 'error' ? `Not saved yet: ${cloud.error}` : cloud.lastSynced ? `Last saved ${new Date(cloud.lastSynced).toLocaleTimeString()}` : ''}</T>
            <View style={{ marginTop: 10 }}><Btn small kind="ghost" label="Sign out" onPress={() => cloud.signOut()} /></View>
          </View>
        ) : (
          <View>
            <T size={15} style={{ marginTop: 4 }}>Sign in so your data comes back if you delete the app or change phones.</T>
            {Platform.OS !== 'web' ? <View style={{ marginTop: 10 }}><Btn small label="Continue with Apple" onPress={() => cloud.signIn()} /></View> : null}
            <View style={{ marginTop: 12 }}><T size={13} color={colors.cocoaSoft} style={{ marginBottom: 6 }}>{Platform.OS === 'web' ? 'Sign in with email:' : 'Or use email:'}</T><EmailForm /></View>
            {cloud.error ? <Notice>{cloud.error}</Notice> : null}
          </View>
        )}
      </Card>

      <Card>
        <H size={18}>Your data</H>
        <T size={14} color={colors.cocoaSoft}>Your data is saved on this phone, and to your private backup if you sign in. No ads, no analytics, never sold or shared.</T>
        <View style={{ marginTop: 10, flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Btn small kind="matcha" label="Export my data (JSON)" onPress={() => shareText('my-cycle-data.json', exportJSON(data), 'My data')} />
          <Btn small kind="danger" label="Delete all my data" onPress={confirmWipe} />
        </View>
      </Card>

      <Card tint={colors.cream}>
        <H size={18}>About this app</H>
        <T size={14}>Free forever. Made for cycle awareness and education. It does not diagnose, treat or prevent any condition, and it is not contraception or fertility treatment. Predictions are ranges. If something worries you, please see a clinician.</T>
      </Card>
    </View>
  );
}

function PinInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <TextInput accessibilityLabel={label} value={value} onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, 8))} secureTextEntry keyboardType="number-pad" placeholder="••••" placeholderTextColor={colors.cocoaSoft}
    style={{ borderWidth: 2, borderColor: colors.oat, borderRadius: radius.md, padding: 12, fontSize: 18, marginTop: 6, color: colors.cocoa, backgroundColor: colors.cream, maxWidth: 200 }} />;
}
