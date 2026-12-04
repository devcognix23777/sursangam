import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { requestRecordingPermissionsAsync } from 'expo-audio';
import { Camera } from 'expo-camera';
import * as Notifications from 'expo-notifications';
import { Button, Icon, IconName, Screen, Text } from '@/components';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useOnboarding } from '@/features/onboarding/store';
import { useAuth } from '@/lib/auth';
import { Steps } from '@/features/onboarding/Steps';

type Status = 'unasked' | 'granted' | 'denied';

/**
 * Each permission is explained and requested individually; all are optional here.
 * Contacts are never requested during onboarding (Friends offers it later, opt-in).
 */
export default function PermissionsStep() {
  const { c } = useTheme();
  const finish = useOnboarding((s) => s.finish);
  const { session } = useAuth();
  const [st, setSt] = useState<Record<'mic' | 'camera' | 'notifications', Status>>({ mic: 'unasked', camera: 'unasked', notifications: 'unasked' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async (k: keyof typeof st) => {
    try {
      const r = k === 'mic' ? await requestRecordingPermissionsAsync() : k === 'camera' ? await Camera.requestCameraPermissionsAsync() : await Notifications.requestPermissionsAsync();
      setSt((p) => ({ ...p, [k]: r.granted ? 'granted' : 'denied' }));
    } catch {
      setSt((p) => ({ ...p, [k]: 'denied' }));
    }
  };

  async function done() {
    setBusy(true);
    const err = await finish(session?.user.id ?? null);
    setBusy(false);
    if (err) return setError(err);
    router.replace('/(tabs)');
  }

  const rows: { k: keyof typeof st; icon: IconName; title: string; body: string }[] = [
    { k: 'mic', icon: 'mic', title: 'Microphone', body: 'Needed to record your voice. Only active while you sing.' },
    { k: 'camera', icon: 'video', title: 'Camera', body: 'Only for video performances. Audio-only works without it.' },
    { k: 'notifications', icon: 'bell', title: 'Notifications', body: 'Duet invites, comments and friend requests.' },
  ];

  return (
    <Screen>
      <Steps step={4} title="Set up your studio" body="Allow what you need now. You can change these any time in Settings." />
      <View style={{ gap: space.sm }}>
        {rows.map((r) => (
          <View key={r.k} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg, backgroundColor: c.surface.raised, borderWidth: 1, borderColor: c.surface.stroke }}>
            <Icon name={r.icon} color={c.orchid} />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{r.title}</Text>
              <Text variant="caption" tone="secondary">{r.body}</Text>
            </View>
            {st[r.k] === 'unasked' ? <Button label="Allow" variant="secondary" onPress={() => ask(r.k)} />
              : <Text variant="label" color={st[r.k] === 'granted' ? c.teal : c.text.tertiary}>{st[r.k] === 'granted' ? 'Allowed' : 'Not now'}</Text>}
          </View>
        ))}
      </View>
      {error ? <Text variant="caption" color={c.action.danger} style={{ marginTop: space.md }}>{error}</Text> : null}
      <Button style={{ marginTop: space.xl }} label="Enter SurSangam" size="lg" full loading={busy} onPress={done} />
    </Screen>
  );
}
