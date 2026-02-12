import type { StorageProvider } from "./types";
import type { TemplateStore } from "../types";

// Placeholder for a future Google Drive–backed storage implementation.
// The interface matches LocalStorageProvider so we can swap providers later.

export class GoogleDriveStorageProvider implements StorageProvider {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getTemplates(): Promise<TemplateStore> {
    throw new Error("GoogleDriveStorageProvider.getTemplates is not implemented yet.");
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async saveTemplates(_store: TemplateStore): Promise<void> {
    throw new Error("GoogleDriveStorageProvider.saveTemplates is not implemented yet.");
  }
}

