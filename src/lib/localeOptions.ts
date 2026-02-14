/**
 * Supported locales for the app. Used in settings (General > Localization).
 * Translation info is persisted in settings (local storage / sync); not part of template export.
 */
export interface LocaleOption {
  value: string;
  label: string;
  /** i18n resource key: en, ja, zh, hi, ru, ko, de, es, pt, id */
  i18nKey: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { value: "en-US", label: "English (United States)", i18nKey: "en" },
  { value: "en-GB", label: "English (United Kingdom)", i18nKey: "en" },
  { value: "en-AU", label: "English (Australia)", i18nKey: "en" },
  { value: "en-CA", label: "English (Canada)", i18nKey: "en" },
  { value: "ja-JP", label: "日本語 (Japan)", i18nKey: "ja" },
  { value: "zh-CN", label: "简体中文 (Mainland China)", i18nKey: "zh" },
  { value: "zh-TW", label: "繁體中文 (Taiwan)", i18nKey: "zh" },
  { value: "zh-HK", label: "繁體中文 (Hong Kong)", i18nKey: "zh" },
  { value: "hi-IN", label: "हिन्दी (India)", i18nKey: "hi" },
  { value: "ru-RU", label: "Русский (Russia)", i18nKey: "ru" },
  { value: "ko-KR", label: "한국어 (South Korea)", i18nKey: "ko" },
  { value: "de-DE", label: "Deutsch (Germany)", i18nKey: "de" },
  { value: "es-MX", label: "Español (Mexico)", i18nKey: "es" },
  { value: "es-AR", label: "Español (Argentina)", i18nKey: "es" },
  { value: "pt-BR", label: "Português (Brazil)", i18nKey: "pt" },
  { value: "id-ID", label: "Bahasa Indonesia (Indonesia)", i18nKey: "id" },
];

/** Map BCP 47 locale (e.g. en-US) to i18next language key for loading resources */
export function getI18nKeyFromLocale(locale: string): string {
  const option = LOCALE_OPTIONS.find((o) => o.value === locale);
  return option?.i18nKey ?? "en";
}

const SUPPORTED_I18N_KEYS = ["en", "ja", "zh", "hi", "ru", "ko", "de", "es", "pt", "id"] as const;

/** Map browser locale (e.g. navigator.language) to i18n key; tries exact match then primary language */
export function getI18nKeyFromBrowserLocale(browserLocale: string): string {
  const exact = getI18nKeyFromLocale(browserLocale);
  if (exact !== "en" || LOCALE_OPTIONS.some((o) => o.value === browserLocale)) return exact;
  const primary = browserLocale.split("-")[0].toLowerCase();
  return SUPPORTED_I18N_KEYS.includes(primary as (typeof SUPPORTED_I18N_KEYS)[number])
    ? primary
    : "en";
}

/** Resolve i18n language key: user selection → browser → system/nearest → English. */
export function getResolvedLanguage(settings: { userLocale?: string }): string {
  if (settings.userLocale) {
    return getI18nKeyFromLocale(settings.userLocale);
  }
  if (typeof navigator !== "undefined") {
    return getI18nKeyFromBrowserLocale(navigator.language);
  }
  return "en";
}
