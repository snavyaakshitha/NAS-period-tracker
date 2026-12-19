import React, { createContext, useContext } from 'react';
import { PixelRatio, Text as RNText, TextProps } from 'react-native';
import { colors, fonts } from '../theme';
import { useStore } from './store';

const Scale = createContext(1);
export const ScaleProvider = Scale.Provider;
export const useScale = () => useContext(Scale);

export function T({ style, size = 16, weight, color = colors.cocoa, children, ...rest }: TextProps & { size?: number; weight?: 'bold' | 'regular'; color?: string }) {
  const s = useScale();
  return (
    <RNText
      {...rest}
      style={[fonts.body, { fontSize: size * s, lineHeight: size * s * 1.45, color }, weight === 'bold' && { fontWeight: '800' }, style]}
    >{children}</RNText>
  );
}

export function H({ style, size = 24, color = colors.cocoa, children, ...rest }: TextProps & { size?: number; color?: string }) {
  const s = useScale();
  return <RNText accessibilityRole="header" {...rest} style={[fonts.heading, { fontSize: size * s, lineHeight: size * s * 1.25, color }, style]}>{children}</RNText>;
}

export const useReduceMotion = () => useStore().data.settings.reduceMotion;
void PixelRatio;
