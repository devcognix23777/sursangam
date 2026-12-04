import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, EmptyState, Icon, Screen, SectionHeader, Text } from '@/components';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useAuth } from '@/lib/auth';
import { useOnboarding } from '@/features/onboarding/store';

export default function Profile() {
  const { c } = useTheme();
  const { session, signOut } = useAuth();
  const ob = useOnboarding();

  if (!session) {
    return (
      <Screen>
        <Text variant="headline" style={{ marginTop: space.md }}>Your stage awaits</Text>
        <Text tone="secondary" style={{ marginTop: space.xs, marginBottom: space.xl }}>Create an account to publish, follow singers and duet with friends.</Text>
        <Button label="Create account" size="lg" full onPress={() => router.push('/(auth)/sign-up')} />
        <Button style={{ marginTop: space.sm }} label="Sign in" variant="secondary" size="lg" full onPress={() => router.push('/(auth)/sign-in')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: space.sm }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={10}><Icon name="settings" color={c.text.primary} /></Pressable>
      </View>
      <View style={{ alignItems: 'center', gap: space.xs }}>
        <View style={{ width: 104, height: 104, borderRadius: 52, borderWidth: 2, borderColor: c.orchid, padding: 3 }}>
          <View style={{ flex: 1, borderRadius: 50, overflow: 'hidden', backgroundColor: c.surface.raised, alignItems: 'center', justifyContent: 'center' }}>
            {ob.avatarUri ? <Image source={{ uri: ob.avatarUri }} style={{ width: '100%', height: '100%' }} /> : <Icon name="profile" size={40} color={c.text.tertiary} />}
          </View>
        </View>
        <Text variant="headline">{ob.displayName || ob.username || 'Singer'}</Text>
        {ob.username ? <Text tone="tertiary">@{ob.username}</Text> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: space.xs }}>
          {ob.languages.map((l) => (
            <View key={l} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: c.surface.overlay }}>
              <Text variant="caption" tone="secondary">{l}</Text>
            </View>
          ))}
        </View>
      </View>
      <SectionHeader title="Recordings" />
      <EmptyState title="Your first performance goes here" body="Published recordings show on your profile, with the audience you choose for each." />
      <Button style={{ marginTop: space.xl }} label="Sign out" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
