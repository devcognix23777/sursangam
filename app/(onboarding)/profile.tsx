import React, { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Button, Icon, Screen, Text, TextField } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useOnboarding } from '@/features/onboarding/store';
import { validateUsername } from '@/lib/validation';
import { Steps } from '@/features/onboarding/Steps';

export default function ProfileStep() {
  const { c } = useTheme();
  const s = useOnboarding();
  const [error, setError] = useState<string | null>(null);

  async function pickPhoto() {
    // System photo picker: no broad library permission needed on modern Android/iOS.
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
    if (!r.canceled) s.set({ avatarUri: r.assets[0].uri });
  }

  function next() {
    const e = validateUsername(s.username);
    setError(e);
    if (!e) router.push('/(onboarding)/languages');
  }

  return (
    <Screen>
      <Steps step={1} title="Your stage name" body="This is how other singers find and credit you." />
      <Pressable accessibilityRole="button" accessibilityLabel="Choose profile photo" onPress={pickPhoto} style={{ alignSelf: 'center', marginBottom: space.lg }}>
        <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: c.surface.raised, borderWidth: 1, borderColor: c.surface.strokeStrong, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {s.avatarUri ? <Image source={{ uri: s.avatarUri }} style={{ width: 112, height: 112 }} /> : <Icon name="profile" size={40} color={c.text.tertiary} />}
        </View>
        <Text variant="label" tone="accent" align="center" style={{ marginTop: space.xs }}>{s.avatarUri ? 'Change photo' : 'Add photo'}</Text>
      </Pressable>
      <View style={{ gap: space.md }}>
        <TextField label="Username" value={s.username} onChangeText={(v) => s.set({ username: v.toLowerCase() })} autoCapitalize="none" autoCorrect={false} error={error} hint="3–24 characters: a–z, 0–9, _ or ." />
        <TextField label="Display name" value={s.displayName} onChangeText={(v) => s.set({ displayName: v.slice(0, 50) })} />
        <Button label="Continue" size="lg" full onPress={next} />
      </View>
    </Screen>
  );
}
