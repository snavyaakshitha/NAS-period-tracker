// Deterministic, illustrative cycle model.
// Given a (fractional) cycle day + cycle parameters it returns the full
// "inner garden" state. All numbers are TYPICAL RANGES for education,
// never a measurement of the user's body.

export type PhaseId = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';
export type MucusStage = 'dry' | 'sticky' | 'creamy' | 'eggwhite' | 'thick';

export interface CycleParams {
  cycleLength: number; // days, 21..45
  periodLength: number; // days, 2..10
  lutealLength: number; // days, 10..16 (typically ~14)
}

export const DEFAULT_PARAMS: CycleParams = { cycleLength: 28, periodLength: 5, lutealLength: 14 };

export function normalizeParams(p?: Partial<CycleParams>): CycleParams {
  const cycleLength = clamp(Math.round(p?.cycleLength ?? 28), 21, 45);
  const periodLength = clamp(Math.round(p?.periodLength ?? 5), 2, 10);
  let lutealLength = clamp(Math.round(p?.lutealLength ?? 14), 10, 16);
  // Keep at least 6 days between period end and ovulation.
  lutealLength = Math.min(lutealLength, cycleLength - periodLength - 6);
  return { cycleLength, periodLength, lutealLength };
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const gauss = (x: number, mu: number, sigma: number) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2);
const smooth = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ovulation day (cycle day on which the egg is typically released). */
export const ovulationDay = (p: CycleParams) => p.cycleLength - p.lutealLength;

export function phaseOf(day: number, pIn: CycleParams): PhaseId {
  const p = pIn;
  const ov = ovulationDay(p);
  const d = Math.floor(day + 1e-9);
  if (d <= p.periodLength) return 'menstrual';
  if (d >= ov - 1 && d <= ov + 1) return 'ovulation';
  if (d < ov - 1) return 'follicular';
  return 'luteal';
}

export interface Hormones { estrogen: number; progesterone: number; lh: number; fsh: number } // each 0..1 (relative level)

export function hormonesAt(day: number, p: CycleParams): Hormones {
  const ov = ovulationDay(p);
  const d = clamp(day, 1, p.cycleLength);
  const folWidth = Math.max(2.2, (ov - 1 - p.periodLength) / 2.4);
  const estrogen = clamp(
    0.1 + 0.9 * gauss(d, ov - 1.2, folWidth) * (d < ov - 1.2 ? 1 : 0.55 + 0.45 * gauss(d, ov - 1.2, 0.9)) + 0.42 * gauss(d, ov + 7, 3.4),
    0, 1,
  );
  const progesterone = clamp(0.04 + 0.96 * smooth((d - (ov + 0.3)) / 3.5) * (d <= ov + 7 ? 1 : gauss(d, ov + 7, 4.2)) , 0, 1);
  const lh = clamp(0.1 + 0.9 * gauss(d, ov - 0.8, 0.6) + 0.08 * gauss(d, ov + 6, 3), 0, 1);
  const fsh = clamp(0.12 + 0.5 * gauss(d, 3, 2.6) + 0.42 * gauss(d, ov - 0.7, 0.8), 0, 1);
  return { estrogen, progesterone, lh, fsh };
}

/** Endometrium thickness in mm (typical illustrative range 1–15). */
export function endometriumMm(day: number, p: CycleParams): number {
  const ov = ovulationDay(p);
  const d = clamp(day, 1, p.cycleLength);
  const P = p.periodLength;
  if (d <= P) return lerp(4.5, 1.5, smooth((d - 1) / Math.max(1, P - 1)));
  if (d <= ov) return lerp(2, 10, smooth((d - P) / Math.max(1, ov - P)));
  const lutPeak = ov + 7;
  if (d <= lutPeak) return lerp(10, 13, smooth((d - ov) / 7));
  // plateau then breakdown in the final days.
  const drop = smooth((d - (p.cycleLength - 3)) / 3);
  return lerp(13, 8, drop);
}

/** 0..1: how much of the lining is being shed (strawberry ribbons). */
export function sheddingAmount(day: number, p: CycleParams): number {
  const d = clamp(day, 1, p.cycleLength);
  if (d <= p.periodLength) {
    // heaviest early in the period
    return 0.35 + 0.65 * gauss(d, 2, 1.8);
  }
  const pre = (d - (p.cycleLength - 1.2));
  return pre > 0 ? clamp(pre / 1.2, 0, 1) * 0.25 : 0; // hint just before menses
}

