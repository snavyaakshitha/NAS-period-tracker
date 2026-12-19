import { GardenState, PhaseId, MucusStage } from '../engine/cycle';
import { PHASES } from './phases';

export type Structure = 'uterus' | 'ovary' | 'egg' | 'cervix' | 'estrogen' | 'progesterone' | 'lh' | 'fsh';
export interface Explanation { title: string; body: string[]; typical: string }

const level = (v: number) => (v > 0.8 ? 'at or near its peak' : v > 0.5 ? 'high' : v > 0.25 ? 'moderate' : 'low');
const mucusText: Record<MucusStage, string> = {
  dry: 'dry or hardly noticeable',
  sticky: 'sticky or tacky',
  creamy: 'creamy, like lotion',
  eggwhite: 'clear, slippery and stretchy, like raw egg white',
  thick: 'thick, sticky or dry again',
};
export const mucusLabel: Record<MucusStage, string> = { dry: 'Dry', sticky: 'Sticky', creamy: 'Creamy', eggwhite: 'Clear & stretchy', thick: 'Thick' };

export function explainStructure(s: Structure, g: GardenState): Explanation {
  const d = Math.round(g.day);
  const mm = g.endometriumMm.toFixed(1);
  switch (s) {
    case 'uterus': {
      const by: Record<PhaseId, string> = {
        menstrual: 'The lining is shedding as your period. The muscle squeezes gently to help, which is what cramps are.',
        follicular: 'Estrogen is telling the lining to rebuild. Think of fresh moss growing back, layer by layer.',
        ovulation: 'The lining is thick and growing. The uterus is getting ready, just in case an egg is fertilized.',
        luteal: g.endometriumMm > 9.5
          ? 'Progesterone has made the lining thick, soft and nourishing, like a cozy bed. If no embryo arrives, it will soon start to let go.'
          : 'Hormones are falling, so the lining is starting to break down. Your period is getting close.',
      };
      return { title: 'Your uterus today', body: [by[g.phase], `On day ${d}, a typical lining is around ${mm} mm thick.`, 'This picture is illustrative. It is not a scan of your body.'], typical: 'Typical range over a cycle: about 1 to 15 mm.' };
    }
    case 'ovary': {
      const f = g.follicle;
      const body = !f.ruptured
        ? [`A lead follicle is growing. Today it is typically around ${f.follicleMm.toFixed(0)} mm.`, 'FSH woke up a small group of follicles. One takes the lead and makes estrogen. The others fade away.']
        : [`The follicle has opened and released its egg. What is left is the corpus luteum, about ${f.corpusLuteumMm.toFixed(0)} mm.`, 'It glows like a small golden lantern and makes progesterone. If there is no pregnancy it fades after about 10 days.'];
      return { title: 'Your ovary today', body, typical: 'Dominant follicle: about 8 mm around day 5, up to 18 to 24 mm at ovulation.' };
    }
    case 'egg': {
      const m: Record<string, string> = {
        resting: 'Eggs rest inside tiny follicles. Today a group is waking up.',
        maturing: 'The egg inside the lead follicle is getting ready, wrapped in a soft cushion of cells.',
        releasing: 'This is the typical moment of release. The follicle opens and the egg floats out.',
        travelling: 'The egg is travelling in the fallopian tube. It can be fertilized for only about 12 to 24 hours.',
        dissolving: 'If the egg is not fertilized, it dissolves and is absorbed by the body.',
        none: 'This cycle\'s egg has already left the story. The corpus luteum is doing the work now.',
      };
      return { title: 'The egg today', body: [m[g.egg.state], 'Timing here is an estimate. Real ovulation can move by several days from cycle to cycle.'], typical: 'An egg lives about 12 to 24 hours after release. Sperm can live up to 5 days.' };
    }
    case 'cervix': {
      const st = g.mucus.stage;
      return { title: 'Cervix and mucus today', body: [`Mucus is typically ${mucusText[st]} around now.`, st === 'eggwhite' ? 'This is the most fertile-looking type. It helps sperm swim. It is one possible sign that ovulation is close.' : 'Mucus changes with estrogen and progesterone. Watching it is one way to learn your pattern.'], typical: 'Typical flow of the cycle: dry, sticky, creamy, clear and stretchy, then thick again.' };
    }
    case 'estrogen': return { title: 'Estrogen', body: [`Today it is ${level(g.hormones.estrogen)} compared with the rest of the cycle.`, g.phase === 'luteal' ? 'Estrogen has a smaller second rise after ovulation, then falls before your period.' : 'Estrogen rebuilds the lining, brightens mood for many people and peaks just before ovulation.'], typical: 'Rises through the follicular phase, peaks before ovulation.' };
    case 'progesterone': return { title: 'Progesterone', body: [`Today it is ${level(g.hormones.progesterone)}.`, 'It rises after ovulation, peaks about a week later, and falls if there is no pregnancy. The drop helps trigger your period. It can also make you feel sleepy, bloated or tender.'], typical: 'Low before ovulation. Highest around 7 days after.' };
    case 'lh': return { title: 'LH (luteinizing hormone)', body: [`Today it is ${level(g.hormones.lh)}.`, 'LH surges for about a day or two. That surge tells the follicle to release the egg about 24 to 36 hours later. Ovulation tests look for this surge.'], typical: 'Low most of the cycle, with a sharp spike before ovulation.' };
    case 'fsh': return { title: 'FSH (follicle-stimulating hormone)', body: [`Today it is ${level(g.hormones.fsh)}.`, 'FSH rises early in the cycle to wake up follicles. It has a small bump again around ovulation.'], typical: 'Higher in the first days, small bump at ovulation.' };
  }
}

