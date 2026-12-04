import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Icon, Screen, Text, TextField } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useAuth } from '@/lib/auth';
import { validateEmail } from '@/lib/validation';
import { t } from '@/i18n';

export default function ForgotPassword() {
  const { c } = useTheme();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const e = validateEmail(email);
    setError(e);
    if (e) return;
    setBusy(true);
    const err = await resetPassword(email);
    setBusy(false);
    // Same message whether or not the account exists (no account enumeration).
    if (err && err.includes('server')) setError(err); else setSent(true);
  }

  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ paddingVertical: space.md, alignSelf: 'flex-start' }}>
        <Icon name="chevron-left" color={c.text.primary} />
      </Pressable>
      <Text variant="headline">Reset your password</Text>
      <View style={{ gap: space.md, marginTop: space.xl }}>
        <TextField label={t.auth.email} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={error} />
        {sent ? <Text color={c.teal}>{t.auth.resetSent}</Text> : <Button label={t.auth.reset} size="lg" full loading={busy} onPress={submit} />}
      </View>
    </Screen>
  );
}
