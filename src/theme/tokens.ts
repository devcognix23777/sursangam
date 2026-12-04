/**
 * SurSangam design tokens.
 * Palette is fixed by the brand brief. Everything else (surfaces, text tiers,
 * spacing, radii, motion) is derived here so components never hardcode values.
 */
export const palette = {
  obsidian: '#090B12',
  amethyst: '#6335A8',
  orchid: '#BD69E8',
  teal: '#39D9C5',
  rose: '#EF8FAF',
  platinum: '#D9D5E2',
  white: '#FFFFFF',
} as const;

/** Layered "stage" surfaces: each step is a slightly lifted, violet-tinted black. */
const darkSurfaces = {
  base: palette.obsidian,
  raised: '#11131D',
  overlay: '#181A27',
  sunken: '#06070C',
  stroke: '#262838',
  strokeStrong: '#363950',
};

const lightSurfaces = {
  base: '#F6F4FA',
  raised: '#FFFFFF',
  overlay: '#EEEAF5',
  sunken: '#E7E3EF',
  stroke: '#DCD7E6',
  strokeStrong: '#C4BDD3',
};

export type ColorScheme = 'dark' | 'light';

export function colors(scheme: ColorScheme = 'dark') {
  const s = scheme === 'dark' ? darkSurfaces : lightSurfaces;
  const dark = scheme === 'dark';
  return {
    ...palette,
    surface: s,
    text: {
      primary: dark ? palette.white : palette.obsidian,
      secondary: dark ? palette.platinum : '#4A4660',
      tertiary: dark ? '#8C889E' : '#77728A',
      inverse: dark ? palette.obsidian : palette.white,
      accent: dark ? palette.orchid : palette.amethyst,
    },
    action: {
      primary: palette.amethyst,
      primaryPressed: '#52298F',
      onPrimary: palette.white,
      live: palette.rose,
      success: palette.teal,
      danger: '#F0606E',
    },
  };
}
export type Colors = ReturnType<typeof colors>;

/** 4pt base grid. Names describe intent, not pixels. */
export const space = {
  hair: 2,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  stage: 64,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/**
 * Type scale. Sora carries display/headline voice; Inter carries reading text.
 * Sizes follow a ~1.2 ratio and are clamped for accessibility via allowFontScaling.
 */
export const fonts = {
  display: 'Sora_700Bold',
  headline: 'Sora_600SemiBold',
  title: 'Sora_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  label: 'Inter_600SemiBold',
} as const;

export const type = {
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8 },
  headline: { fontFamily: fonts.headline, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  bodyStrong: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, letterSpacing: 0.1 },
  label: { fontFamily: fonts.label, fontSize: 13, lineHeight: 16, letterSpacing: 0.4 },
  overline: { fontFamily: fonts.label, fontSize: 11, lineHeight: 14, letterSpacing: 1.6 },
} as const;
export type TypeVariant = keyof typeof type;

/** Motion: short and purposeful. Reduced-motion collapses durations to 0. */
export const motion = {
  quick: 140,
  base: 220,
  stage: 420,
  reveal: 900,
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
} as const;
