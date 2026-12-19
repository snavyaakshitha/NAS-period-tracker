import React from 'react';
import { Text, TextProps } from 'react-native';
import { c, sans, serif } from './tokens';
import { useScale } from '../state/ui';

type P = TextProps & { size?: number; color?: string; weight?: '400' | '500' | '600' | '700'; italic?: boolean };

/** What Monthlies "says" to you: serif, warm. */
export function Say({ size = 22, color = c.ink, weight = '400', italic, style, ...rest }: P) {
  const s = useScale();
  return <Text {...rest} style={[{ fontFamily: serif, fontSize: size * s, lineHeight: size * s * 1.3, color, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', letterSpacing: -0.2 }, style]} />;
}

/** Interface text: system sans. */
export function Ui({ size = 15, color = c.ink, weight = '400', style, ...rest }: P) {
  const s = useScale();
  return <Text {...rest} style={[{ fontFamily: sans, fontSize: size * s, lineHeight: size * s * 1.4, color, fontWeight: weight }, style]} />;
}

/** Small caps label. */
export function Label({ color = c.inkSoft, style, children, ...rest }: P) {
  const s = useScale();
  return <Text {...rest} style={[{ fontFamily: sans, fontSize: 12 * s, letterSpacing: 1.1, fontWeight: '600', color, textTransform: 'uppercase' }, style]}>{children}</Text>;
}
