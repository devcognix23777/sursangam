import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Chip, Screen } from '@/components';
import { space } from '@/theme/tokens';
import { GENRES, useOnboarding } from '@/features/onboarding/store';
import { Steps } from '@/features/onboarding/Steps';

export default function MusicStep() {
  const { genres, toggle } = useOnboarding();
  return (
    <Screen>
      <Steps step={3} title="Your sound" body="Choose at least three styles." />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
        {GENRES.map((g) => <Chip key={g} label={g} selected={genres.includes(g)} onPress={() => toggle('genres', g)} />)}
      </View>
      <Button style={{ marginTop: space.xl }} label="Continue" size="lg" full disabled={genres.length < 3} onPress={() => router.push('/(onboarding)/permissions')} />
    </Screen>
  );
}
