import type { StorageProvider } from "./types";
import { LocalStorageProvider } from "./localStorageProvider";
// GoogleDriveStorageProvider is wired later when Drive sync is implemented.
// import { GoogleDriveStorageProvider } from "./googleDriveStorageProvider";

let provider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!provider) {
    // For now, always use local storage.
    provider = new LocalStorageProvider();
  }
  return provider;
}

