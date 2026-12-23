import { Profile } from '../engine/predict';

export interface DayLog {
  flow?: number; pain?: number; energy?: number; sleep?: number;
  moods?: string[]; // every mood the user picked that day
  mood?: string; // older single-mood logs; read through moodsOf()
  symptoms?: string[]; cravings?: string[]; discharge?: string; meds?: string[]; note?: string;
  severity?: Record<string, number>; // symptom id -> 1 mild, 2 moderate, 3 severe
  noSymptoms?: boolean; // the user said "no symptoms today"
  sleepHours?: number;
  tries?: CareTry[]; // things the user chose to try that day, from "How are you feeling?"
}

export interface CareTry {
  topic: string; // care topic id (content/care.ts)
  tip: string; // tip id within the topic
  result?: 'better' | 'same' | 'worse';
  feel?: string; // optional one-tap feeling after "better"
}

export interface Settings {
  gender: string; // optional, free text
  name: string; // optional, for the greeting
  favSymptoms: string[] | null; // null = the default favourites
  customSymptoms: { id: string; label: string }[];
  lessonsDone: string[];
  goal: 'none' | 'track' | 'conceive' | 'avoid-info' | 'perimenopause';
  conditions: string[]; // pcos, endo, peri, postpartum
  notifications: boolean;
  notifyHour: number; // 0..23
  quietStart: number; quietEnd: number; // hours
  neutralNotifications: boolean;
  discreetName: boolean;
  lockEnabled: boolean;
  pinHash: string | null;
  decoyPinHash: string | null;
  biometric: boolean;
  textScale: number; // 1..1.6
  reduceMotion: boolean;
  plainLanguage: boolean;
}

export interface SyncMeta {
  updatedAt: number; // ms, bumped on every local change
  removedStarts: string[]; // period starts the user deleted (so a merge does not bring them back)
}

export interface AppData {
  onboarded: boolean;
  meta: SyncMeta;
  profile: Profile;
  logs: Record<string, DayLog>;
  settings: Settings;
}

export const DEFAULT_DATA: AppData = {
  onboarded: false,
  meta: { updatedAt: 0, removedStarts: [] },
  profile: { periodStarts: [], typicalCycle: null, typicalPeriod: 5, irregular: false },
  logs: {},
  settings: {
    gender: '', name: '', favSymptoms: null, customSymptoms: [], lessonsDone: [], goal: 'track', conditions: [], notifications: false, notifyHour: 9, quietStart: 21, quietEnd: 8,
    neutralNotifications: true, discreetName: false, lockEnabled: false, pinHash: null, decoyPinHash: null,
    biometric: false, textScale: 1, reduceMotion: false, plainLanguage: false,
  },
};


/** All moods logged for a day, including logs saved before moods could be multi-picked. */
export function moodsOf(log: DayLog | undefined): string[] {
  if (!log) return [];
  if (log.moods) return log.moods;
  return log.mood ? [log.mood] : [];
}
