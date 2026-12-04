import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';
import { Button } from './Button';

/** Empty states draw a quiet staff line + resting waveform instead of a generic illustration. */
export function EmptyState({ title, body, actionLabel, onAction }: { title: string; body: string; actionLabel?: string; onAction?: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: c.surface.raised, borderRadius: radius.lg, borderWidth: 1, borderColor: c.surface.stroke, padding: space.lg, gap: space.sm }}>
      <Svg width="100%" height={36} viewBox="0 0 300 36" preserveAspectRatio="none">
        <Path d="M0 18 H110 Q120 18 124 10 T134 18 T144 26 T154 18 T164 14 T174 18 H300" stroke={c.amethyst} strokeWidth={1.5} fill="none" strokeLinecap="round" />
      </Svg>
      <Text variant="title">{title}</Text>
      <Text tone="secondary">{body}</Text>
      {actionLabel && onAction ? <View style={{ marginTop: space.xs, alignItems: 'flex-start' }}><Button label={actionLabel} variant="secondary" onPress={onAction} /></View> : null}
    </View>
  );
}
