import type { VariableConfig } from "./types";

/**
 * Generate a prompt from a template, variable configs, and user-provided values.
 *
 * - Placeholders use `{{key}}` syntax.
 * - If a value is missing, falls back to the variable's defaultValue if present.
 * - Otherwise, replaces with an empty string.
 */
export function generatePrompt(
  template: string,
  variables: VariableConfig[],
  values: Record<string, unknown>
): string {
  if (!template) return "";

  const defaults = new Map<string, unknown>();
  for (const v of variables) {
    if (v.defaultValue !== undefined) {
      defaults.set(v.key, v.defaultValue);
    }
  }

  return template.replace(/\{\{(.*?)\}\}/g, (_, rawKey: string) => {
    const key = String(rawKey).trim();
    const value = values[key];

    if (value !== undefined && value !== null && String(value).length > 0) {
      return String(value);
    }

    if (defaults.has(key)) {
      const def = defaults.get(key);
      return def === undefined || def === null ? "" : String(def);
    }

    return "";
  });
}