export function todaySummary(g: GardenState): { headline: string; hormones: string; uterus: string; egg: string } {
  const ph = PHASES[g.phase];
  const d = Math.round(g.day);
  return {
    headline: `Day ${d}: ${ph.name.toLowerCase()}. ${ph.short}`,
    hormones: explainStructure(g.hormones.progesterone > g.hormones.estrogen ? 'progesterone' : 'estrogen', g).body[0] +
      (g.hormones.lh > 0.6 ? ' LH is surging.' : ''),
    uterus: explainStructure('uterus', g).body[0],
    egg: g.follicle.ruptured ? explainStructure('ovary', g).body[0] : explainStructure('egg', g).body[0],
  };
}

/** Response after logging: "this is common in [phase] because [hormone shift]". */
export function logResponse(phase: PhaseId, symptoms: string[], mood?: string): string {
  const parts: string[] = [];
  const has = (id: string) => symptoms.includes(id);
  if (has('cramps')) parts.push(phase === 'menstrual' ? 'Cramps are common now. The uterus squeezes to release the lining, and chemicals called prostaglandins make it stronger.' : 'Cramps outside your period are less common. If they are strong or new, note it for your clinician.');
  if (has('bloating')) parts.push(phase === 'luteal' || phase === 'menstrual' ? 'Bloating is common now. Progesterone slows digestion and your body holds a little more water.' : 'Bloating can happen any time. Food, stress and sleep all play a part.');
  if (has('breast')) parts.push('Sore breasts are common after ovulation. Progesterone and estrogen make breast tissue more sensitive.');
  if (has('irritable') || has('anxious') || has('lowmood') || mood === 'stormy' || mood === 'tender') parts.push(phase === 'luteal' ? 'Mood dips are common in the luteal phase. Hormones are shifting fast and brains notice. It is not a flaw.' : 'Feelings can come from many things. Hormones are one of them, along with sleep, stress and life.');
  if (has('tired') || has('insomnia')) parts.push(phase === 'luteal' ? 'Tiredness and light sleep are common now. Progesterone is high and body temperature runs a bit warmer.' : 'Tiredness is common when hormones are low (like during your period) or life is busy.');
  if (has('acne')) parts.push('Skin breakouts are common before a period. Hormone shifts make skin oilier.');
  if (has('twinge')) parts.push('A one-sided twinge around mid-cycle is common. It may be the follicle releasing the egg.');
  if (has('headache')) parts.push('Headaches can come with the estrogen drop before or during your period.');
  if (has('backache')) parts.push('Back ache can come with period cramps because the uterus sits near the lower back.');
  if (has('libido')) parts.push('Higher desire is common around ovulation when estrogen peaks.');
  if (!parts.length) parts.push(`Thanks for checking in. Your note helps you see your own pattern in the ${PHASES[phase].name.toLowerCase()}.`);
  parts.push('Common does not mean you must feel it. Every body is different. If something worries you, a clinician can help.');
  return parts.join(' ');
}

// ------- Delay Decoder -------
export const DELAY_CAUSES = [
  { title: 'Stress', body: 'High stress can delay ovulation, which delays your period.' },
  { title: 'Illness', body: 'Being unwell, even with a cold or fever, can push ovulation later.' },
  { title: 'Sleep changes', body: 'Night shifts, jet lag or poor sleep can shift your timing.' },
  { title: 'Travel', body: 'Time zone changes and routine changes can shift your cycle.' },
  { title: 'Weight change', body: 'Fast weight loss or gain can change hormone levels.' },
  { title: 'Intense exercise', body: 'Very hard training, or not eating enough for your activity, can pause ovulation.' },
  { title: 'Thyroid', body: 'An overactive or underactive thyroid can make cycles longer, shorter or irregular.' },
  { title: 'PCOS', body: 'Polycystic ovary syndrome often causes long or missed cycles. A clinician can check for it.' },
  { title: 'Contraception', body: 'Starting or stopping hormonal contraception can change your cycle for a few months.' },
  { title: 'Perimenopause', body: 'In your 40s (sometimes earlier), cycles often become less predictable.' },
  { title: 'Pregnancy', body: 'If pregnancy is possible, consider taking a test. A missed period is one common sign.' },
  { title: 'Breastfeeding or postpartum', body: 'Cycles can take months to return and be irregular at first.' },
];

export const DELAY_NEXT_STEPS = [
  'If pregnancy is possible, consider a home test. Many work from the day your period is expected, and are most reliable a week after.',
  'Keep logging. Symptoms, sleep and stress notes help you and a clinician see what is going on.',
  'See a clinician if you have no period for more than 90 days, very heavy bleeding, severe pain, fainting, or fever.',
  'See a clinician urgently if pregnancy is possible and you have bleeding with one-sided pain, or you feel faint.',
];

// ------- Notifications -------
export interface NoteText { title: string; body: string }
export function phaseNotification(g: GardenState, neutral: boolean, opts?: { late?: { range: string } }): NoteText {
  if (neutral) return { title: 'Daily check-in', body: 'Take a moment to check in with yourself today.' };
  if (opts?.late) return { title: 'No period yet?', body: `Your window was ${opts.late.range}. Cycles vary. Want to log symptoms or see common reasons?` };
  const p = g.phase;
  if (p === 'menstrual') return { title: 'Your lining is shedding', body: 'Cramps and tiredness are common today. Want to log flow?' };
  if (p === 'follicular') return { title: 'Estrogen is rising', body: 'You may feel more energetic. Are you feeling that today? Log mood?' };
  if (p === 'ovulation') return { title: 'Fertile-window note', body: 'An egg may be released in the next 24 to 48 hours. You might notice stretchy mucus or a twinge. This is an estimate.' };
  return { title: 'Progesterone is high', body: 'You might feel bloated, tender, moody, or crave carbs. Common, not a flaw. Are you feeling any of these today?' };
}
