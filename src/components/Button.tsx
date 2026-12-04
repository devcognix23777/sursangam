import React from 'react';
import { ActivityIndicator, Pressable, PressableProps, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { motion, radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';
import { Icon, IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Props = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  size?: 'md' | 'lg';
  full?: boolean;
};

const APressable = Animated.createAnimatedComponent(Pressable);

/**
 * One button behaviour everywhere: a 0.97 press-scale spring + light haptic.
 * No glow. Primary is solid Amethyst; Orchid is reserved for accents.
 */
export function Button({ label, variant = 'primary', icon, loading, size = 'md', full, disabled, onPress, style, ...rest }: Props) {
  const { c } = useTheme();
  const scale = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const isDisabled = disabled || loading;

  const bg = { primary: c.action.primary, secondary: c.surface.overlay, ghost: 'transparent', danger: c.action.danger }[variant];
  const fg = variant === 'primary' || variant === 'danger' ? c.action.onPrimary : c.text.primary;
  const border = variant === 'secondary' ? c.surface.strokeStrong : 'transparent';

  return (
    <APressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPressIn={() => (scale.value = withSpring(0.97, motion.spring))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring))}
      onPress={(e) => { Haptics.selectionAsync().catch(() => {}); onPress?.(e); }}
      style={[
        {
          height: size === 'lg' ? 56 : 46,
          paddingHorizontal: space.lg,
          borderRadius: radius.pill,
          backgroundColor: bg,
          borderWidth: 1,
          borderColor: border,
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: full ? 'stretch' : 'auto',
          opacity: isDisabled ? 0.5 : 1,
        },
        a,
        style as any,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          {icon ? <Icon name={icon} size={18} color={fg} /> : null}
          <Text variant="label" color={fg} style={{ fontSize: size === 'lg' ? 15 : 14 }}>{label}</Text>
        </View>
      )}
    </APressable>
  );
}
