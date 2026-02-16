import { LIBRARY_VIEW, type LibraryView } from "./constants";

const SETTINGS_KEY = "curlyprompt.settings";

export type { LibraryView };

/** Global user variables: key-value pairs for use in templates ({{default_tone}}, {{brand_voice}}, etc.). */
export type GlobalUserVariables = Record<string, string>;
/** Global tags: user-defined labels available across all templates. */
export type GlobalTags = string[];

export interface AppSettings {
  libraryView: LibraryView;
  browserLocalStorageEnabled: boolean;
  anonymousAnalytics: boolean;
  googleDriveConnected: boolean;
  /** When set, use this locale; when undefined, use browser then system then English. */
  userLocale: string | undefined;
  /** Global user variables used in templates. Keys: default_tone, brand_voice, company_name, etc. */
  globalUserVariables: GlobalUserVariables;
  /** Global tags shared across templates for filtering and organization. */
  globalTags: GlobalTags;
}

const defaults: AppSettings = {
  libraryView: LIBRARY_VIEW.GRID,
  browserLocalStorageEnabled: true,
  anonymousAnalytics: false,
  googleDriveConnected: false,
  userLocale: undefined,
  globalUserVariables: {},
  globalTags: [],
};

function useChrome(): boolean {
  return typeof chrome !== "undefined" && !!chrome?.storage?.local;
}

export async function getSettings(): Promise<AppSettings> {
  if (useChrome()) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get([SETTINGS_KEY], (items) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }
        const raw = items[SETTINGS_KEY];
        const merged = raw ? { ...defaults, ...raw } : { ...defaults };
        merged.globalUserVariables = merged.globalUserVariables ?? {};
        merged.globalTags = merged.globalTags ?? [];
        resolve(merged);
      });
    });
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const merged = { ...defaults, ...JSON.parse(raw) };
      merged.globalUserVariables = merged.globalUserVariables ?? {};
      merged.globalTags = merged.globalTags ?? [];
      return merged;
    }
  } catch {
    /* empty */
  }
  return { ...defaults };
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  const current = await getSettings();
  const next: AppSettings = { ...current, ...settings };
  if (!next.globalUserVariables || typeof next.globalUserVariables !== "object") {
    next.globalUserVariables = {};
  }
  if (!Array.isArray(next.globalTags)) {
    next.globalTags = [];
  }
  if (useChrome()) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [SETTINGS_KEY]: next }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }
        resolve();
      });
    });
  }
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* empty */
  }
}
