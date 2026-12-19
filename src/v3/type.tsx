import React from 'react';
import { Text, TextProps } from 'react-native';
import { c, sans, serif } from './tokens';
import { useScale } from '../state/ui';

type P = TextProps & { size?: number; color?: string; weight?: '400' | '500' | '600' | '700'; italic?: boolean; center?: boolean };

/** Display serif for headings and the big moments. */
export function Title({ size = 26, color = c.berry, weight = '600', italic, center, style, ...rest }: P) {
  const s = useScale();
  return <Text accessibilityRole="header" {...rest} style={[{ fontFamily: serif, fontSize: size * s, lineHeight: size * s * 1.18, color, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', textAlign: center ? 'center' : undefined }, style]} />;
}

/** Serif body text (warm, used for short explanations). */
export function Say({ size = 17, color = c.ink, weight = '500', italic, center, style, ...rest }: P) {
  const s = useScale();
  return <Text {...rest} style={[{ fontFamily: serif, fontSize: size * s, lineHeight: size * s * 1.35, color, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', textAlign: center ? 'center' : undefined }, style]} />;
}

/** Interface text in the system sans. */
export function Ui({ size = 15, color = c.ink, weight = '400', center, style, ...rest }: P) {
  const s = useScale();
  return <Text {...rest} style={[{ fontFamily: sans, fontSize: size * s, lineHeight: size * s * 1.35, color, fontWeight: weight, textAlign: center ? 'center' : undefined }, style]} />;
}
