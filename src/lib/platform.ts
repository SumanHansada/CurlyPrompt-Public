export function isMac(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPod|iPhone|iPad/.test(navigator.platform);
}

export const MOD_KEY_LABEL = isMac() ? "⌘" : "Ctrl";
