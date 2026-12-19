import { Platform } from 'react-native';

// Monthlies v2: light, calm, adult. Strawberry and matcha survive only as muted accents.
export const c = {
  bg: '#FBF8F4',
  surface: '#FFFFFF',
  ink: '#2A2421',
  inkSoft: '#6F6560', // 5.6:1 on bg
  inkFaint: '#A59B94',
  line: '#ECE5DD',
  rose: '#B9475C', // primary accent, 5.3:1 on bg
  roseSoft: '#F7E7E9',
  lining: '#E9A9B2',
  liningDeep: '#D88894',
  sage: '#6F8B69',
  sageSoft: '#E9EFE5',
  gold: '#C9963A',
  goldSoft: '#F8EEDA',
  clay: '#B0806F',
  black: '#000000',
};

export const phaseTint = { menstrual: c.rose, follicular: c.sage, ovulation: c.gold, luteal: c.clay } as const;

export const serif = Platform.select({ ios: 'Charter', android: 'serif', default: 'Charter, "Bitstream Charter", Georgia, serif' });
export const sans = Platform.select({ ios: undefined, android: undefined, default: 'Inter, -apple-system, system-ui, sans-serif' });

export const r = { sm: 12, md: 18, lg: 24, pill: 999 };
