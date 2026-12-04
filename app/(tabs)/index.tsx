import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop, Path } from 'react-native-svg';
import { Button, EmptyState, Icon, LogoMark, SectionHeader, Skeleton, SongCard, Text } from '@/components';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useOnboarding } from '@/features/onboarding/store';
import { fetchHome, HOME_SHELVES } from '@/features/catalog/api';
import type { CatalogSong, HomeShelf } from '@/features/catalog/types';

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 5 ? 'Late-night session' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/** Hero: proscenium stage with a spotlight cone and the floor reflection. Pure vector, no stock imagery. */
function StageHero() {
  const { c } = useTheme();
  return (
    <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.surface.sunken, height: 220 }}>
      <Svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="cone" x1="0.5" y1="0" x2="0.5" y2="1">
            <Stop offset="0" stopColor={c.orchid} stopOpacity={0.55} />
            <Stop offset="1" stopColor={c.orchid} stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id="floor" cx="50%" cy="100%" rx="55%" ry="30%">
            <Stop offset="0" stopColor={c.teal} stopOpacity={0.35} />
            <Stop offset="1" stopColor={c.teal} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="360" height="220" fill={c.surface.sunken} />
        <Path d="M240 0 L300 0 L360 220 L170 220 Z" fill="url(#cone)" />
        <Rect y="150" width="360" height="70" fill="url(#floor)" />
        <Path d="M0 170 H360" stroke={c.surface.strokeStrong} strokeWidth={1} />
      </Svg>
      <View style={{ flex: 1, padding: space.lg, justifyContent: 'flex-end', gap: space.xs }}>
        <Text variant="overline" color={c.teal}>TONIGHT'S STAGE</Text>
        <Text variant="headline" style={{ maxWidth: 230 }}>Your next performance starts with one song.</Text>
        <View style={{ flexDirection: 'row', marginTop: space.sm }}>
          <Button label="Start singing" icon="mic" onPress={() => router.push('/(tabs)/sing')} />
        </View>
      </View>
    </View>
  );
}

function Shelf({ shelf, onSing }: { shelf: HomeShelf; onSing: (s: CatalogSong) => void }) {
  if (shelf.songs.length === 0) return null;
  return (
    <View>
      <SectionHeader title={shelf.title} eyebrow={shelf.eyebrow} />
      <FlatList horizontal data={shelf.songs} keyExtractor={(s) => s.id} showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: space.md }} renderItem={({ item }) => <SongCard song={item} onSing={onSing} />} />
    </View>
  );
}


/** What's next on the bill, set like a concert programme rather than as stacked empty cards. */
const PROGRAMME = [
  { label: 'Live rooms', note: 'Sing together in real time with friends.' },
  { label: 'Weekly challenges', note: 'A new theme every week, with a leaderboard.' },
  { label: 'Duets', note: 'Record a part and invite a friend to add theirs.' },
];
function ComingUp() {
  const { c } = useTheme();
  return (
    <View style={{ marginTop: space.xxl }}>
      <Text variant="overline" tone="tertiary">COMING UP ON SURSANGAM</Text>
      <View style={{ marginTop: space.sm, borderTopWidth: 1, borderColor: c.surface.stroke }}>
        {PROGRAMME.map((p) => (
          <View key={p.label} style={{ flexDirection: 'row', alignItems: 'baseline', paddingVertical: space.md, borderBottomWidth: 1, borderColor: c.surface.stroke, gap: space.md }}>
            <Text variant="bodyStrong" style={{ width: 132 }}>{p.label}</Text>
            <Text variant="caption" tone="secondary" style={{ flex: 1 }}>{p.note}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function Home() {
  const { c } = useTheme();
  const { displayName, username } = useOnboarding();
  const [shelves, setShelves] = useState<HomeShelf[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setError(null); setShelves(await fetchHome()); } catch (e: any) { setError(e?.message ?? 'Couldn’t load songs.'); setShelves([]); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const onSing = (s: CatalogSong) => router.push({ pathname: '/(tabs)/sing', params: { songId: s.id } });
  const anySongs = shelves?.some((s) => s.songs.length > 0);
  const name = displayName || username;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.surface.base }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: space.lg, paddingBottom: space.stage }}
        refreshControl={<RefreshControl tintColor={c.orchid} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.lg }}>
          <LogoMark size={36} />
          <View style={{ marginLeft: space.sm, flex: 1 }}>
            <Text variant="caption" tone="tertiary">{greeting()}</Text>
            <Text variant="title" numberOfLines={1}>{name ? name : 'Welcome to SurSangam'}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={() => router.push('/notifications')} hitSlop={10} style={{ padding: space.xs }}>
            <Icon name="bell" color={c.text.primary} />
          </Pressable>
        </View>

        <StageHero />

        {shelves === null ? (
          <View style={{ marginTop: space.xl, gap: space.sm }}>
            <Skeleton width={160} height={18} />
            <View style={{ flexDirection: 'row', gap: space.md }}>{[0, 1, 2].map((i) => <Skeleton key={i} width={164} height={220} />)}</View>
          </View>
        ) : anySongs ? (
          shelves.map((s) => <Shelf key={s.key} shelf={s} onSing={onSing} />)
        ) : (
          <View style={{ marginTop: space.xl }}>
            <EmptyState
              title={error ? 'We couldn’t reach the stage' : 'The catalogue is being tuned'}
              body={error ? error : 'Licensed karaoke tracks appear here as they’re added. Meanwhile, sing along to music you own from your device.'}
              motif={error ? 'fermata' : 'rest'}
              actionLabel={error ? 'Try again' : 'Import my music'}
              onAction={error ? load : () => router.push('/(tabs)/studio')}
            />
          </View>
        )}

        <ComingUp />
      </ScrollView>
    </SafeAreaView>
  );
}
// Shelves listed for reference by docs
export const _shelfKeys = HOME_SHELVES.map((s) => s.key);
