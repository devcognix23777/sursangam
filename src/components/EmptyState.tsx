import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Line, Path, Circle } from 'react-native-svg';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';
import { Icon } from './Icon';

/**
 * Empty states are written like liner notes, not drawn like cards:
 * a five-line staff runs out to the margin and ends on a notation mark that
 * names the state. "rest" means nothing here yet, "fermata" means paused or
 * offline, "double-bar" means caught up. No box, no illustration.
 */
export type EmptyMotif = 'rest' | 'fermata' | 'double-bar';

function Notation({ motif, color, staff }: { motif: EmptyMotif; color: string; staff: string }) {
  return (
    <Svg width={200} height={34} viewBox="0 0 200 34">
      {[3, 10, 17, 24, 31].map((y) => <Line key={y} x1={0} x2={150} y1={y} y2={y} stroke={staff} strokeWidth={1} />)}
      {motif === 'rest' && (
        <Path d="M164 4 L172 13 L165 19 L173 27 Q166 23 168 31" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {motif === 'fermata' && (
        <>
          <Path d="M160 26 Q173 6 186 26" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <Circle cx={173} cy={24} r={2.6} fill={color} />
        </>
      )}
      {motif === 'double-bar' && (
        <>
          <Line x1={152} x2={152} y1={3} y2={31} stroke={color} strokeWidth={1.4} />
          <Line x1={158} x2={158} y1={3} y2={31} stroke={color} strokeWidth={4} />
        </>
      )}
    </Svg>
  );
}

export function EmptyState({ title, body, actionLabel, onAction, motif = 'rest' }: {
  title: string; body: string; actionLabel?: string; onAction?: () => void; motif?: EmptyMotif;
}) {
  const { c } = useTheme();
  return (
    <View style={{ gap: space.sm, paddingVertical: space.md }} accessible accessibilityLabel={`${title}. ${body}`}>
      <Notation motif={motif} color={motif === 'fermata' ? c.rose : c.orchid} staff={c.surface.stroke} />
      <Text variant="title" style={{ marginTop: space.xs }}>{title}</Text>
      <Text tone="secondary" style={{ maxWidth: 320 }}>{body}</Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.xxs, alignSelf: 'flex-start', marginTop: space.xs }}>
          <Text variant="bodyStrong" color={c.teal}>{actionLabel}</Text>
          <Icon name="chevron-right" color={c.teal} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}
