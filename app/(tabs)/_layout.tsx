import React from 'react';
import { Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName, Text } from '@/components';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { t } from '@/i18n';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const ICONS: Record<string, IconName> = { index: 'home', discover: 'discover', sing: 'sing', studio: 'studio', profile: 'profile' };
const LABELS: Record<string, string> = { index: t.tabs.home, discover: t.tabs.discover, sing: t.tabs.sing, studio: t.tabs.studio, profile: t.tabs.profile };

/** Custom bar: flat obsidian rail, hairline top, Sing is a raised white mic disc (the one hero action). */
function SurTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.surface.base, borderTopWidth: 1, borderTopColor: c.surface.stroke, paddingBottom: Math.max(insets.bottom, space.xs), paddingTop: space.xs }}>
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const isSing = route.name === 'sing';
        const color = focused ? c.text.primary : c.text.tertiary;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={LABELS[route.name]}
            onPress={() => { if (!focused) navigateToTab(route.key); }}
            style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4 }}
          >
            {isSing ? (
              <View style={{ width: 52, height: 52, marginTop: -20, borderRadius: 26, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: c.surface.base }}>
                <Icon name="sing" color={c.obsidian} strokeWidth={2} />
              </View>
            ) : (
              <Icon name={ICONS[route.name]} color={color} />
            )}
            <Text variant="caption" color={color} style={{ fontSize: 11, lineHeight: 13 }}>{LABELS[route.name]}</Text>
            {focused && !isSing ? <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.orchid }} /> : <View style={{ height: 4 }} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <SurTabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="discover" />
      <Tabs.Screen name="sing" />
      <Tabs.Screen name="studio" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
