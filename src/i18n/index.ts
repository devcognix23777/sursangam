import { getLocales } from 'expo-localization';
import { en, Strings } from './en';

/**
 * Locale registry. English ships first; Indic + international bundles plug in here
 * with the same shape (TypeScript enforces completeness).
 */
export const SUPPORTED = ['en', 'hi', 'kn', 'ta', 'te', 'ml', 'bn', 'mr', 'pa'] as const;
export type Locale = (typeof SUPPORTED)[number];
const bundles: Partial<Record<Locale, Strings>> = { en };

export function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode ?? 'en';
  return (SUPPORTED as readonly string[]).includes(code) ? (code as Locale) : 'en';
}

export function strings(locale: Locale = deviceLocale()): Strings {
  return bundles[locale] ?? en;
}
export const t = strings();
