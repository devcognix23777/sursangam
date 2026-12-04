import React from 'react';
import { View } from 'react-native';
import { EmptyState, Screen, SectionHeader, Text } from '@/components';
import { space } from '@/theme/tokens';

export default function Studio() {
  return (
    <Screen>
      <Text variant="headline" style={{ marginTop: space.md }}>Studio</Text>
      <Text tone="secondary" style={{ marginTop: space.xs }}>Your drafts, imports and edits live here.</Text>
      <SectionHeader title="Drafts" />
      <EmptyState motif="rest" title="No drafts yet" body="Recordings you save but don’t publish appear here, stored privately on your device." />
      <SectionHeader title="My music" />
      <EmptyState motif="rest" title="Bring music you own" body="Importing MP3, WAV, M4A and video files from your device is in production. Your files will stay private to you." />
      <View style={{ height: space.lg }} />
    </Screen>
  );
}
