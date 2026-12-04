import React from 'react';
import { View } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/components';

export function Steps({ step, total = 4, title, body }: { step: number; total?: number; title: string; body: string }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: space.sm, marginTop: space.lg, marginBottom: space.xl }}>
      <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${step} of ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: radius.pill, backgroundColor: i < step ? c.orchid : c.surface.stroke }} />
        ))}
      </View>
      <Text variant="overline" tone="tertiary" style={{ marginTop: space.md }}>STEP {step} OF {total}</Text>
      <Text variant="headline">{title}</Text>
      <Text tone="secondary">{body}</Text>
    </View>
  );
}
