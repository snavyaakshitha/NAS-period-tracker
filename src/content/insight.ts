import { CycleParams, ovulationDay, PhaseId } from '../engine/cycle';

// Words for Cycle Insight. Everything here describes a typical cycle; individual cycles vary.
// Sources: ACOG "Your Menstrual Cycle"; NHS "Periods and fertility in the menstrual cycle";
// Cleveland Clinic "Menstrual Cycle" and hormone articles; US Office on Women's Health "Your menstrual cycle".
export const SOURCES = 'Sources: ACOG, NHS, Cleveland Clinic, US Office on Women’s Health. General information, not medical advice.';

export const PHASE_SHORT: Record<PhaseId, string> = {
  menstrual: 'Shedding the uterine lining. Energy is often lower and rest helps.',
  follicular: 'Hormones rise, an egg matures, and energy and focus often improve.',
  ovulation: 'An egg is released. A short fertile window; timing is an estimate.',
  luteal: 'Your body prepares for a possible pregnancy. Calmer, or PMS for some.',
};

export const SIMPLE: Record<PhaseId, string> = {
  menstrual: 'Estrogen and progesterone are at their lowest, so the lining that built up last cycle is shed as your period.',
  follicular: 'Estrogen is rising as an egg matures, which can lift energy, mood and focus.',
  ovulation: 'A surge of LH tells the ovary to release an egg. This is the most fertile time of the cycle.',
  luteal: 'Progesterone takes the lead to keep the lining ready. If there is no pregnancy, it falls and your period starts.',
};

export const TIPS: Record<PhaseId, string[]> = {
  menstrual: ['Rest when you can; low energy is common now.', 'Heat on your lower belly and gentle movement can ease cramps.', 'Iron-rich foods (beans, leafy greens, red meat) help replace what is lost.', 'Track how heavy your flow is so you notice changes over time.'],
  follicular: ['Many people find this a good time for new or demanding tasks.', 'If you exercise, you may notice you recover more easily now.', 'Protein, whole foods and water support the rebuild.', 'Notice how your discharge changes as estrogen rises.'],
  ovulation: ['If pregnancy is not wanted, use contraception; this window is only an estimate.', 'A one-sided twinge is common; severe pain is not.', 'Clear, stretchy mucus is a common sign of ovulation.', 'Energy and sociability are often high.'],
  luteal: ['Plan a little more rest in the last few days before your period.', 'Regular meals with fibre and protein can help with cravings.', 'Cutting back on salt and caffeine may ease bloating and breast tenderness.', 'Log mood changes; patterns help if you talk to a doctor about PMS.'],
};

/** The hormones that matter most in each phase (shown first on its chart). */
export const PHASE_HORMONES: Record<PhaseId, ('estrogen' | 'progesterone' | 'lh' | 'fsh')[]> = {
  menstrual: ['fsh', 'estrogen'],
  follicular: ['estrogen', 'fsh'],
  ovulation: ['lh', 'estrogen'],
  luteal: ['progesterone', 'estrogen'],
};

export interface HormoneInfo { name: string; made: string; role: string; does: string[]; byPhase: Record<PhaseId, string>; note: string }
export const HORMONES: Record<'estrogen' | 'progesterone' | 'lh' | 'fsh', HormoneInfo> = {
  estrogen: {
    name: 'Estrogen', made: 'Mostly by the growing follicles in your ovaries.',
    role: 'The building hormone: it rebuilds the uterine lining and gets the body ready for ovulation.',
    does: ['Thickens the uterine lining after a period', 'Makes cervical mucus wetter and stretchier', 'Peaks just before ovulation and triggers the LH surge', 'Affects mood, energy, skin and bones'],
    byPhase: { menstrual: 'Low. The drop at the end of the last cycle helped start your period.', follicular: 'Rising steadily as the lead follicle grows.', ovulation: 'At its peak, then dips just after the egg is released.', luteal: 'A smaller second rise, then falls before your period.' },
    note: 'Levels vary from person to person and cycle to cycle. Only a blood test can measure yours.',
  },
  progesterone: {
    name: 'Progesterone', made: 'By the corpus luteum, the part of the follicle left behind after ovulation.',
    role: 'The holding hormone: it keeps the lining thick and calm in case an egg is fertilised.',
    does: ['Makes the lining soft and nourishing', 'Raises body temperature slightly after ovulation', 'Thickens cervical mucus', 'Can feel calming, but also bring bloating or tender breasts'],
    byPhase: { menstrual: 'Low.', follicular: 'Low.', ovulation: 'Starts to rise after the egg is released.', luteal: 'Peaks about a week after ovulation, then falls if there is no pregnancy.' },
    note: 'A rise in progesterone is how a blood test confirms ovulation happened. This app cannot measure it.',
  },
  lh: {
    name: 'LH (luteinising hormone)', made: 'By the pituitary gland at the base of the brain.',
    role: 'The release signal: a short surge tells the ovary to release the egg.',
    does: ['Surges about 24 to 36 hours before ovulation', 'Triggers the follicle to open and release the egg', 'Helps turn the empty follicle into the corpus luteum'],
    byPhase: { menstrual: 'Low and steady.', follicular: 'Low and steady.', ovulation: 'A sharp surge, then back down within a day or two.', luteal: 'Low.' },
    note: 'Ovulation test strips detect this surge in urine. Timing varies between cycles.',
  },
  fsh: {
    name: 'FSH (follicle-stimulating hormone)', made: 'By the pituitary gland at the base of the brain.',
    role: 'The wake-up hormone: it tells a group of follicles to start growing.',
    does: ['Rises at the start of the cycle to wake up follicles', 'Helps one follicle become dominant', 'Has a small rise alongside the LH surge'],
    byPhase: { menstrual: 'Rising to start the next group of follicles.', follicular: 'Falls as estrogen rises, so only one follicle leads.', ovulation: 'A small bump with the LH surge.', luteal: 'Low.' },
    note: 'FSH is sometimes measured on day 2 to 5 of a cycle to check how the ovaries are working.',
  },
};

export interface CycleEvent { id: string; day: number; label: string; text: string; hormone: 'estrogen' | 'progesterone' | 'lh' | 'fsh' }
/** Key moments of a typical cycle, placed on the hormone chart. */
export function cycleEvents(p: CycleParams): CycleEvent[] {
  const ov = ovulationDay(p);
  return [
    { id: 'e-rise', day: Math.max(p.periodLength + 1, ov - 6), label: 'Estrogen rises', text: 'The lead follicle makes more and more estrogen, rebuilding the lining.', hormone: 'estrogen' },
    { id: 'lh', day: ov - 1, label: 'LH surge', text: 'Peak estrogen triggers a surge of LH from the pituitary gland.', hormone: 'lh' },
    { id: 'ov', day: ov, label: 'Ovulation (estimate)', text: 'About a day after the surge, the egg is released.', hormone: 'lh' },
    { id: 'p-rise', day: Math.min(p.cycleLength - 3, ov + 3), label: 'Progesterone rises', text: 'The corpus luteum makes progesterone to hold the lining.', hormone: 'progesterone' },
    { id: 'drop', day: p.cycleLength - 1, label: 'Hormones drop', text: 'With no pregnancy, progesterone and estrogen fall and the next period begins.', hormone: 'progesterone' },
  ];
}
