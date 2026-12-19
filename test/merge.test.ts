import assert from 'node:assert/strict';
import { mergeData, toCloud, isEmpty } from '../src/cloud/merge';
import { DEFAULT_DATA, AppData } from '../src/state/types';

const mk = (p: Partial<AppData>, t: number): AppData => ({ ...DEFAULT_DATA, onboarded: true, ...p, meta: { updatedAt: t, removedStarts: [], ...(p.meta ?? {}) } });

// Fresh reinstall: phone empty, cloud has everything -> everything comes back.
const cloud = mk({ profile: { ...DEFAULT_DATA.profile, periodStarts: ['2026-11-01', '2026-11-29'] }, logs: { '2026-11-02': { mood: 'calm' } } }, 100);
const fresh = { ...DEFAULT_DATA };
assert.ok(isEmpty(fresh));
const restored = mergeData(fresh, cloud);
assert.deepEqual(restored.profile.periodStarts, ['2026-11-01', '2026-11-29']);
assert.equal(restored.logs['2026-11-02'].mood, 'calm');
assert.equal(restored.onboarded, true);

// Both sides have different days: union.
const phone = mk({ profile: { ...DEFAULT_DATA.profile, periodStarts: ['2026-11-29'] }, logs: { '2026-12-01': { mood: 'sunny' } } }, 200);
const m = mergeData(phone, cloud);
assert.ok(m.logs['2026-11-02'] && m.logs['2026-12-01']);
assert.deepEqual(m.profile.periodStarts, ['2026-11-01', '2026-11-29']);

// Same day on both: newer wins.
const a = mk({ logs: { '2026-12-01': { mood: 'stormy' } } }, 300);
const b = mk({ logs: { '2026-12-01': { mood: 'calm' } } }, 100);
assert.equal(mergeData(a, b).logs['2026-12-01'].mood, 'stormy');
assert.equal(mergeData(b, a).logs['2026-12-01'].mood, 'stormy');

// A deleted period start does not come back from the cloud.
const del = mk({ profile: { ...DEFAULT_DATA.profile, periodStarts: ['2026-11-29'] }, meta: { updatedAt: 400, removedStarts: ['2026-11-01'] } }, 400);
assert.deepEqual(mergeData(del, cloud).profile.periodStarts, ['2026-11-29']);

// App-lock secrets never leave the phone and are never overwritten by the cloud.
const locked = mk({ settings: { ...DEFAULT_DATA.settings, lockEnabled: true, pinHash: 'abc' } }, 50);
assert.equal(toCloud(locked).settings.pinHash, null);
assert.equal(toCloud(locked).settings.lockEnabled, false);
const afterRestore = mergeData(locked, mk({ settings: { ...DEFAULT_DATA.settings, textScale: 1.3 } }, 999));
assert.equal(afterRestore.settings.pinHash, 'abc');
assert.equal(afterRestore.settings.textScale, 1.3);
console.log('merge tests passed');
