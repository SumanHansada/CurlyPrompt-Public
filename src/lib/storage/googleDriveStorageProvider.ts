import type { StorageProvider } from "./types";
import type { TemplateStore } from "../types";
import { findOrCreateFolder, readTemplatesFile, writeTemplatesFile } from "../auth/googleDrive";

export class GoogleDriveStorageProvider implements StorageProvider {
  private token: string;
  private folderId: string | null = null;

  constructor(token: string) {
    this.token = token;
  }

  private async getFolderId(): Promise<string> {
    if (!this.folderId) {
      this.folderId = await findOrCreateFolder(this.token);
    }
    return this.folderId;
  }

  async getTemplates(): Promise<TemplateStore> {
    const folderId = await this.getFolderId();
    const raw = await readTemplatesFile(this.token, folderId);
    if (!raw) return { templates: [] };
    try {
      return JSON.parse(raw) as TemplateStore;
    } catch {
      return { templates: [] };
    }
  }

  async saveTemplates(store: TemplateStore): Promise<void> {
    const folderId = await this.getFolderId();
    await writeTemplatesFile(this.token, folderId, JSON.stringify(store));
  }
}
