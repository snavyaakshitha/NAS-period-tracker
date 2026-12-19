import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { c } from './tokens';

// Thin line icons in one style (24 grid, 1.6 stroke, round ends), drawn in berry by default.
type I = { size?: number; color?: string };
const W = 1.6;
const S = ({ size = 24, children }: { size?: number; children: React.ReactNode }) => <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">{children}</Svg>;
const P = ({ d, color, fill }: { d: string; color: string; fill?: boolean }) => <Path d={d} stroke={fill ? undefined : color} fill={fill ? color : 'none'} strokeWidth={W} strokeLinecap="round" strokeLinejoin="round" />;
const make = (draw: (col: string) => React.ReactNode) => ({ size, color = c.berry }: I) => <S size={size}>{draw(color)}</S>;

// Navigation and controls
export const IconHome = make((k) => <><P color={k} d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 01-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 014 19z" /></>);
export const IconCalendar = make((k) => <><Rect x="3.8" y="5.5" width="16.4" height="14.5" rx="3" stroke={k} strokeWidth={W} /><P color={k} d="M3.8 10h16.4M8.3 3.5v4M15.7 3.5v4" /></>);
export const IconInsights = make((k) => <P color={k} d="M5 20V13M10 20V8M15 20V11M20 20V5" />);
export const IconYou = make((k) => <><Circle cx="12" cy="8.3" r="3.6" stroke={k} strokeWidth={W} /><P color={k} d="M4.8 20c1.2-3.6 3.8-5.4 7.2-5.4s6 1.8 7.2 5.4" /></>);
export const IconPlus = make((k) => <P color={k} d="M12 5v14M5 12h14" />);
export const IconBell = make((k) => <><P color={k} d="M6.5 16.5V11a5.5 5.5 0 0111 0v5.5l1.5 2H5z" /><P color={k} d="M10 20.5a2.2 2.2 0 004 0" /></>);
export const IconBack = make((k) => <P color={k} d="M15 5l-7 7 7 7" />);
export const IconClose = make((k) => <P color={k} d="M6 6l12 12M18 6L6 18" />);
export const IconChevron = make((k) => <P color={k} d="M9.5 6l6 6-6 6" />);
export const IconDown = make((k) => <P color={k} d="M6 9.5l6 6 6-6" />);
export const IconInfo = make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M12 11v5.5" /><Circle cx="12" cy="7.8" r="1" fill={k} /></>);
export const IconCheck = make((k) => <P color={k} d="M5.5 12.5l4 4 9-9.5" />);
export const IconStar = make((k) => <P color={k} d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" />);
export const IconStarFill = make((k) => <P fill color={k} d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" />);
export const IconGrid = make((k) => <><Rect x="4.5" y="4.5" width="6" height="6" rx="2" stroke={k} strokeWidth={W} /><Rect x="13.5" y="4.5" width="6" height="6" rx="2" stroke={k} strokeWidth={W} /><Rect x="4.5" y="13.5" width="6" height="6" rx="2" stroke={k} strokeWidth={W} /><Rect x="13.5" y="13.5" width="6" height="6" rx="2" stroke={k} strokeWidth={W} /></>);
export const IconLock = make((k) => <><Rect x="5.5" y="10.5" width="13" height="9" rx="2.5" stroke={k} strokeWidth={W} /><P color={k} d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" /></>);

export const IconCycle = make((k) => <><P color={k} d="M19.5 12a7.5 7.5 0 01-13.2 4.9M4.5 12a7.5 7.5 0 0113.2-4.9" /><P color={k} d="M18 3.8v3.5h-3.5M6 20.2v-3.5h3.5" /></>);

// Log Today tabs
export const IconDrop = make((k) => <P color={k} d="M12 3.8c3 4 5.5 7 5.5 10.2a5.5 5.5 0 01-11 0C6.5 10.8 9 7.8 12 3.8z" />);
export const IconSmile = make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><Circle cx="9.2" cy="10" r="0.9" fill={k} /><Circle cx="14.8" cy="10" r="0.9" fill={k} /><P color={k} d="M8.6 14c1.8 2.2 5 2.2 6.8 0" /></>);
export const IconMoon = make((k) => <P color={k} d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z" />);
export const IconNote = make((k) => <><P color={k} d="M19 13v5.5a1.5 1.5 0 01-1.5 1.5h-12A1.5 1.5 0 014 18.5v-12A1.5 1.5 0 015.5 5H11" /><P color={k} d="M17.5 3.8l2.7 2.7-8 8-3.4.7.7-3.4z" /></>);
export const IconSymptoms = make((k) => <><P color={k} d="M12 19.5s-7.5-4.5-7.5-10A4 4 0 0112 7.2a4 4 0 017.5 2.3c0 5.5-7.5 10-7.5 10z" /><P color={k} d="M9.5 10.5c.8.9 1.6 1.3 2.5 1.3s1.7-.4 2.5-1.3M12 11.8V15" /></>);

// Today at a glance
export const IconBolt = make((k) => <P color={k} d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12z" />);
export const IconTarget = make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><Circle cx="12" cy="12" r="5" stroke={k} strokeWidth={W} /><Circle cx="12" cy="12" r="1.6" fill={k} /></>);
export const IconSparkle = make((k) => <><P color={k} d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z" /><P color={k} d="M17.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></>);
export const IconBowl = make((k) => <><P color={k} d="M3.8 11.5h16.4a8.2 8.2 0 01-16.4 0z" /><P color={k} d="M9 8.5c0-1.5 1-1.5 1-3M13 8.5c0-1.5 1-1.5 1-3" /></>);
export const IconComfort = make((k) => <><P color={k} d="M7 8.5h10v9a3 3 0 01-3 3h-4a3 3 0 01-3-3z" /><P color={k} d="M10 8.5V6.5h4v2M9.5 13.5c1.6 1.4 3.4 1.4 5 0" /></>);

// Explore
export const IconLog = make((k) => <><Rect x="4.5" y="5" width="15" height="15" rx="2.6" stroke={k} strokeWidth={W} /><P color={k} d="M4.5 9.5h15M9 3.5v3M15 3.5v3M8.5 14l2.2 2.2 4.8-4.7" /></>);
export const IconUterus = make((k) => <><P color={k} d="M9 9.2c0-2 1.3-3.2 3-3.2s3 1.2 3 3.2c0 3-1.4 5-2 6.2V19h-2v-3.6c-.6-1.2-2-3.2-2-6.2z" /><P color={k} d="M9 8.4C7.5 7 5.8 6.5 4.3 7.6c-.9.7-.6 2.2.6 2.4M15 8.4c1.5-1.4 3.2-1.9 4.7-.8.9.7.6 2.2-.6 2.4" /><Circle cx="4.3" cy="11.6" r="1.6" stroke={k} strokeWidth={W} /><Circle cx="19.7" cy="11.6" r="1.6" stroke={k} strokeWidth={W} /></>);
export const IconChart = make((k) => <><P color={k} d="M4 19.5h16" /><P color={k} d="M4.5 16c2.5 0 3.5-9 6.5-9s4 8 6 8 2.5-3 3-4" /></>);
export const IconDumbbell = make((k) => <><P color={k} d="M7.5 12h9" /><Rect x="4.5" y="8" width="3" height="8" rx="1.2" stroke={k} strokeWidth={W} /><Rect x="16.5" y="8" width="3" height="8" rx="1.2" stroke={k} strokeWidth={W} /><P color={k} d="M3 10.5v3M21 10.5v3" /></>);

// Symptom library
const sym = {
  cramps: IconUterus,
  bloating: make((k) => <P color={k} d="M9.5 4c0 3-2.5 3.5-3 6.5-.6 3.6 1.6 7 5.6 7.5 3.2.4 5.9-1.5 5.9-4.4 0-2.6-2.3-3.6-4.3-3.4-1.3.1-2.2 1-3.3 1M10 18c-.4 1-1.2 1.6-2.4 2" />),
  headache: make((k) => <><P color={k} d="M9 20v-3.2c-2.4-1.2-4-3.6-4-6.3A7 7 0 0112 3.5c1.2 0 2.3.3 3.3.8M16.5 20v-2.5h1.7a1.3 1.3 0 001.3-1.3V14l1.2-.6-1.3-2.8" /><P color={k} d="M17.8 4.5l-2.3 3.8h3l-2.3 3.8" /></>),
  breast: make((k) => <><P color={k} d="M3.5 8.5c0 4.5 3 7.5 6 7.5 1.2 0 2-.5 2.5-1.2.5.7 1.3 1.2 2.5 1.2 3 0 6-3 6-7.5" /><Circle cx="8.5" cy="12.3" r="0.8" fill={k} /><Circle cx="15.5" cy="12.3" r="0.8" fill={k} /></>),
  acne: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><Circle cx="8.8" cy="9.5" r="0.9" fill={k} /><Circle cx="15" cy="13.8" r="0.9" fill={k} /><Circle cx="9.5" cy="15" r="0.7" fill={k} /><Circle cx="14.6" cy="8.6" r="0.6" fill={k} /></>),
  tired: make((k) => <><Rect x="3.5" y="8" width="15" height="8.5" rx="2.2" stroke={k} strokeWidth={W} /><P color={k} d="M20.5 10.8v3M6.5 11v2.5" /></>),
  backache: make((k) => <><P color={k} d="M12 3v18" /><P color={k} d="M9 5.5h6M8.5 9h7M8.5 12.5h7M9 16h6M10 19.5h4" /></>),
  nausea: make((k) => <P color={k} d="M4 8c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1 4-.5M4 12.5c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1 4-.5M4 17c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1 4-.5" />),
  cravings: make((k) => <><P color={k} d="M6 12.5h12l-1.4 7a1.5 1.5 0 01-1.5 1.2H8.9a1.5 1.5 0 01-1.5-1.2z" /><P color={k} d="M5.5 12.5c-.5-2.5 1.5-4.5 3.5-4 .6-2 2-3 3-3s2.4 1 3 3c2-.5 4 1.5 3.5 4" /><P color={k} d="M10 15.5v2.5M14 15.5v2.5" /></>),
  constipation: make((k) => <><Rect x="5" y="9" width="14" height="10" rx="2.5" stroke={k} strokeWidth={W} /><P color={k} d="M5 13h14M9 9V6.5a3 3 0 016 0V9" /></>),
  diarrhea: make((k) => <><P color={k} d="M6 6h12v3a6 6 0 01-12 0z" /><P color={k} d="M9 14.5L8 20h8l-1-5.5" /></>),
  moodswings: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M8.5 14.5c1 1.2 2.2 1.2 3.5 0s2.5-1.2 3.5 0M9 9.8h.01M15 9.8h.01" /></>),
  irritable: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M7.8 8.5l2.4 1.2M16.2 8.5l-2.4 1.2M9 16c1.8-1.5 4.2-1.5 6 0" /></>),
  anxious: make((k) => <><P color={k} d="M6 19c-1-1.5-1.5-3.5-1.5-5.5A7.5 7.5 0 0119.5 12" /><P color={k} d="M10 15.5c1-1 2-1 3 0s2 1 3 0 2-1 3 0M10 19c1-1 2-1 3 0s2 1 3 0" /></>),
  lowmood: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><Circle cx="9.2" cy="10" r="0.9" fill={k} /><Circle cx="14.8" cy="10" r="0.9" fill={k} /><P color={k} d="M8.8 16.2c1.8-1.8 4.6-1.8 6.4 0" /></>),
  tearful: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M8 10h2.4M13.6 10H16M9.5 16h5" /><P color={k} d="M8.6 12.5c.6.9.9 1.4.9 1.9a.9.9 0 01-1.8 0c0-.5.3-1 .9-1.9z" /></>),
  oilyskin: make((k) => <><P color={k} d="M9 4c2 2.6 3.6 4.5 3.6 6.6a3.6 3.6 0 01-7.2 0C5.4 8.5 7 6.6 9 4z" /><P color={k} d="M16.5 12.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" /></>),
  dryskin: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M7.5 9l3 2-1.5 2.5 3 2M14 7.5l1 2.5 2.5.5" /></>),
  hair: make((k) => <P color={k} d="M6 20c-2-5 0-12 4-15M10 20c-1.5-4.5 0-10 3.5-13.5M14 20c-1-3.5.5-7.5 4-10M17.5 20c-.3-2 .5-4 2.5-5.5" />),
  insomnia: make((k) => <><P color={k} d="M17 14.5A6.5 6.5 0 018.8 6.3a6.5 6.5 0 108.2 8.2z" /><P color={k} d="M15 4.5h3.5L15 8.5h3.5" /></>),
  libido: make((k) => <P color={k} d="M12 19.5s-7.5-4.5-7.5-10A4 4 0 0112 7.2a4 4 0 017.5 2.3c0 5.5-7.5 10-7.5 10z" />),
  lowlibido: make((k) => <><P color={k} d="M12 19.5s-7.5-4.5-7.5-10A4 4 0 0112 7.2a4 4 0 017.5 2.3c0 5.5-7.5 10-7.5 10z" /><P color={k} d="M9 12h6" /></>),
  hotflash: make((k) => <><P color={k} d="M10 14.5V5.5a2 2 0 014 0v9a3.6 3.6 0 11-4 0z" /><P color={k} d="M17.5 5v4M15.5 7h4" /></>),
  dizzy: make((k) => <P color={k} d="M12 12.5a1 1 0 11.1-2 3 3 0 11-3 3.2 5 5 0 115.4-5.3A7 7 0 1112 19.5" />),
  twinge: make((k) => <><Circle cx="12" cy="12" r="3.5" stroke={k} strokeWidth={W} /><P color={k} d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" /></>),
  spotting: make((k) => <><P color={k} d="M8 6c1.6 2.1 3 3.7 3 5.3a3 3 0 01-6 0C5 9.7 6.4 8.1 8 6z" /><P color={k} d="M16 11c1.4 1.8 2.5 3.1 2.5 4.5a2.5 2.5 0 01-5 0c0-1.4 1.1-2.7 2.5-4.5z" /></>),
  musclepain: IconDumbbell,
  joint: make((k) => <><Circle cx="12" cy="12" r="3" stroke={k} strokeWidth={W} /><P color={k} d="M9.8 9.8L5 5M14.2 14.2L19 19M4 7l3-3M17 20l3-3" /></>),
  brainfog: make((k) => <P color={k} d="M7 17.5h10a3.5 3.5 0 00.4-7A5.5 5.5 0 006.8 9.2 4.2 4.2 0 007 17.5zM8 20.5h8" />),
  discharge: make((k) => <><P color={k} d="M12 4c2.6 3.4 4.6 6 4.6 8.6a4.6 4.6 0 01-9.2 0C7.4 10 9.4 7.4 12 4z" /><P color={k} d="M10 13.5c.3 1 1 1.6 2 1.6" /></>),
  appetite: IconBowl,
  stressed: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M8 9.3l2 1M16 9.3l-2 1M8.5 15.5h7" /></>),
  happy: IconSmile,
  calm: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M8 10.2c.6-.6 1.6-.6 2.2 0M13.8 10.2c.6-.6 1.6-.6 2.2 0M9 14.5c1.6 1.4 4.4 1.4 6 0" /></>),
  energised: IconBolt,
  sensitive: make((k) => <P color={k} d="M12 19.5s-7.5-4.5-7.5-10A4 4 0 0112 7.2a4 4 0 017.5 2.3c0 5.5-7.5 10-7.5 10zM10 11.5c.6.6 1.3.9 2 .9" />),
  focus: IconTarget,
  skinglow: IconSparkle,
  custom: make((k) => <><Circle cx="12" cy="12" r="8.5" stroke={k} strokeWidth={W} /><P color={k} d="M12 8v8M8 12h8" /></>),
} as const;
export type SymptomIconId = keyof typeof sym;
export function SymptomIcon({ id, size, color }: I & { id: string }) {
  const Ic = (sym as Record<string, (p: I) => React.ReactElement>)[id] ?? sym.custom;
  return <Ic size={size} color={color} />;
}

/** The "m" mark on a berry tile, as in the app icon. */
export function MonogramTile({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x="0" y="0" width="40" height="40" rx="11" fill={c.berry} />
      <Path d="M10.5 28V18.2c0-2.6 1.7-4.2 3.9-4.2s3.6 1.6 3.6 4.2V28M18 18.2c0-2.6 1.7-4.2 3.9-4.2s3.6 1.6 3.6 4.2V25c0 1.8.9 3 2.6 3" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

// Settings
export const IconCloud = make((k) => <P color={k} d="M7 18.5h10a4 4 0 00.6-7.95A5.5 5.5 0 006.9 9.3 4.6 4.6 0 007 18.5z" />);
export const IconHeart = make((k) => <P color={k} d="M12 19.5s-7.5-4.5-7.5-10A4 4 0 0112 7.2a4 4 0 017.5 2.3c0 5.5-7.5 10-7.5 10z" />);
export const IconShare = make((k) => <><P color={k} d="M12 3.8v11M8 7.5l4-3.7 4 3.7" /><P color={k} d="M7 11H5.5v9h13v-9H17" /></>);
export const IconStethoscope = make((k) => <><P color={k} d="M6 4v5a4 4 0 008 0V4" /><P color={k} d="M10 13v2.5a4.5 4.5 0 009 0V13" /><Circle cx="19" cy="11" r="2" stroke={k} strokeWidth={W} /></>);
export const IconText = make((k) => <P color={k} d="M5 7V5h14v2M12 5v14M9 19h6" />);
export const IconZoomIn = make((k) => <><Circle cx="10.5" cy="10.5" r="6" stroke={k} strokeWidth={W} /><P color={k} d="M15 15l5 5M8 10.5h5M10.5 8v5" /></>);
export const IconZoomOut = make((k) => <><Circle cx="10.5" cy="10.5" r="6" stroke={k} strokeWidth={W} /><P color={k} d="M15 15l5 5M8 10.5h5" /></>);
