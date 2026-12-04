import React from 'react';
import { View } from 'react-native';
import { space } from '@/theme/tokens';
import { Text } from './Text';

export function SectionHeader({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return (
    <View style={{ marginTop: space.xl, marginBottom: space.sm, gap: 2 }}>
      {eyebrow ? <Text variant="overline" tone="accent">{eyebrow.toUpperCase()}</Text> : null}
      <Text variant="title">{title}</Text>
    </View>
  );
}
