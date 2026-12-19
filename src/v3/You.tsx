import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { c, r } from './tokens';
import { Title, Ui } from './type';
import { Chip, Glass, Header, ListRow, Primary, Secondary, SectionTitle, Stepper, Toggle } from './ui';
import {
  IconBell, IconCalendar, IconCloud, IconCycle, IconHeart, IconInfo, IconLock, IconShare, IconStar, IconStarFill, IconStethoscope, IconText, IconYou, SymptomIcon,
} from './icons';
import { EmailForm, fieldStyle } from './EmailForm';
import { hashPin, useStore } from '../state/store';
import { useCloud } from '../cloud/CloudProvider';
import { exportJSON } from '../engine/insights';
import { addDays, diffDays, formatLong, todayISO } from '../engine/dates';
import { shareText } from '../util/share';
import { syncNotifications } from '../util/notify';
import { confirmWeb } from '../util/pwa';
import { canPickFiles } from '../util/pickFile';
import { HealthImport, ImportOutcome } from '../v2/HealthImport';
import { DEFAULT_FAVOURITES, GROUPS, LIBRARY } from '../content/library';

type Go = (route: string) => void;
export type YouSection = 'profile' | 'cycle' | 'history' | 'favourites' | 'reminders' | 'privacy' | 'backup' | 'health' | 'data' | 'access' | 'about';

const TITLE: Record<YouSection, string> = {
  profile: 'Profile', cycle: 'Cycle settings', history: 'Period history', favourites: 'Favourite symptoms', reminders: 'Reminders',
  privacy: 'Privacy & app lock', backup: 'Backup', health: 'Apple Health', data: 'Your data', access: 'Text & display', about: 'About monthlies',
};
const COND: [string, string][] = [['pcos', 'PCOS'], ['endo', 'Endometriosis'], ['peri', 'Perimenopause'], ['postpartum', 'Recently pregnant']];

const ask = (title: string, msg: string, yes: string, run: () => void) => {
  if (Platform.OS === 'web') { if (confirmWeb(`${title}\n\n${msg}`)) run(); return; }
  Alert.alert(title, msg, [{ text: 'Cancel', style: 'cancel' }, { text: yes, style: 'destructive', onPress: run }]);
};

