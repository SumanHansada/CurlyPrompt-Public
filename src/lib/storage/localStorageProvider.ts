import type { StorageProvider } from "./types";
import type { TemplateStore } from "../types";

const STORAGE_KEY = "curlyprompt.templates";

export class LocalStorageProvider implements StorageProvider {
  async getTemplates(): Promise<TemplateStore> {
    return new Promise((resolve, reject) => {
      if (!chrome?.storage?.local) {
        resolve({ templates: [] });
        return;
      }

      chrome.storage.local.get([STORAGE_KEY], (items) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }

        const store = (items[STORAGE_KEY] as TemplateStore | undefined) ?? {
          templates: []
        };
        resolve(store);
      });
    });
  }

  async saveTemplates(store: TemplateStore): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!chrome?.storage?.local) {
        resolve();
        return;
      }

      chrome.storage.local.set({ [STORAGE_KEY]: store }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }
        resolve();
      });
    });
  }
}

