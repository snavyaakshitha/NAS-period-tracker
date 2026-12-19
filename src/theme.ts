// Strawberry matcha design tokens.
export const colors = {
  cream: '#FFF7EA',
  creamDeep: '#FBEBD3',
  matcha: '#A8C686',
  matchaDeep: '#5F8043', // darker matcha: AA contrast for text on cream
  matchaMoss: '#7C9E5A',
  strawberry: '#E85D75',
  strawberryDeep: '#B83A54', // AA text on cream
  strawberrySoft: '#F8C9D1',
  oat: '#E7D8C3',
  oatDeep: '#CDB89A',
  cocoa: '#4B3A32',
  cocoaSoft: '#7A675C',
  gold: '#E9A93B',
  goldSoft: '#F6D58A',
  white: '#FFFFFF',
};

export const radius = { sm: 10, md: 18, lg: 26, pill: 999 };
export const space = (n: number) => n * 4;

// Hormone ribbon colours (spec section 5).
export const hormoneColors = {
  estrogen: colors.matcha,
  progesterone: '#9A4A52', // strawberry-cocoa
  lh: '#FF3D63', // bright strawberry spike
  fsh: colors.oatDeep,
};

export const phaseColors = {
  menstrual: colors.strawberry,
  follicular: colors.matcha,
  ovulation: colors.gold,
  luteal: '#B77A6E',
} as const;

export const fonts = {
  // Rounded system stacks; no network font download needed (offline-first).
  heading: { fontFamily: 'ui-rounded, "SF Pro Rounded", "Nunito", "Quicksand", system-ui, sans-serif', fontWeight: '800' as const },
  body: { fontFamily: 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif' },
};
