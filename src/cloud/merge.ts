import { AppData, DEFAULT_DATA, Settings } from '../state/types';

/** Settings that only make sense on this phone and never go to the cloud. */
const DEVICE_ONLY: (keyof Settings)[] = ['lockEnabled', 'pinHash', 'decoyPinHash', 'biometric'];

/** What gets uploaded: everything except the app-lock secrets. */
export function toCloud(d: AppData): AppData {
  const settings = { ...d.settings };
  for (const k of DEVICE_ONLY) (settings as any)[k] = (DEFAULT_DATA.settings as any)[k];
  return { ...d, settings };
}

/**
 * Combine the phone's data with the cloud copy. Nothing the user logged is dropped:
 * - logs: every day from both; when both have the same day, the newer copy wins.
 * - period starts: union of both, minus any either side deleted.
 * - profile and settings: from whichever copy changed most recently.
 * - app-lock settings always stay as they are on this phone.
 */
export function mergeData(local: AppData, remote: AppData): AppData {
  const localNewer = (local.meta?.updatedAt ?? 0) >= (remote.meta?.updatedAt ?? 0);
  const newer = localNewer ? local : remote;
  const older = localNewer ? remote : local;

  const logs = { ...older.logs, ...newer.logs };
  const removed = Array.from(new Set([...(local.meta?.removedStarts ?? []), ...(remote.meta?.removedStarts ?? [])]));
  // A start re-added on the newer side beats a removal recorded on the older side.
  const reAdded = new Set(newer.profile.periodStarts);
  const effectiveRemoved = removed.filter((s) => !reAdded.has(s) || (newer.meta?.removedStarts ?? []).includes(s));
  const periodStarts = Array.from(new Set([...local.profile.periodStarts, ...remote.profile.periodStarts]))
    .filter((s) => !effectiveRemoved.includes(s))
    .sort();

  const settings = { ...newer.settings };
  for (const k of DEVICE_ONLY) (settings as any)[k] = local.settings[k];

  return {
    onboarded: local.onboarded || remote.onboarded,
    meta: { updatedAt: Math.max(local.meta?.updatedAt ?? 0, remote.meta?.updatedAt ?? 0), removedStarts: effectiveRemoved },
    profile: { ...newer.profile, periodStarts },
    logs,
    settings,
  };
}

/** True when the phone has nothing worth keeping (fresh install). */
export function isEmpty(d: AppData): boolean {
  return !d.onboarded && d.profile.periodStarts.length === 0 && Object.keys(d.logs).length === 0;
}
