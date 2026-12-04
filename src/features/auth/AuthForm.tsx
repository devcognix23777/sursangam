import React, { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Icon, Screen, Text, TextField } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useAuth } from '@/lib/auth';
import { validateEmail, validatePassword } from '@/lib/validation';
import { t } from '@/i18n';

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const { c } = useTheme();
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null; form?: string | null }>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit() {
    const e = { email: validateEmail(email), password: mode === 'sign-up' ? validatePassword(password) : password ? null : 'Enter your password.' };
    setErrors(e);
    if (e.email || e.password) return;
    setBusy(true);
    const err = mode === 'sign-in' ? await auth.signInWithEmail(email, password) : await auth.signUpWithEmail(email, password);
    setBusy(false);
    if (err) return setErrors({ form: err });
    if (mode === 'sign-up') setNotice('Check your inbox to confirm your email, then sign in.');
    else router.replace('/');
  }

  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ paddingVertical: space.md, alignSelf: 'flex-start' }}>
        <Icon name="chevron-left" color={c.text.primary} />
      </Pressable>
      <Text variant="headline">{mode === 'sign-in' ? 'Welcome back' : 'Take the stage'}</Text>
      <Text tone="secondary" style={{ marginTop: space.xs }}>
        {mode === 'sign-in' ? 'Sign in to pick up where you left off.' : 'Create your SurSangam account.'}
      </Text>
      {!auth.backendConfigured ? (
        <View style={{ marginTop: space.lg, padding: space.md, borderRadius: 14, backgroundColor: c.surface.overlay, borderWidth: 1, borderColor: c.rose }}>
          <Text variant="caption" color={c.rose}>DEVELOPMENT BUILD: no server configured. Accounts can't be created until Supabase keys are set in .env.</Text>
        </View>
      ) : null}
      <View style={{ gap: space.md, marginTop: space.xl }}>
        <TextField label={t.auth.email} value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" error={errors.email} />
        <TextField label={t.auth.password} value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} textContentType={mode === 'sign-up' ? 'newPassword' : 'password'} error={errors.password} hint={mode === 'sign-up' ? 'At least 8 characters, letters and numbers.' : undefined} />
        {errors.form ? <Text variant="caption" color={c.action.danger}>{errors.form}</Text> : null}
        {notice ? <Text variant="caption" color={c.teal}>{notice}</Text> : null}
        <Button label={mode === 'sign-in' ? t.auth.signIn : t.auth.signUp} size="lg" full loading={busy} onPress={submit} />
        {mode === 'sign-in' ? <Button label={t.auth.forgot} variant="ghost" onPress={() => router.push('/(auth)/forgot-password')} /> : null}
      </View>
      <View style={{ marginTop: space.xl, gap: space.sm }}>
        <Text variant="caption" tone="tertiary" align="center">
          Google{Platform.OS === 'ios' ? ' and Apple' : ''} sign-in activate once OAuth client IDs are configured (docs/INSTALL.md).
        </Text>
      </View>
    </Screen>
  );
}
