import { LIBRARY_VIEW, type LibraryView } from "./constants";

const SETTINGS_KEY = "curlyprompt.settings";

export type { LibraryView };

export interface AppSettings {
  libraryView: LibraryView;
  browserLocalStorageEnabled: boolean;
  anonymousAnalytics: boolean;
  googleDriveConnected: boolean;
  /** When set, use this locale; when undefined, use browser then system then English. */
  userLocale: string | undefined;
}

const defaults: AppSettings = {
  libraryView: LIBRARY_VIEW.GRID,
  browserLocalStorageEnabled: true,
  anonymousAnalytics: false,
  googleDriveConnected: false,
  userLocale: undefined,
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
        resolve(raw ? { ...defaults, ...raw } : { ...defaults });
      });
    });
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {
    /* empty */
  }
  return { ...defaults };
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  const current = await getSettings();
  const next: AppSettings = { ...current, ...settings };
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
