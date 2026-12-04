import React from 'react';
import { View } from 'react-native';
import { Icon, IconName, Screen, Text } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

type Status = 'in-production' | 'planned';
type Mode = { icon: IconName; title: string; body: string; status: Status };
const MODES: Mode[] = [
  { icon: 'mic', title: 'Audio karaoke', body: 'Your voice over a licensed backing track, lyrics in time.', status: 'in-production' },
  { icon: 'video', title: 'Video performance', body: 'Front or rear camera, portrait or landscape.', status: 'in-production' },
  { icon: 'duet', title: 'Duet', body: 'Record your part. A friend adds theirs, with both your consent.', status: 'planned' },
  { icon: 'live', title: 'Live duet', body: 'Sing together in real time, wherever you both are.', status: 'planned' },
];
const STATUS_LABEL: Record<Status, string> = { 'in-production': 'In production', planned: 'Planned' };

/**
 * The mode picker reads like a set list: numbered, ruled, no cards.
 * Each mode carries its honest build status and becomes tappable only
 * once its engine actually processes audio.
 */
export default function Sing() {
  const { c } = useTheme();
  return (
    <Screen>
      <Text variant="overline" color={c.teal} style={{ marginTop: space.md }}>TONIGHT’S SET LIST</Text>
      <Text variant="headline" style={{ marginTop: space.xs }}>How will you sing?</Text>
      <Text tone="secondary" style={{ marginTop: space.xs, maxWidth: 320 }}>Every mode works without a camera, except video.</Text>
      <View style={{ marginTop: space.xl, borderTopWidth: 1, borderColor: c.surface.stroke }}>
        {MODES.map((m, i) => (
          <View key={m.title} accessible accessibilityLabel={`${m.title}. ${m.body}. ${STATUS_LABEL[m.status]}.`}
            style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: space.lg, borderBottomWidth: 1, borderColor: c.surface.stroke }}>
            <Text variant="title" tone="tertiary" style={{ width: 32, fontVariant: ['tabular-nums'] }}>{String(i + 1).padStart(2, '0')}</Text>
            <View style={{ flex: 1, gap: space.xxs }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
                <Icon name={m.icon} color={c.orchid} size={18} />
                <Text variant="title">{m.title}</Text>
              </View>
              <Text tone="secondary">{m.body}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.xs }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: m.status === 'in-production' ? c.teal : c.text.tertiary }} />
                <Text variant="caption" tone={m.status === 'in-production' ? 'secondary' : 'tertiary'}>{STATUS_LABEL[m.status]}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
