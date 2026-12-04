import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Icon, Screen, Text } from '@/components';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, paddingHorizontal: space.md }}>
      <Text style={{ flex: 1 }}>{label}</Text>
      <Icon name="chevron-right" color={c.text.tertiary} size={20} />
    </Pressable>
  );
}

export default function Settings() {
  const { c } = useTheme();
  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ paddingVertical: space.md, alignSelf: 'flex-start' }}>
        <Icon name="chevron-left" color={c.text.primary} />
      </Pressable>
      <Text variant="headline" style={{ marginBottom: space.lg }}>Settings</Text>
      <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.raised, borderWidth: 1, borderColor: c.surface.stroke }}>
        <Row label="App permissions" onPress={() => Linking.openSettings()} />
      </View>
      <Text variant="caption" tone="tertiary" style={{ marginTop: space.lg }}>Privacy policy, terms and account deletion are added before public release (see docs/SECURITY_CHECKLIST.md).</Text>
    </Screen>
  );
}
