import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import { getResolvedLanguage } from "@/lib/localeOptions";
import type { AppSettings } from "@/lib/settings";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const localeLoaders: Record<string, () => Promise<{ default: Record<string, any> }>> = {
  ja: () => import("./locales/ja.json"),
  zh: () => import("./locales/zh.json"),
  hi: () => import("./locales/hi.json"),
  ru: () => import("./locales/ru.json"),
  ko: () => import("./locales/ko.json"),
  de: () => import("./locales/de.json"),
  es: () => import("./locales/es.json"),
  pt: () => import("./locales/pt.json"),
  id: () => import("./locales/id.json"),
};

async function loadLocale(lng: string): Promise<void> {
  if (lng === "en" || i18n.hasResourceBundle(lng, "translation")) return;
  const loader = localeLoaders[lng];
  if (!loader) return;
  const mod = await loader();
  i18n.addResourceBundle(lng, "translation", mod.default, true, true);
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
  },
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;

/** Apply UI language from app settings. Lazy-loads the locale bundle if needed. */
export async function applyLocaleFromSettings(settings: AppSettings): Promise<void> {
  const lng = getResolvedLanguage(settings);
  await loadLocale(lng);
  await i18n.changeLanguage(lng);
}
