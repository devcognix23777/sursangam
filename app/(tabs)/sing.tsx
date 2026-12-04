import React from 'react';
import { View } from 'react-native';
import { Icon, IconName, Screen, Text } from '@/components';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

type Mode = { icon: IconName; title: string; body: string; phase: string };
const MODES: Mode[] = [
  { icon: 'mic', title: 'Audio karaoke', body: 'Your voice over a licensed backing track, with synced lyrics.', phase: 'Phase 2' },
  { icon: 'video', title: 'Video performance', body: 'Front or rear camera, portrait or landscape.', phase: 'Phase 2' },
  { icon: 'duet', title: 'Duet', body: 'Record your part; a friend adds theirs.', phase: 'Phase 5' },
  { icon: 'live', title: 'Live duet', body: 'Sing together in real time over WebRTC.', phase: 'Phase 5' },
];

/**
 * Mode picker. Modes are shown with their honest build status rather than as
 * tappable fakes; each becomes a real entry point as its engine lands.
 */
export default function Sing() {
  const { c } = useTheme();
  return (
    <Screen>
      <Text variant="headline" style={{ marginTop: space.md }}>How will you sing?</Text>
      <Text tone="secondary" style={{ marginTop: space.xs }}>Choose a mode. Every mode works without the camera except video.</Text>
      <View style={{ gap: space.sm, marginTop: space.xl }}>
        {MODES.map((m) => (
          <View key={m.title} accessible accessibilityLabel={`${m.title}. ${m.body}. Available in ${m.phase}.`}
            style={{ flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: c.surface.raised, borderWidth: 1, borderColor: c.surface.stroke }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surface.overlay, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={m.icon} color={c.orchid} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodyStrong">{m.title}</Text>
              <Text variant="caption" tone="secondary">{m.body}</Text>
            </View>
            <Text variant="overline" tone="tertiary">{m.phase.toUpperCase()}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
