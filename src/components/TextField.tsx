import React, { useState } from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export function TextField({ label, error, hint, ...rest }: TextInputProps & { label: string; error?: string | null; hint?: string }) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? c.action.danger : focused ? c.orchid : c.surface.stroke;
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" tone="secondary">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.text.tertiary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[type.body, { color: c.text.primary, backgroundColor: c.surface.raised, borderColor, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, height: 52 }]}
        {...rest}
      />
      {error ? <Text variant="caption" color={c.action.danger}>{error}</Text> : hint ? <Text variant="caption" tone="tertiary">{hint}</Text> : null}
    </View>
  );
}