/** The You tab: who you are, your settings and your data, as a list of short screens. */
export function You({ go }: { go: Go }) {
  const { data } = useStore();
  const cloud = useCloud();
  const s = data.settings;
  const n = data.profile.periodStarts.length;
  const name = s.name.trim();
  const backup = !cloud.configured ? 'Not available in this build' : cloud.signedIn ? (cloud.state === 'error' ? 'Not saved yet, tap to check' : 'On, saved privately') : 'Off: sign in to keep your data safe';
  const groups: { title: string; rows: { id: string; title: string; sub?: string; icon: React.ReactNode; tone?: string }[] }[] = [
    { title: 'You and your cycle', rows: [
      { id: 'you:profile', title: 'Profile', sub: name || 'Add your name', icon: <IconYou size={20} /> },
      { id: 'you:cycle', title: 'Cycle settings', sub: `${data.profile.typicalCycle ? data.profile.typicalCycle + '-day cycle' : 'Learning from your logs'} · ${data.profile.typicalPeriod}-day period`, icon: <IconCycle size={20} /> },
      { id: 'you:history', title: 'Period history', sub: n ? `${n} period${n === 1 ? '' : 's'} logged` : 'None yet', icon: <IconCalendar size={20} /> },
      { id: 'you:favourites', title: 'Favourite symptoms', sub: 'Shown first in Log Today', icon: <IconStar size={20} /> },
      { id: 'you:reminders', title: 'Reminders', sub: s.notifications ? 'On' : 'Off', icon: <IconBell size={20} /> },
    ] },
    { title: 'Health records', rows: [
      { id: 'doctor', title: 'Doctor summary', sub: 'A one-page summary to share or print', icon: <IconStethoscope size={20} color={c.matchaDeep} />, tone: c.matchaDeep },
      ...(canPickFiles ? [{ id: 'you:health', title: 'Import from Apple Health', sub: 'Bring in past periods', icon: <IconHeart size={20} color={c.matchaDeep} />, tone: c.matchaDeep }] : []),
    ] },
    { title: 'Privacy and data', rows: [
      { id: 'you:backup', title: 'Backup', sub: backup, icon: <IconCloud size={20} /> },
      { id: 'you:privacy', title: 'Privacy & app lock', sub: s.lockEnabled ? 'Lock on' : 'Lock off', icon: <IconLock size={20} /> },
      { id: 'you:data', title: 'Export or delete', sub: 'Your data, your choice', icon: <IconShare size={20} /> },
    ] },
    { title: 'App', rows: [
      { id: 'you:access', title: 'Text & display', icon: <IconText size={20} /> },
      { id: 'you:about', title: 'About & disclaimer', icon: <IconInfo size={20} /> },
    ] },
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Header title="You" />
      <Glass strong onPress={() => go('you:profile')} label="Edit profile" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.berry, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: c.matchaSoft }}>
          <Title size={26} color="#fff">{(name[0] ?? 'm').toLowerCase()}</Title>
        </View>
        <View style={{ flex: 1 }}>
          <Title size={22}>{name || 'Hello'}</Title>
          <Ui size={13} color={c.inkSoft}>{cloud.signedIn ? 'Backed up privately' : 'Saved on this device only'}</Ui>
        </View>
      </Glass>
      {groups.map((g) => (
        <View key={g.title}>
          <Ui size={13} weight="600" color={c.inkSoft} style={{ marginTop: 20, marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.6 }}>{g.title}</Ui>
          <Glass style={{ overflow: 'hidden', padding: 0 }}>
            {g.rows.map((row, i) => <ListRow key={row.id} icon={row.icon} title={row.title} sub={row.sub} tone={row.tone} last={i === g.rows.length - 1} onPress={() => go(row.id)} />)}
          </Glass>
        </View>
      ))}
      <Ui size={12} color={c.inkSoft} center style={{ marginTop: 22 }}>monthlies · free, private, no ads. Not contraception or medical advice.</Ui>
    </ScrollView>
  );
}

/** One settings screen. */
export function YouScreen({ id, go, onBack }: { id: YouSection; go: Go; onBack: () => void }) {
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Header title={TITLE[id] ?? 'You'} onBack={onBack} />
      {id === 'profile' && <Profile />}
      {id === 'cycle' && <CycleSettings />}
      {id === 'history' && <History go={go} />}
      {id === 'favourites' && <Favourites />}
      {id === 'reminders' && <Reminders />}
      {id === 'privacy' && <Privacy />}
      {id === 'backup' && <Backup />}
      {id === 'health' && <Health />}
      {id === 'data' && <DataScreen />}
      {id === 'access' && <Access />}
      {id === 'about' && <About />}
    </ScrollView>
  );
}

function useSettings() {
  const st = useStore();
  const set = (patch: Partial<typeof st.data.settings>) => st.update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  return { ...st, s: st.data.settings, set };
}
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => <Glass style={[{ padding: 16, marginBottom: 12 }, style]}>{children}</Glass>;
const Label = ({ children, hint }: { children: React.ReactNode; hint?: string }) => (
  <View style={{ marginBottom: 8 }}>
    <Ui size={15} weight="700">{children}</Ui>
    {hint ? <Ui size={13} color={c.inkSoft}>{hint}</Ui> : null}
  </View>
);
const Msg = ({ text }: { text: string }) => (text ? <Ui size={14} color={c.matchaDeep} style={{ marginTop: 10 }}>{text}</Ui> : null);

function Profile() {
  const { s, set } = useSettings();
  return (
    <>
      <Card>
        <Label hint="Optional. Used for the greeting on Home.">Your name</Label>
        <TextInput accessibilityLabel="Your name" value={s.name} onChangeText={(name) => set({ name: name.slice(0, 30) })} placeholder="Name" placeholderTextColor={c.inkFaint} autoCapitalize="words" style={fieldStyle} />
      </Card>
      <Card>
        <Label hint="Optional. Any words you like for yourself. Only changes wording.">About you</Label>
        <TextInput accessibilityLabel="Words you like for yourself" value={s.gender} onChangeText={(gender) => set({ gender: gender.slice(0, 40) })} placeholder="e.g. woman, non-binary" placeholderTextColor={c.inkFaint} style={fieldStyle} />
      </Card>
    </>
  );
}

