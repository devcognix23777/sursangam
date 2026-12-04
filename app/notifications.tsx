import React from 'react';
import { Pressable } from 'react-native';
import { router } from 'expo-router';
import { EmptyState, Icon, Screen, Text } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

export default function Notifications() {
  const { c } = useTheme();
  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ paddingVertical: space.md, alignSelf: 'flex-start' }}>
        <Icon name="chevron-left" color={c.text.primary} />
      </Pressable>
      <Text variant="headline">Notifications</Text>
      <Text tone="secondary" style={{ marginVertical: space.lg }}>Duet invites, comments and friend requests.</Text>
      <EmptyState motif="double-bar" title="All quiet backstage" body="You’re all caught up." />
    </Screen>
  );
}
