import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Profile } from '../engine/predict';
import { addDays, diffDays, todayISO } from '../engine/dates';

export * from './types';
import { AppData, DayLog, DEFAULT_DATA } from './types';
import { applyHistory, History } from '../import/applyHistory';

const KEY = 'sm:data:v1';
const DECOY_KEY = 'sm:decoy:v1';

interface Ctx {
  data: AppData;
  ready: boolean;
  decoy: boolean;
  setDecoy: (b: boolean) => void;
  update: (fn: (d: AppData) => AppData) => void;
  replaceAll: (d: AppData) => void;
  logDay: (date: string, patch: DayLog) => void;
  markPeriodStart: (date: string) => void;
  removePeriodStart: (date: string) => void;
  importHistory: (h: History) => void;
  wipe: () => Promise<boolean>;
}

const StoreCtx = createContext<Ctx | null>(null);
export const useStore = () => { const c = useContext(StoreCtx); if (!c) throw new Error('StoreProvider missing'); return c; };

function merge(raw: string | null): AppData {
  if (!raw) return DEFAULT_DATA;
  try {
    const p = JSON.parse(raw);
    return { ...DEFAULT_DATA, ...p, meta: { ...DEFAULT_DATA.meta, ...p.meta }, profile: { ...DEFAULT_DATA.profile, ...p.profile }, settings: { ...DEFAULT_DATA.settings, ...p.settings } };
  } catch { return DEFAULT_DATA; }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [ready, setReady] = useState(false);
  const [decoy, setDecoyState] = useState(false);
  const decoyRef = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => { setData(merge(raw)); setReady(true); }).catch(() => setReady(true));
  }, []);

  const persist = useCallback((d: AppData) => {
    AsyncStorage.setItem(decoyRef.current ? DECOY_KEY : KEY, JSON.stringify(d)).catch(() => {});
  }, []);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData((prev) => {
      const changed = fn(prev);
      const next = { ...changed, meta: { ...changed.meta, updatedAt: Date.now() } };
      persist(next); return next;
    });
  }, [persist]);

  /** Replace everything (used when restoring from the cloud). Does not bump updatedAt. */
  const replaceAll = useCallback((d: AppData) => { setData(d); persist(d); }, [persist]);

  const setDecoy = useCallback((b: boolean) => {
    decoyRef.current = b; setDecoyState(b);
    if (b) {
      // Decoy mode: a separate, empty-looking profile. Real data is never touched.
      AsyncStorage.getItem(DECOY_KEY).then((raw) => setData(raw ? merge(raw) : { ...DEFAULT_DATA, onboarded: true, settings: { ...DEFAULT_DATA.settings, neutralNotifications: true, discreetName: true } }));
    } else {
      AsyncStorage.getItem(KEY).then((raw) => setData(merge(raw)));
    }
  }, []);

  const logDay = useCallback((date: string, patch: DayLog) => {
    update((d) => {
      const prev = d.logs[date] ?? {};
      const log = { ...prev, ...patch };
      let profile = d.profile;
      // Auto-detect a new period start: flow (not spotting) after a bleed-free day, not within 10 days of the last start.
      if ((patch.flow ?? 0) >= 2) {
        const yesterday = d.logs[addDays(date, -1)]?.flow ?? 0;
        const lastStart = [...profile.periodStarts].filter((s) => s <= date).pop();
        if (yesterday < 2 && (!lastStart || diffDays(date, lastStart) > 10)) {
          profile = { ...profile, periodStarts: Array.from(new Set([...profile.periodStarts, date])).sort() };
        }
      }
      const meta = profile === d.profile ? d.meta : { ...d.meta, removedStarts: d.meta.removedStarts.filter((s) => s !== date) };
      return { ...d, meta, profile, logs: { ...d.logs, [date]: log } };
    });
  }, [update]);

  const markPeriodStart = useCallback((date: string) => {
    update((d) => ({ ...d, meta: { ...d.meta, removedStarts: d.meta.removedStarts.filter((s) => s !== date) }, profile: { ...d.profile, periodStarts: Array.from(new Set([...d.profile.periodStarts, date])).sort() } }));
  }, [update]);
  const removePeriodStart = useCallback((date: string) => {
    update((d) => ({ ...d, meta: { ...d.meta, removedStarts: Array.from(new Set([...d.meta.removedStarts, date])) }, profile: { ...d.profile, periodStarts: d.profile.periodStarts.filter((s) => s !== date) } }));
  }, [update]);

  /** Adds period history imported from another app (see applyHistory for how it merges). */
  const importHistory = useCallback((h: History) => { update((d) => applyHistory(d, h).data); }, [update]);

  const wipe = useCallback(async () => {
    await AsyncStorage.removeItem(KEY);
    await AsyncStorage.removeItem(DECOY_KEY);
    const left = [await AsyncStorage.getItem(KEY), await AsyncStorage.getItem(DECOY_KEY)];
    decoyRef.current = false; setDecoyState(false);
    setData(DEFAULT_DATA);
    return left.every((v) => v === null); // verifiable deletion
  }, []);

  const value = useMemo(() => ({ data, ready, decoy, setDecoy, update, replaceAll, logDay, markPeriodStart, removePeriodStart, importHistory, wipe }), [data, ready, decoy, setDecoy, update, replaceAll, logDay, markPeriodStart, removePeriodStart, importHistory, wipe]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export { todayISO };

// Light PIN hashing (FNV-1a x2, salted). This is an app-level lock, not encryption of stored data.
export function hashPin(pin: string): string {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  const s = 'sm-salt-v1:' + pin;
  for (let i = 0; i < s.length; i++) { h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 16777619) >>> 0; h2 = Math.imul(h2 ^ s.charCodeAt(i), 2246822519) >>> 0; }
  return h1.toString(16) + h2.toString(16);
}
