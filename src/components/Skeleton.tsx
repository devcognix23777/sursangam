import React, { useEffect } from 'react';
import { ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, useReducedMotion } from 'react-native-reanimated';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

export function Skeleton({ width, height, style }: { width: number | `${number}%`; height: number; style?: ViewStyle }) {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  const o = useSharedValue(0.45);
  useEffect(() => { if (!reduced) o.value = withRepeat(withTiming(0.9, { duration: 900 }), -1, true); }, [reduced]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View accessibilityLabel="Loading" style={[{ width, height, borderRadius: radius.md, backgroundColor: c.surface.overlay }, a, style]} />;
}
