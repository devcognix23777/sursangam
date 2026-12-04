import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Chip, Screen } from '@/components';
import { space } from '@/theme/tokens';
import { LANGUAGES, useOnboarding } from '@/features/onboarding/store';
import { Steps } from '@/features/onboarding/Steps';

export default function LanguagesStep() {
  const { languages, toggle } = useOnboarding();
  return (
    <Screen>
      <Steps step={2} title="What do you sing in?" body="Pick every language you love. We'll shape Discover around them." />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
        {LANGUAGES.map((l) => <Chip key={l} label={l} selected={languages.includes(l)} onPress={() => toggle('languages', l)} />)}
      </View>
      <Button style={{ marginTop: space.xl }} label="Continue" size="lg" full disabled={languages.length === 0} onPress={() => router.push('/(onboarding)/music')} />
    </Screen>
  );
}
