import { AppData } from '../state/types';

/** A full copy of the user's data as JSON, for their own export. Never includes the PIN hashes. */
export function exportJSON(data: AppData): string {
  const clean = { ...data, settings: { ...data.settings, pinHash: null, decoyPinHash: null } };
  return JSON.stringify({ app: 'monthlies', version: 1, exportedAt: new Date().toISOString(), data: clean }, null, 2);
}
