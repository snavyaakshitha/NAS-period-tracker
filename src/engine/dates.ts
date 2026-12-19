// Date helpers using local calendar days as ISO strings (YYYY-MM-DD).
export const pad = (n: number) => String(n).padStart(2, '0');
export function toISO(d: Date): string { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function fromISO(s: string): Date { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12, 0, 0); }
export const todayISO = () => toISO(new Date());
export function diffDays(a: string, b: string): number { return Math.round((fromISO(a).getTime() - fromISO(b).getTime()) / 86400000); }
export function addDays(s: string, n: number): string { const d = fromISO(s); d.setDate(d.getDate() + n); return toISO(d); }
export function formatShort(s: string): string { return fromISO(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
export function formatLong(s: string): string { return fromISO(s).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); }