function CycleSettings() {
  const { data, update, s, set } = useSettings();
  const p = data.profile;
  const setP = (patch: Partial<typeof p>) => update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  return (
    <>
      <Card>
        <Label hint="Used until you’ve logged enough periods. After that, your own history takes over.">Usual cycle length</Label>
        <Stepper label="cycle length" value={p.typicalCycle ?? 28} onChange={(n) => setP({ typicalCycle: n })} min={21} max={45} unit="days" />
        <View style={{ marginTop: 10 }}><Chip label="I don’t know" selected={p.typicalCycle == null} onPress={() => setP({ typicalCycle: p.typicalCycle == null ? 28 : null })} /></View>
      </Card>
      <Card>
        <Label>Usual period length</Label>
        <Stepper label="period length" value={p.typicalPeriod} onChange={(n) => setP({ typicalPeriod: n })} min={2} max={10} unit="days" />
      </Card>
      <Card>
        <Toggle label="My cycles are irregular" hint="Widens the prediction windows so they’re more honest." value={p.irregular} onChange={(v) => setP({ irregular: v })} />
      </Card>
      <Card>
        <Label hint="Optional. Makes predictions more careful and adds notes.">Anything that affects your cycle?</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {COND.map(([id, l]) => <Chip key={id} label={l} selected={s.conditions.includes(id)} tone={c.matchaDeep} onPress={() => set({ conditions: s.conditions.includes(id) ? s.conditions.filter((x) => x !== id) : [...s.conditions, id] })} />)}
        </View>
      </Card>
    </>
  );
}

