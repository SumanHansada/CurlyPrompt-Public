import type { TemplateStore } from "../types";

export interface StorageProvider {
  getTemplates(): Promise<TemplateStore>;
  saveTemplates(store: TemplateStore): Promise<void>;
}

