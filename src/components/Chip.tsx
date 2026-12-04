import React from 'react';
import { Pressable } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: space.md, height: 38, justifyContent: 'center', borderRadius: radius.pill,
        backgroundColor: selected ? c.amethyst : c.surface.raised,
        borderWidth: 1, borderColor: selected ? c.amethyst : c.surface.stroke,
      }}
    >
      <Text variant="label" color={selected ? c.white : c.text.secondary}>{label}</Text>
    </Pressable>
  );
}
