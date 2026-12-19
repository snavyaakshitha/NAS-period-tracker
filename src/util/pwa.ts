import { Platform } from 'react-native';

const g: any = globalThis;

/** True when running as an installed Home Screen app (or any non-web build). */
export function isStandalone(): boolean {
  if (Platform.OS !== 'web') return true;
  try { return g.navigator?.standalone === true || g.matchMedia?.('(display-mode: standalone)').matches === true; } catch { return false; }
}

/** iPhone/iPad Safari, not yet added to the Home Screen. */
export function shouldOfferInstall(): boolean {
  if (Platform.OS !== 'web' || isStandalone()) return false;
  const ua: string = g.navigator?.userAgent ?? '';
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (g.navigator?.maxTouchPoints ?? 0) > 1);
  if (!iOS) return false;
  try { return g.sessionStorage?.getItem('monthlies.installSkipped') !== '1'; } catch { return true; }
}

export function skipInstall() { try { g.sessionStorage?.setItem('monthlies.installSkipped', '1'); } catch { /* ignore */ } }

/** Web has no native confirm sheet, so fall back to the browser's own dialog. */
export function confirmWeb(message: string): boolean { try { return g.confirm?.(message) === true; } catch { return false; } }
