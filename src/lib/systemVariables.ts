/**
 * Predefined system variables that auto-resolve without user input.
 * Use in templates: {{current_date}}, {{timezone}}, etc.
 */

export const SYSTEM_VARIABLE_KEYS = new Set([
  "current_date",
  "current_day",
  "current_month",
  "current_year",
  "timezone",
  "device",
  "platform",
]);

function getTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    return "";
  }
}

function getDevice(): string {
  if (typeof navigator === "undefined") return "Unknown";
  const ua = navigator.userAgent.toLowerCase();
  if (/mobile|android|iphone|ipad|ipod/.test(ua)) return "Mobile";
  return "Desktop";
}

function getPlatform(): string {
  if (typeof navigator === "undefined") return "Unknown";
  const p = navigator.platform?.toLowerCase() ?? "";
  if (p.includes("win")) return "Windows";
  if (p.includes("mac")) return "Mac";
  if (p.includes("linux")) return "Linux";
  return navigator.platform ?? "Unknown";
}

/**
 * Resolve a system variable by key.
 */
export function resolveSystemVariable(key: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  switch (key) {
    case "current_date":
      return now.toISOString().slice(0, 10);
    case "current_day":
      return String(day);
    case "current_month":
      return now.toLocaleString("default", { month: "long" });
    case "current_year":
      return String(year);
    case "timezone":
      return getTimezone();
    case "device":
      return getDevice();
    case "platform":
      return getPlatform();
    default:
      return "";
  }
}

export function isSystemVariable(key: string): boolean {
  return SYSTEM_VARIABLE_KEYS.has(key);
}
