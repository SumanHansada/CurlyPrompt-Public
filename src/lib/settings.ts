const SETTINGS_KEY = "curlyprompt.settings";

export interface AppSettings {
  libraryView: "grid" | "list";
  browserLocalStorageEnabled: boolean;
  anonymousAnalytics: boolean;
  googleDriveConnected: boolean;
}

const defaults: AppSettings = {
  libraryView: "grid",
  browserLocalStorageEnabled: true,
  anonymousAnalytics: false,
  googleDriveConnected: false,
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
