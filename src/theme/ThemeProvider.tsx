import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { colors, ColorScheme, Colors } from './tokens';

type ThemeCtx = { scheme: ColorScheme; c: Colors; setOverride: (s: ColorScheme | null) => void };
const Ctx = createContext<ThemeCtx | null>(null);

/** Dark is the brand default; light is opt-in from Settings. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [override, setOverride] = useState<ColorScheme | null>(null);
  const scheme: ColorScheme = override ?? (system === 'light' ? 'dark' : 'dark');
  const value = useMemo(() => ({ scheme, c: colors(scheme), setOverride }), [scheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme must be used inside ThemeProvider');
  return v;
}
