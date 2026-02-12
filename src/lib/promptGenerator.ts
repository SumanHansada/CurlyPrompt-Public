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
  values: Record<string, unknown>,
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

export interface MultiPromptResult {
  label: string;
  prompt: string;
  variableKey: string;
  optionValue: string;
}

/**
 * Generate multiple prompts — one for each option of select variables that have options.
 * Returns an array of { label, prompt, variableKey, optionValue }.
 */
export function generateMultiplePrompts(
  template: string,
  variables: VariableConfig[],
  values: Record<string, unknown>,
): MultiPromptResult[] {
  if (!template) return [];

  const selectVars = variables.filter(
    (v) => v.type === "select" && v.options && v.options.length > 1,
  );
  if (selectVars.length === 0) return [];

  const results: MultiPromptResult[] = [];

  for (const sv of selectVars) {
    for (const option of sv.options!) {
      const overrides = { ...values, [sv.key]: option };
      const prompt = generatePrompt(template, variables, overrides);
      results.push({
        label: `${sv.label}: ${option}`,
        prompt,
        variableKey: sv.key,
        optionValue: option,
      });
    }
  }

  return results;
}