function History({ go }: { go: Go }) {
  const { data, markPeriodStart, removePeriodStart } = useStore();
  const starts: string[] = [...data.profile.periodStarts].sort().reverse();
  const [ago, setAgo] = useState(0);
  const [msg, setMsg] = useState('');
  const today = todayISO();
  const pick = addDays(today, -ago);
  return (
    <>
      <Card>
        <Label hint="Tap a day in the Calendar to edit flow and symptoms.">Add a period start</Label>
        <Stepper label="days ago" value={ago} onChange={setAgo} min={0} max={365} unit="days ago" />
        <Ui size={14} color={c.inkSoft} style={{ marginTop: 8 }}>{formatLong(pick)}</Ui>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <Secondary label="Add this date" onPress={() => { if (starts.includes(pick)) { setMsg('That date is already in your history.'); return; } markPeriodStart(pick); setMsg(`Added ${formatLong(pick)}.`); }} />
          <Secondary label="Open Calendar" tone={c.matchaDeep} onPress={() => go('calendar')} />
        </View>
        <Msg text={msg} />
      </Card>
      {starts.length ? (
        <Glass style={{ overflow: 'hidden', padding: 0 }}>
          {starts.map((d, i) => {
            const newer = starts[i - 1];
            const len = newer ? diffDays(newer, d) : null;
            return (
              <View key={d} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: i === starts.length - 1 ? 0 : 1, borderBottomColor: c.line }}>
                <View style={{ flex: 1 }}>
                  <Ui size={15} weight="600">{formatLong(d)}</Ui>
                  <Ui size={13} color={c.inkSoft}>{len ? `${len}-day cycle` : 'Current cycle'}</Ui>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${formatLong(d)}`} hitSlop={8} onPress={() => ask('Remove this period?', `${formatLong(d)} will be removed from your history. Your daily logs stay.`, 'Remove', () => removePeriodStart(d))}
                  style={{ minHeight: 40, paddingHorizontal: 12, justifyContent: 'center', borderRadius: r.pill, borderWidth: 1, borderColor: c.line }}>
                  <Ui size={13} weight="600" color={c.pinkDeep}>Remove</Ui>
                </Pressable>
              </View>
            );
          })}
        </Glass>
      ) : <Ui size={14} color={c.inkSoft}>No periods logged yet.</Ui>}
    </>
  );
}

function Favourites() {
  const { s, set } = useSettings();
  const fav = s.favSymptoms ?? DEFAULT_FAVOURITES;
  const toggle = (id: string) => set({ favSymptoms: fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id] });
  const all = [...LIBRARY, ...s.customSymptoms.map((x) => ({ ...x, group: 'other' as const, icon: 'custom' }))];
  return (
    <>
      <Ui size={14} color={c.inkSoft} style={{ marginBottom: 12 }}>Starred symptoms appear first in Log Today. {fav.length} starred.</Ui>
      {GROUPS.map((g) => {
        const items = all.filter((x) => x.group === g.id);
        if (!items.length) return null;
        return (
          <View key={g.id} style={{ marginBottom: 12 }}>
            <Ui size={13} weight="600" color={c.inkSoft} style={{ marginBottom: 6, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.6 }}>{g.label}</Ui>
            <Glass style={{ overflow: 'hidden', padding: 0 }}>
              {items.map((x, i) => {
                const on = fav.includes(x.id);
                return (
                  <Pressable key={x.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={x.label} onPress={() => toggle(x.id)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 50, borderBottomWidth: i === items.length - 1 ? 0 : 1, borderBottomColor: c.line }}>
                    <SymptomIcon id={x.icon ?? x.id} size={22} />
                    <Ui size={15} style={{ flex: 1 }}>{x.label}</Ui>
                    {on ? <IconStarFill size={22} color={c.gold} /> : <IconStar size={22} color={c.inkFaint} />}
                  </Pressable>
                );
              })}
            </Glass>
          </View>
        );
      })}
      <Secondary label="Reset to the defaults" onPress={() => set({ favSymptoms: null })} />
    </>
  );
}

const hrs = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`;
function Reminders() {
  const { data, s, set } = useSettings();
  const [msg, setMsg] = useState('');
  const apply = async (next: Partial<typeof s>) => {
    set(next);
    const r = await syncNotifications({ ...data, settings: { ...s, ...next } }, todayISO());
    setMsg(r === 'denied' ? 'Notifications are blocked in your phone’s settings.' : r === 'unsupported' ? 'Reminders need the App Store version of monthlies. The web app can’t send them yet, so your choice is saved for later.' : next.notifications ? 'Reminders are set for the next 4 weeks.' : '');
  };
  return (
    <>
      <Card>
        <Toggle label="Gentle reminders" hint="A note on key days, like when your period may start or your phase changes." value={s.notifications} onChange={(v) => apply({ notifications: v })} />
        <Toggle label="Keep them private" hint="Says only “Daily check-in”, so nothing shows on your lock screen." value={s.neutralNotifications} onChange={(v) => apply({ neutralNotifications: v })} />
        <Msg text={msg} />
      </Card>
      <Card>
        <Label>Send around {hrs(s.notifyHour)}</Label>
        <Stepper label="reminder hour" value={s.notifyHour} onChange={(v) => apply({ notifyHour: v })} min={0} max={23} unit="h" />
        <View style={{ height: 14 }} />
        <Label hint="No reminders between these hours.">Quiet hours: {hrs(s.quietStart)} to {hrs(s.quietEnd)}</Label>
        <View style={{ gap: 10 }}>
          <Stepper label="quiet start" value={s.quietStart} onChange={(v) => apply({ quietStart: v })} min={0} max={23} unit="h start" />
          <Stepper label="quiet end" value={s.quietEnd} onChange={(v) => apply({ quietEnd: v })} min={0} max={23} unit="h end" />
        </View>
      </Card>
    </>
  );
}

function Privacy() {
  const { s, set } = useSettings();
  const [pin, setPin] = useState('');
  const [decoy, setDecoy] = useState('');
  const [msg, setMsg] = useState('');
  const ok = /^\d{4,8}$/.test(pin) && (!decoy || (/^\d{4,8}$/.test(decoy) && decoy !== pin));
  const pinStyle = (v: string) => ({ ...fieldStyle, maxWidth: 200, letterSpacing: v ? 4 : 0 });
  return (
    <>
      <Card>
        <Toggle label="Discreet name" hint="Home shows “daily notes” instead of monthlies." value={s.discreetName} onChange={(v) => set({ discreetName: v })} />
      </Card>
      <Card>
        <Label hint="Asks for a PIN each time you open monthlies.">App lock {s.lockEnabled ? '(on)' : ''}</Label>
        <TextInput accessibilityLabel="PIN" value={pin} onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 8))} secureTextEntry keyboardType="number-pad" placeholder="4–8 digit PIN" placeholderTextColor={c.inkFaint} style={pinStyle(pin)} />
        <Ui size={14} weight="600" style={{ marginTop: 12 }}>Decoy PIN (optional)</Ui>
        <Ui size={13} color={c.inkSoft} style={{ marginBottom: 6 }}>Opens an empty-looking app instead, for a shared phone.</Ui>
        <TextInput accessibilityLabel="Decoy PIN" value={decoy} onChangeText={(v) => setDecoy(v.replace(/\D/g, '').slice(0, 8))} secureTextEntry keyboardType="number-pad" placeholder="Different PIN" placeholderTextColor={c.inkFaint} style={pinStyle(decoy)} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <Primary label={s.lockEnabled ? 'Update lock' : 'Turn on lock'} disabled={!ok} onPress={() => { set({ lockEnabled: true, pinHash: hashPin(pin), decoyPinHash: decoy ? hashPin(decoy) : null }); setPin(''); setDecoy(''); setMsg('Lock is on. monthlies will ask for your PIN when it opens.'); }} />
          {s.lockEnabled ? <Secondary label="Turn off lock" onPress={() => { set({ lockEnabled: false, pinHash: null, decoyPinHash: null, biometric: false }); setMsg('Lock is off.'); }} /> : null}
        </View>
        {s.lockEnabled && Platform.OS !== 'web' ? <Toggle label="Use Face ID" value={s.biometric} onChange={(v) => set({ biometric: v })} /> : null}
        <Msg text={msg} />
        <Ui size={12} color={c.inkSoft} style={{ marginTop: 10 }}>The lock hides the app. It doesn’t encrypt your data, so keep your phone’s own passcode on too.</Ui>
      </Card>
      <Card>
        <Label>What we never do</Label>
        <Ui size={14}>No ads, no analytics, no selling or sharing. Your logs stay on this phone and, if you sign in, in your own private backup.</Ui>
      </Card>
    </>
  );
}

function Backup() {
  const cloud = useCloud();
  if (!cloud.configured) return <Card><Ui size={15}>Cloud backup isn’t set up in this build yet.</Ui></Card>;
  if (cloud.signedIn) return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><IconCloud size={26} color={c.matchaDeep} /><Ui size={16} weight="700" color={c.matchaDeep}>Backup is on</Ui></View>
      <Ui size={15} style={{ marginTop: 8 }}>Saved to your private account{cloud.email ? ` (${cloud.email})` : ''}. If you delete the app or change phones, sign in again and everything comes back.</Ui>
      <Ui size={13} color={c.inkSoft} style={{ marginTop: 6 }}>{cloud.state === 'syncing' ? 'Saving…' : cloud.state === 'error' ? `Not saved yet: ${cloud.error}` : cloud.lastSynced ? `Last saved ${new Date(cloud.lastSynced).toLocaleTimeString()}` : ''}</Ui>
      <View style={{ marginTop: 12, alignItems: 'flex-start' }}><Secondary label="Sign out" onPress={() => cloud.signOut()} /></View>
    </Card>
  );
  return (
    <Card>
      <Ui size={15} style={{ marginBottom: 12 }}>Sign in so your data comes back if you delete the app or change phones. Only you can read it.</Ui>
      {Platform.OS !== 'web' ? <View style={{ marginBottom: 12 }}><Primary label="Continue with Apple" onPress={() => cloud.signIn()} /></View> : null}
      <EmailForm />
    </Card>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
function importMessage(o: ImportOutcome): string {
  const parts = [o.added ? plural(o.added, 'period', 'periods') : '', o.days ? plural(o.days, 'day of logs', 'days of logs') : ''].filter(Boolean);
  return parts.length ? `Added ${parts.join(' and ')} from Apple Health.` : 'Everything in that file was already in monthlies.';
}
function Health() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  return (
    <Card>
      <Ui size={15}>Bring in the periods you logged in the Health app. monthlies learns your usual cycle from them, and nothing you’ve logged here is replaced.</Ui>
      <View style={{ marginTop: 12 }}><Primary label="Import from Apple Health" onPress={() => { setMsg(''); setOpen(true); }} /></View>
      <Msg text={msg} />
      <HealthImport visible={open} onClose={() => setOpen(false)} onAdded={(o) => setMsg(importMessage(o))} />
    </Card>
  );
}

function DataScreen() {
  const { data, wipe } = useStore();
  const cloud = useCloud();
  const [msg, setMsg] = useState('');
  const erase = () => {
    const text = cloud.signedIn ? 'All logs and settings on this phone and in your backup will be erased, and your backup account closed. This can’t be undone.' : 'All logs and settings on this phone will be erased. This can’t be undone.';
    ask('Delete everything?', text, 'Delete', async () => {
      try { if (cloud.signedIn) await cloud.deleteAccount(); } catch { setMsg('Couldn’t delete the backup copy. Check your connection and try again.'); return; }
      const ok = await wipe();
      setMsg(ok ? 'Deleted. Nothing is left on this phone.' : 'Something couldn’t be deleted.');
    });
  };
  return (
    <>
      <Card>
        <Label hint="A full copy of your logs and settings as a file (without your PIN).">Export my data</Label>
        <Secondary label="Export (JSON)" tone={c.matchaDeep} onPress={() => shareText('my-cycle-data.json', exportJSON(data), 'My data')} />
      </Card>
      <Card style={{ borderWidth: 1, borderColor: 'rgba(178,58,92,0.3)' }}>
        <Label hint={cloud.signedIn ? 'Removes everything here and in your backup.' : 'Removes everything on this phone.'}>Delete all my data</Label>
        <Secondary label="Delete everything" tone={c.pinkDeep} onPress={erase} />
        <Msg text={msg} />
      </Card>
    </>
  );
}

function Access() {
  const { s, set } = useSettings();
  return (
    <>
      <Card>
        <Label>Text size</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[1, 1.15, 1.3, 1.5].map((v) => <Chip key={v} label={v === 1 ? 'Normal' : `${Math.round(v * 100)}%`} selected={s.textScale === v} onPress={() => set({ textScale: v })} />)}
        </View>
      </Card>
      <Card>
        <Toggle label="Reduce motion" hint="Turns off gentle animations." value={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
        <Toggle label="Plain-language mode" hint="Shorter explanations where we have them." value={s.plainLanguage} onChange={(v) => set({ plainLanguage: v })} />
      </Card>
    </>
  );
}

function About() {
  return (
    <>
      <Card>
        <Title size={24}>monthlies</Title>
        <Ui size={15} style={{ marginTop: 6 }}>Understand your body, not just your period. Free, private, no ads.</Ui>
      </Card>
      <Card>
        <Label>Important</Label>
        <Ui size={14}>monthlies is for cycle awareness and education. It doesn’t diagnose, treat or prevent any condition, and it is not contraception or fertility treatment. Predictions are estimates with a range. If something worries you, please see a clinician.</Ui>
      </Card>
      <Card>
        <Label>Where the information comes from</Label>
        <Ui size={14}>ACOG, the NHS, Cleveland Clinic, the US Office on Women’s Health and the NIH. Hormone charts show a typical pattern, not your measured levels.</Ui>
      </Card>
      <Card>
        <Label>Fonts</Label>
        <Ui size={14}>Playfair Display, under the SIL Open Font License.</Ui>
      </Card>
    </>
  );
}
