import { fr, type Dictionary } from "./fr";

/** Supported locales. Add "en" here, an en.ts dictionary, and a [locale] route segment. */
export const locales = ["fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

const dictionaries: Record<Locale, Dictionary> = { fr };

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale];
}

/** Default-locale dictionary, for components that do not receive a locale yet. */
export const t = dictionaries[defaultLocale];
