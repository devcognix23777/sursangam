import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { LogoMark, Text } from '@/components';
import { useAuth } from '@/lib/auth';
import { useOnboarding } from '@/features/onboarding/store';
import { motion, palette, space } from '@/theme/tokens';
import { t } from '@/i18n';

/**
 * Animated splash: a stage spotlight warms up, the mark rises into it, then the tagline.
 * The native splash (static mark on Obsidian) hands off seamlessly to this.
 */
export default function Splash() {
  const { ready, session } = useAuth();
  const { completed, guest } = useOnboarding();
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  const light = useSharedValue(0);
  const mark = useSharedValue(0);
  const tag = useSharedValue(0);

  useEffect(() => {
    const d = reduced ? 0 : motion.reveal;
    const ease = Easing.bezier(0.2, 0.7, 0.1, 1);
    light.value = withTiming(1, { duration: d, easing: ease });
    mark.value = withDelay(reduced ? 0 : 200, withTiming(1, { duration: d, easing: ease }));
    tag.value = withDelay(reduced ? 0 : 700, withTiming(1, { duration: reduced ? 0 : 500 }));
    const id = setTimeout(() => setDone(true), reduced ? 300 : 1900);
    return () => clearTimeout(id);
  }, [reduced]);

  const lightStyle = useAnimatedStyle(() => ({ opacity: light.value }));
  const markStyle = useAnimatedStyle(() => ({ opacity: mark.value, transform: [{ translateY: (1 - mark.value) * 18 }, { scale: 0.92 + mark.value * 0.08 }] }));
  const tagStyle = useAnimatedStyle(() => ({ opacity: tag.value }));

  if (done && ready) {
    if (session) return <Redirect href={completed ? '/(tabs)' : '/(onboarding)/profile'} />;
    if (guest) return <Redirect href="/(tabs)" />;
    return <Redirect href="/(auth)/welcome" />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.obsidian, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, lightStyle]}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="spot" cx="50%" cy="38%" rx="60%" ry="45%">
              <Stop offset="0" stopColor={palette.amethyst} stopOpacity={0.55} />
              <Stop offset="0.6" stopColor={palette.amethyst} stopOpacity={0.08} />
              <Stop offset="1" stopColor={palette.obsidian} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#spot)" />
        </Svg>
      </Animated.View>
      <Animated.View style={markStyle}><LogoMark size={128} /></Animated.View>
      <Animated.View style={[{ marginTop: space.lg, alignItems: 'center', gap: space.xs }, tagStyle]}>
        <Text variant="display" style={{ fontSize: 30 }}>SurSangam</Text>
        <Text variant="overline" tone="secondary">{t.tagline.toUpperCase()}</Text>
      </Animated.View>
    </View>
  );
}
