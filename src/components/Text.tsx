import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { type, TypeVariant } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'inverse';
export type AppTextProps = TextProps & { variant?: TypeVariant; tone?: Tone; color?: string; align?: 'left' | 'center' | 'right' };

export function Text({ variant = 'body', tone = 'primary', color, align, style, ...rest }: AppTextProps) {
  const { c } = useTheme();
  return (
    <RNText
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[type[variant], { color: color ?? c.text[tone], textAlign: align }, style]}
    />
  );
}
