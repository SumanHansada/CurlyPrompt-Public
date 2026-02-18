import {
  EDITOR_LAYOUT,
  LIBRARY_VIEW,
  THEME,
  type EditorLayout,
  type LibraryView,
  type Theme,
} from "./constants";

/** Source of truth for app settings: local storage (chrome.storage.local in extension, window.localStorage in dev) and Google Drive sync when enabled. Popup and options read/write via getSettings/saveSettings and stay in sync via chrome.storage.onChanged. */
export const SETTINGS_KEY = "curlyprompt.settings";

export type { EditorLayout, LibraryView, Theme };

/** Global user variables: key-value pairs for use in templates ({{default_tone}}, {{brand_voice}}, etc.). */
export type GlobalUserVariables = Record<string, string>;

export interface AppSettings {
  libraryView: LibraryView;
  browserLocalStorageEnabled: boolean;
  anonymousAnalytics: boolean;
  googleDriveConnected: boolean;
  /** When set, use this locale; when undefined, use browser then system then English. */
  userLocale: string | undefined;
  /** Global user variables used in templates. Keys: default_tone, brand_voice, company_name, etc. */
  globalUserVariables: GlobalUserVariables;
  /** UI theme (dark / light / system). Source of truth: local storage and Google Drive sync (when enabled). */
  theme: Theme;
  /** Editor layout: vertical (side-by-side) or horizontal (stacked). */
  editorLayout: EditorLayout;
  /** Whether the user has completed the onboarding tour. */
  hasCompletedOnboarding: boolean;
}

const defaults: AppSettings = {
  libraryView: LIBRARY_VIEW.GRID,
  browserLocalStorageEnabled: true,
  anonymousAnalytics: false,
  googleDriveConnected: false,
  userLocale: undefined,
  globalUserVariables: {},
  theme: THEME.DARK,
  editorLayout: EDITOR_LAYOUT.VERTICAL,
  hasCompletedOnboarding: false,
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
        const raw = items[SETTINGS_KEY] as Record<string, unknown> | undefined;
        const merged: AppSettings = { ...defaults, ...(raw ?? {}) } as AppSettings;
        merged.globalUserVariables = merged.globalUserVariables ?? {};
        if (
          merged.theme !== THEME.DARK &&
          merged.theme !== THEME.LIGHT &&
          merged.theme !== THEME.SYSTEM
        )
          merged.theme = defaults.theme;
        if (
          merged.editorLayout !== EDITOR_LAYOUT.VERTICAL &&
          merged.editorLayout !== EDITOR_LAYOUT.HORIZONTAL
        )
          merged.editorLayout = defaults.editorLayout;
        resolve(merged);
      });
    });
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const merged: AppSettings = { ...defaults, ...JSON.parse(raw) } as AppSettings;
      merged.globalUserVariables = merged.globalUserVariables ?? {};
      if (
        merged.theme !== THEME.DARK &&
        merged.theme !== THEME.LIGHT &&
        merged.theme !== THEME.SYSTEM
      )
        merged.theme = defaults.theme;
      if (
        merged.editorLayout !== EDITOR_LAYOUT.VERTICAL &&
        merged.editorLayout !== EDITOR_LAYOUT.HORIZONTAL
      )
        merged.editorLayout = defaults.editorLayout;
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
  if (next.theme !== THEME.DARK && next.theme !== THEME.LIGHT && next.theme !== THEME.SYSTEM) {
    next.theme = defaults.theme;
  }
  if (
    next.editorLayout !== EDITOR_LAYOUT.VERTICAL &&
    next.editorLayout !== EDITOR_LAYOUT.HORIZONTAL
  ) {
    next.editorLayout = defaults.editorLayout;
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
