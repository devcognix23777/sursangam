import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Path, G } from 'react-native-svg';
import { palette } from '@/theme/tokens';
import { Text } from './Text';

/** Brand mark: a sung "S" phrase with a three-bar soundwave through its spine. */
export function LogoMark({ size = 56 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="SurSangam">
      <Defs>
        <LinearGradient id="ssflow" x1="20" y1="18" x2="100" y2="102" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={palette.orchid} />
          <Stop offset="0.55" stopColor={palette.amethyst} />
          <Stop offset="1" stopColor={palette.teal} />
        </LinearGradient>
      </Defs>
      <Path
        d="M86 30C78 21 66 17 54 19C38 22 30 34 34 45C38 56 52 58 62 60C74 62 88 66 88 80C88 95 72 103 56 101C45 100 37 95 32 89"
        stroke="url(#ssflow)" strokeWidth={10} strokeLinecap="round" fill="none"
      />
      <G strokeLinecap="round" strokeWidth={5}>
        <Path d="M47 54V66" stroke={palette.rose} />
        <Path d="M57 48V72" stroke={palette.platinum} />
        <Path d="M67 52V68" stroke={palette.teal} />
      </G>
    </Svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size * 1.6} />
      <Text variant="headline" style={{ fontSize: size, lineHeight: size * 1.2, letterSpacing: -0.3 }}>
        Sur<Text variant="headline" tone="accent" style={{ fontSize: size, lineHeight: size * 1.2 }}>Sangam</Text>
      </Text>
    </View>
  );
}
