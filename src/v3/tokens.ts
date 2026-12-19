import { Platform } from 'react-native';
import { PhaseId } from '../engine/cycle';

// monthlies v3: strawberry-milk pink, ceremonial matcha, frosted glass. Berry is for words, used sparingly.
export const c = {
  bg: '#F7DDE3',
  bgTop: '#FBEAEE',
  bgBottom: '#F4D3DB',
  glass: 'rgba(255,255,255,0.62)',
  glassStrong: 'rgba(255,255,255,0.82)',
  glassEdge: 'rgba(255,255,255,0.9)',
  glassShade: '#C98A9B',
  berry: '#8E2445', // headings and the main button. 7:1 on bg.
  berryDeep: '#6E1834',
  berrySoft: '#F3C9D3',
  ink: '#3D2230',
  inkSoft: '#6E4C5B', // 5.6:1 on bg
  inkFaint: '#9C7A88',
  line: 'rgba(142,36,69,0.14)',
  matcha: '#7E9F45',
  matchaDeep: '#56752A', // text-safe matcha
  matchaSoft: '#E3EBCB',
  gold: '#E2A93B',
  goldDeep: '#9A6A12',
  goldSoft: '#F7E6BF',
  lavender: '#B39AD8',
  lavenderDeep: '#6B4F9A',
  lavenderSoft: '#E9E0F6',
  pink: '#E46C8A',
  pinkDeep: '#B23A5C',
  pinkSoft: '#F9D6DF',
  white: '#FFFFFF',
};

export const phase = {
  menstrual: { main: c.pink, deep: c.pinkDeep, soft: c.pinkSoft },
  follicular: { main: c.matcha, deep: c.matchaDeep, soft: c.matchaSoft },
  ovulation: { main: c.gold, deep: c.goldDeep, soft: c.goldSoft },
  luteal: { main: c.lavender, deep: c.lavenderDeep, soft: c.lavenderSoft },
} satisfies Record<PhaseId, { main: string; deep: string; soft: string }>;

/** Hormone colours, the same everywhere in the app. */
export const hormone = {
  estrogen: { main: '#E46C8A', label: 'Estrogen' },
  progesterone: { main: '#9F82D0', label: 'Progesterone' },
  lh: { main: '#E2A93B', label: 'LH' },
  fsh: { main: '#7E9F45', label: 'FSH' },
} as const;
export type HormoneId = keyof typeof hormone;

export const serif = Platform.select({ web: '"Playfair Display", Georgia, serif', ios: 'Georgia', default: 'serif' });
export const sans = Platform.select({ web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif', default: undefined });

export const r = { sm: 12, md: 18, lg: 24, xl: 30, pill: 999 };
