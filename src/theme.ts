// Strawberry matcha design tokens.
export const colors = {
  // v3 values: older screens pick up the pink and matcha glass look through these.
  cream: 'rgba(255,255,255,0.7)',
  creamDeep: '#F7E3E8',
  matcha: '#E3EBCB',
  matchaDeep: '#56752A',
  matchaMoss: '#7E9F45',
  strawberry: '#8E2445',
  strawberryDeep: '#8E2445',
  strawberrySoft: '#F9D6DF',
  oat: '#F1E4E8',
  oatDeep: '#D9BFC8',
  cocoa: '#3D2230',
  cocoaSoft: '#6E4C5B',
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
  menstrual: '#E46C8A',
  follicular: '#A9C46F',
  ovulation: '#E2A93B',
  luteal: '#B39AD8',
} as const;

export const fonts = {
  // Rounded system stacks; no network font download needed (offline-first).
  heading: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: '600' as const },
  body: { fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif' },
};
