import React from 'react';
import { Image, Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect, Path } from 'react-native-svg';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';
import { Icon, IconName } from './Icon';
import type { CatalogSong, RecordingMode } from '@/features/catalog/types';
import { formatDuration } from '@/features/catalog/format';

const modeIcon: Record<RecordingMode, IconName> = { audio: 'mic', video: 'video', duet: 'duet', live: 'live' };

/** Generated cover for songs without licensed artwork: deterministic hue band + phrase line. */
function GeneratedCover({ seed, size }: { seed: string; size: number }) {
  const { c } = useTheme();
  const n = [...seed].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const accents = [c.orchid, c.teal, c.rose];
  const accent = accents[n % 3];
  const y = 30 + (n % 40);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={`g${n}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={c.amethyst} />
          <Stop offset="1" stopColor={c.surface.sunken} />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill={`url(#g${n})`} />
      <Path d={`M0 ${y} C 25 ${y - 20}, 45 ${y + 25}, 70 ${y} S 100 ${y - 10}, 100 ${y}`} stroke={accent} strokeWidth={3} fill="none" opacity={0.9} />
    </Svg>
  );
}

export function SongCard({ song, onSing, width = 164 }: { song: CatalogSong; onSing: (s: CatalogSong) => void; width?: number }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${song.title} by ${song.artist}, ${song.language}, ${formatDuration(song.durationSec)}. Sing.`}
      onPress={() => onSing(song)}
      style={{ width, gap: space.xs }}
    >
      <View style={{ width, height: width, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surface.raised }}>
        {song.coverUrl ? <Image source={{ uri: song.coverUrl }} style={{ width, height: width }} /> : <GeneratedCover seed={song.id} size={width} />}
        <View style={{ position: 'absolute', right: space.xs, bottom: space.xs, width: 36, height: 36, borderRadius: 18, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="mic" size={18} color={c.obsidian} strokeWidth={2} />
        </View>
        {song.isDevSample ? (
          <View style={{ position: 'absolute', left: space.xs, top: space.xs, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: c.rose }}>
            <Text variant="overline" color={c.obsidian}>DEV SAMPLE</Text>
          </View>
        ) : null}
      </View>
      <Text variant="bodyStrong" numberOfLines={1}>{song.title}</Text>
      <Text variant="caption" tone="secondary" numberOfLines={1}>{song.artist}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text variant="caption" tone="tertiary">{song.language} · {formatDuration(song.durationSec)}</Text>
        <View style={{ flexDirection: 'row', gap: 2, marginLeft: 'auto' }}>
          {song.modes.map((m) => <Icon key={m} name={modeIcon[m]} size={14} color={c.text.tertiary} />)}
        </View>
      </View>
    </Pressable>
  );
}
