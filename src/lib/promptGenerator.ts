import type { VariableConfig } from "./types";
import { findConditionalTokens } from "./conditionals";
import { resolveSystemVariable, isSystemVariable } from "./systemVariables";
import { getGlobalValuesFromSettings } from "./globalUserVariables";
import type { GlobalUserVariables } from "./settings";

function isTruthy(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  const s = String(value).trim();
  if (s === "" || s === "false" || s === "0") return false;
  return true;
}

const MAX_CONDITIONAL_ITERATIONS = 50;

function resolveConditionals(template: string, getValue: (key: string) => unknown): string {
  let result = template;
  let changed = true;
  let iterations = 0;

  while (changed) {
    if (++iterations > MAX_CONDITIONAL_ITERATIONS) break;
    changed = false;
    const tokens = findConditionalTokens(result);
    if (tokens.length === 0) break;

    const first = tokens[0];
    if (first.type !== "if") break;

    const blockStart = first.start;
    const blockEndIdx = tokens.findIndex((t) => t.type === "ifEnd");
    if (blockEndIdx < 0) break;

    const last = tokens[blockEndIdx];
    const blockEnd = last.end;

    const blockTokens = tokens.slice(0, blockEndIdx + 1);
    let branchContent = "";
    let branchFound = false;

    for (let i = 0; i < blockTokens.length; i++) {
      const t = blockTokens[i];
      const next = blockTokens[i + 1];
      const contentStart = t.end;
      const contentEnd = next ? next.start : last.end;

      if (t.type === "if" || t.type === "elseIf") {
        const condition = "condition" in t ? t.condition : "";
        if (isTruthy(getValue(condition))) {
          branchContent = result.slice(contentStart, contentEnd);
          branchFound = true;
          break;
        }
      } else if (t.type === "else") {
        branchContent = result.slice(contentStart, contentEnd);
        branchFound = true;
        break;
      }
    }

    if (!branchFound) {
      branchContent = "";
    }

    result = result.slice(0, blockStart) + branchContent + result.slice(blockEnd);
    changed = true;
  }

  return result;
}

export interface GeneratePromptOptions {
  /** Global user variables from settings ({{default_tone}}, {{brand_voice}}, etc.). */
  globalUserVariables?: GlobalUserVariables;
}

/**
 * Generate a prompt from a template, variable configs, and user-provided values.
 *
 * - Placeholders use `{{key}}` syntax.
 * - System variables auto-resolve: {{current_date}}, {{current_year}}, {{timezone}}, etc.
 * - Global user variables from settings: {{default_tone}}, {{brand_voice}}, {{company_name}}, {{bio}}
 * - Conditionals: {{#if var}}...{{else}}...{{else if var}}...{{/if}}
 * - Resolution order: values > defaults > globalUserVariables > systemVariables
 */
export function generatePrompt(
  template: string,
  variables: VariableConfig[],
  values: Record<string, unknown>,
  options?: GeneratePromptOptions,
): string {
  if (!template) return "";

  const defaults = new Map<string, unknown>();
  for (const v of variables) {
    if (v.defaultValue !== undefined) {
      defaults.set(v.key, v.defaultValue);
    }
  }

  const globalValues = options?.globalUserVariables
    ? getGlobalValuesFromSettings(options.globalUserVariables)
    : {};

  const getValue = (key: string): unknown => {
    const v = values[key];
    if (v !== undefined && v !== null && String(v).length > 0) return v;
    if (defaults.has(key)) {
      const d = defaults.get(key);
      return d === undefined || d === null ? "" : d;
    }
    if (key in globalValues) return String(globalValues[key]);
    if (isSystemVariable(key)) return resolveSystemVariable(key);
    return "";
  };

  const afterConditionals = resolveConditionals(template, getValue);

  return afterConditionals.replace(/\{\{(.*?)\}\}/g, (_, rawKey: string) => {
    const key = String(rawKey).trim();
    if (/^\s*#if\s+/.test(key) || /^\s*else\s+if\s+/.test(key)) return "";
    if (/^\s*else\s*$/.test(key) || /^\s*\/if\s*$/.test(key)) return "";

    const value = values[key];
    if (value !== undefined && value !== null && String(value).length > 0) {
      return String(value);
    }
    if (defaults.has(key)) {
      const def = defaults.get(key);
      return def === undefined || def === null ? "" : String(def);
    }
    if (key in globalValues) return String(globalValues[key]);
    if (isSystemVariable(key)) return resolveSystemVariable(key);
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
  options?: GeneratePromptOptions,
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
      const prompt = generatePrompt(template, variables, overrides, options);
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
