/** Returns the extension version from manifest.json. */
export function getExtensionVersion(): string {
  if (typeof chrome !== "undefined" && chrome.runtime?.getManifest) {
    const manifest = chrome.runtime.getManifest();
    return (manifest as { version?: string }).version ?? "0.0.0";
  }
  return "0.0.0";
}
