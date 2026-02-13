import type { StorageProvider } from "./types";
import type { TemplateStore } from "../types";

const STORAGE_KEY = "curlyprompt.templates";

export class LocalStorageProvider implements StorageProvider {
  private get useChrome(): boolean {
    return typeof chrome !== "undefined" && !!chrome?.storage?.local;
  }

  async getTemplates(): Promise<TemplateStore> {
    if (this.useChrome) {
      return new Promise((resolve, reject) => {
        chrome.storage.local.get([STORAGE_KEY], (items) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
            return;
          }
          const store = (items[STORAGE_KEY] as TemplateStore | undefined) ?? {
            templates: [],
          };
          resolve(store);
        });
      });
    }

    // Fallback to window.localStorage for dev mode
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as TemplateStore;
    } catch {
      /* empty */
    }
    return { templates: [] };
  }

  async saveTemplates(store: TemplateStore): Promise<void> {
    if (this.useChrome) {
      return new Promise((resolve, reject) => {
        chrome.storage.local.set({ [STORAGE_KEY]: store }, () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
            return;
          }
          resolve();
        });
      });
    }

    // Fallback to window.localStorage for dev mode
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      /* empty */
    }
  }
}
