/**
 * Global user variables defined in Settings -> General.
 * Use in templates: {{default_tone}}, {{brand_voice}}, {{company_name}}, etc.
 */

import type { GlobalUserVariables } from "./settings";

/** Example keys for documentation. User can add any key. */
export const GLOBAL_USER_VARIABLE_EXAMPLES = [
  "default_tone",
  "brand_voice",
  "company_name",
] as const;

export function isGlobalUserVariable(
  key: string,
  globalUserVariables: GlobalUserVariables,
): boolean {
  return key in globalUserVariables;
}

export function getGlobalValuesFromSettings(
  globalUserVariables: GlobalUserVariables,
): Record<string, string> {
  return { ...globalUserVariables };
}
