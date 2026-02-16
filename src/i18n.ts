import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ja from "./locales/ja.json";
import zh from "./locales/zh.json";
import hi from "./locales/hi.json";
import ru from "./locales/ru.json";
import ko from "./locales/ko.json";
import de from "./locales/de.json";
import es from "./locales/es.json";
import pt from "./locales/pt.json";
import id from "./locales/id.json";
import { getResolvedLanguage } from "@/lib/localeOptions";
import type { AppSettings } from "@/lib/settings";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ja: { translation: ja },
    zh: { translation: zh },
    hi: { translation: hi },
    ru: { translation: ru },
    ko: { translation: ko },
    de: { translation: de },
    es: { translation: es },
    pt: { translation: pt },
    id: { translation: id },
  },
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React already escapes
  },
});

export default i18n;

/** Apply UI language from app settings (User > Browser > System). Call after loading or saving settings. Returns a promise so callers can await before rendering. */
export function applyLocaleFromSettings(settings: AppSettings): Promise<void> {
  const lng = getResolvedLanguage(settings);
  return i18n.changeLanguage(lng).then(() => {});
}
