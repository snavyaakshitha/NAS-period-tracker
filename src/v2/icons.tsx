import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { c } from './tokens';

type I = { size?: number; color?: string };
const S = ({ size = 24, children }: { size?: number; children: React.ReactNode }) => <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">{children}</Svg>;

export const IconToday = ({ size, color = c.ink }: I) => <S size={size}><Circle cx="12" cy="12" r="8" stroke={color} strokeWidth={1.6} /><Circle cx="12" cy="12" r="2.6" fill={color} /></S>;
export const IconCalendar = ({ size, color = c.ink }: I) => <S size={size}><Rect x="4" y="5.5" width="16" height="14" rx="3" stroke={color} strokeWidth={1.6} /><Path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke={color} strokeWidth={1.6} strokeLinecap="round" /></S>;
export const IconYou = ({ size, color = c.ink }: I) => <S size={size}><Circle cx="12" cy="8.5" r="3.5" stroke={color} strokeWidth={1.6} /><Path d="M5 19.5c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" stroke={color} strokeWidth={1.6} strokeLinecap="round" /></S>;
export const IconClose = ({ size, color = c.ink }: I) => <S size={size}><Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke={color} strokeWidth={1.7} strokeLinecap="round" /></S>;
export const IconArrow = ({ size, color = c.ink }: I) => <S size={size}><Path d="M5 12h13M13 7l5 5-5 5" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></S>;
export const IconLock = ({ size, color = c.ink }: I) => <S size={size}><Rect x="5.5" y="10.5" width="13" height="9" rx="2.5" stroke={color} strokeWidth={1.6} /><Path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" stroke={color} strokeWidth={1.6} /></S>;
export const IconApple = ({ size = 18, color = '#fff' }: I) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path fill={color} d="M16.37 12.6c-.02-2.2 1.8-3.27 1.88-3.32-1.03-1.5-2.62-1.7-3.18-1.72-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.05 1.6 2.23 2.73 2.19 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.32-3.5zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.49 2.56-1.23z" /></Svg>
);
/** App mark: a thin cycle ring with the egg on it. */
export const Mark = ({ size = 56 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 56 56"><Circle cx="28" cy="28" r="20" stroke={c.ink} strokeWidth={1.6} fill="none" /><Path d="M28 8a20 20 0 0 1 17.3 10" stroke={c.rose} strokeWidth={3} strokeLinecap="round" fill="none" /><Circle cx="45.3" cy="18" r="4.2" fill={c.surface} stroke={c.rose} strokeWidth={1.8} /></Svg>
);
