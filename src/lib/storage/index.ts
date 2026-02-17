import type { StorageProvider } from "./types";
import { LocalStorageProvider } from "./localStorageProvider";
import { GoogleDriveStorageProvider } from "./googleDriveStorageProvider";

let provider: StorageProvider | null = null;

/**
 * Returns the active storage provider (synchronous).
 * Defaults to LocalStorageProvider. Call setDriveProvider() after sign-in
 * to switch to Google Drive.
 */
export function getStorageProvider(): StorageProvider {
  if (!provider) {
    provider = new LocalStorageProvider();
  }
  return provider;
}

/** Switch to the Google Drive provider with the given token. */
export function setDriveProvider(token: string): StorageProvider {
  provider = new GoogleDriveStorageProvider(token);
  return provider;
}

/** Switch back to the local provider (on sign-out). */
export function setLocalProvider(): StorageProvider {
  provider = new LocalStorageProvider();
  return provider;
}

/** Reset the cached provider so the next call re-evaluates. */
export function resetProvider(): void {
  provider = null;
}
