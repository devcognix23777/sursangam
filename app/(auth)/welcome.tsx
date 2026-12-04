import React from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Button, Icon, Screen, Text, Wordmark } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useOnboarding } from '@/features/onboarding/store';
import { t } from '@/i18n';

/** A five-line musical staff with a single sung phrase crossing it: the welcome's only illustration. */
function Staff() {
  const { c } = useTheme();
  return (
    <Svg width="100%" height={150} viewBox="0 0 360 150" preserveAspectRatio="none">
      {[30, 50, 70, 90, 110].map((y) => <Path key={y} d={`M0 ${y} H360`} stroke={c.surface.stroke} strokeWidth={1} />)}
      <Path d="M0 100 C60 100 80 30 140 40 S220 120 270 70 S330 30 360 45" stroke={c.orchid} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M0 106 C60 106 80 42 140 52 S220 128 270 80 S330 42 360 56" stroke={c.teal} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

export default function Welcome() {
  const { c } = useTheme();
  const setGuest = useOnboarding((s) => s.set);
  return (
    <Screen scroll={false} style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingTop: space.lg }}>
        <Wordmark />
        <View style={{ flex: 1, justifyContent: 'center', gap: space.lg }}>
          <Staff />
          <Text variant="display" style={{ fontSize: 40, lineHeight: 46 }}>{t.welcome.title}</Text>
          <Text tone="secondary" style={{ maxWidth: 320 }}>{t.welcome.body}</Text>
        </View>
        <View style={{ gap: space.sm, paddingBottom: space.lg }}>
          <Button label={t.welcome.create} size="lg" full onPress={() => router.push('/(auth)/sign-up')} />
          <Button label={t.welcome.signIn} variant="secondary" size="lg" full onPress={() => router.push('/(auth)/sign-in')} />
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => { setGuest({ guest: true }); router.replace('/(tabs)'); }}
            style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 12 }}>
            <Text variant="bodyStrong" tone="secondary">Look around first</Text>
            <Icon name="chevron-right" color={c.text.secondary} size={18} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}
