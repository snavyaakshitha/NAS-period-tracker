import { Platform } from 'react-native';

// Older (v2) components still use these names; the values now follow the v3 strawberry-milk and matcha look.
export const c = {
  bg: '#F7DDE3',
  surface: 'rgba(255,255,255,0.82)',
  ink: '#3D2230',
  inkSoft: '#6E4C5B', // 5.6:1 on bg
  inkFaint: '#9C7A88',
  line: 'rgba(142,36,69,0.14)',
  rose: '#8E2445', // primary accent, 5.3:1 on bg
  roseSoft: '#F3C9D3',
  lining: '#E46C8A',
  liningDeep: '#B23A5C',
  sage: '#56752A',
  sageSoft: '#E3EBCB',
  gold: '#E2A93B',
  goldSoft: '#F7E6BF',
  clay: '#6B4F9A',
  black: '#000000',
};

export const phaseTint = { menstrual: c.rose, follicular: c.sage, ovulation: c.gold, luteal: c.clay } as const;

export const serif = Platform.select({ web: '"Playfair Display", Georgia, serif', ios: 'Georgia', default: 'serif' });
export const sans = Platform.select({ web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif', default: undefined });

export const r = { sm: 12, md: 18, lg: 24, pill: 999 };