export interface FollicleState {
  follicleMm: number; // dominant follicle size (0 once ruptured)
  ruptured: boolean;
  corpusLuteumMm: number; // 0 before ovulation
  corpusFade: number; // 1 = glowing, 0 = faded (regressed)
}

export function follicleAt(day: number, p: CycleParams): FollicleState {
  const ov = ovulationDay(p);
  const d = clamp(day, 1, p.cycleLength);
  if (d < ov + 0.25) {
    let mm: number;
    if (d < 5) mm = lerp(3, 7, smooth((d - 1) / 4)); // pool of small follicles, one begins to lead
    else mm = lerp(8, 21, smooth((d - 5) / Math.max(1, ov - 5)));
    return { follicleMm: mm, ruptured: false, corpusLuteumMm: 0, corpusFade: 0 };
  }
  const since = Math.max(0, d - ov - 0.25);
  const size = lerp(14, 22, smooth(since / 6));
  const fade = since < 8 ? 1 : clamp(1 - (since - 8) / Math.max(2, p.lutealLength - 8), 0.1, 1);
  const shrink = since < 8 ? size : lerp(size, 8, smooth((since - 8) / Math.max(2, p.lutealLength - 8)));
  return { follicleMm: 0, ruptured: true, corpusLuteumMm: shrink, corpusFade: fade };
}

export type EggState = 'resting' | 'maturing' | 'releasing' | 'travelling' | 'dissolving' | 'none';
export interface EggInfo { state: EggState; tubeProgress: number /* 0..1 along the tube */ }

export function eggAt(day: number, p: CycleParams): EggInfo {
  const ov = ovulationDay(p);
  const d = clamp(day, 1, p.cycleLength);
  if (d < 5) return { state: 'resting', tubeProgress: 0 };
  if (d < ov - 0.2) return { state: 'maturing', tubeProgress: 0 };
  if (d < ov + 0.35) return { state: 'releasing', tubeProgress: 0 };
  if (d < ov + 1.6) return { state: 'travelling', tubeProgress: clamp((d - ov - 0.35) / 1.25, 0, 1) };
  if (d < ov + 2.6) return { state: 'dissolving', tubeProgress: 1 };
  return { state: 'none', tubeProgress: 1 };
}

export interface MucusInfo { stage: MucusStage; stretch: number /* 0..1 */; wetness: number /* 0..1 */ }
export function mucusAt(day: number, p: CycleParams): MucusInfo {
  const ov = ovulationDay(p);
  const d = clamp(day, 1, p.cycleLength);
  if (d <= p.periodLength) return { stage: 'dry', stretch: 0, wetness: 0.1 }; // masked by bleeding
  if (d < ov - 4) return { stage: d < ov - 7 ? 'dry' : 'sticky', stretch: 0.05, wetness: d < ov - 7 ? 0.1 : 0.25 };
  if (d < ov - 2) return { stage: 'creamy', stretch: 0.25, wetness: 0.55 };
  if (d <= ov + 0.6) return { stage: 'eggwhite', stretch: 1, wetness: 1 };
  if (d <= ov + 2) return { stage: 'creamy', stretch: 0.3, wetness: 0.5 };
  return { stage: 'thick', stretch: 0.02, wetness: 0.18 };
}

/** Estimated fertile window (cycle days). Never a guarantee. */
export function fertileWindow(p: CycleParams): [number, number] {
  const ov = ovulationDay(p);
  return [ov - 5, ov + 1];
}

export interface GardenState {
  day: number;
  phase: PhaseId;
  hormones: Hormones;
  endometriumMm: number;
  shedding: number;
  follicle: FollicleState;
  egg: EggInfo;
  mucus: MucusInfo;
  inFertileWindow: boolean;
  ovulationDay: number;
}

export function gardenState(day: number, pIn: Partial<CycleParams> | CycleParams): GardenState {
  const p = normalizeParams(pIn);
  const d = clamp(day, 1, p.cycleLength);
  const [fa, fb] = fertileWindow(p);
  return {
    day: d,
    phase: phaseOf(d, p),
    hormones: hormonesAt(d, p),
    endometriumMm: endometriumMm(d, p),
    shedding: sheddingAmount(d, p),
    follicle: follicleAt(d, p),
    egg: eggAt(d, p),
    mucus: mucusAt(d, p),
    inFertileWindow: d >= fa && d <= fb + 0.99,
    ovulationDay: ovulationDay(p),
  };
}
