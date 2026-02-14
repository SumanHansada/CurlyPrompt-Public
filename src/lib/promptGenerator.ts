import type { VariableConfig } from "./types";
import { findConditionalTokens } from "./conditionals";

function isTruthy(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  const s = String(value).trim();
  if (s === "" || s === "false" || s === "0") return false;
  return true;
}

function resolveConditionals(template: string, getValue: (key: string) => unknown): string {
  const CURLY_REGEX = /\{\{[^}]*\}\}/g;
  let result = template;
  let changed = true;

  while (changed) {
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
        const varName = "variable" in t ? t.variable : "";
        if (isTruthy(getValue(varName))) {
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

/**
 * Generate a prompt from a template, variable configs, and user-provided values.
 *
 * - Placeholders use `{{key}}` syntax.
 * - Conditionals: {{#if var}}...{{else}}...{{else if var}}...{{/if}}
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

  const getValue = (key: string): unknown => {
    const v = values[key];
    if (v !== undefined && v !== null && String(v).length > 0) return v;
    if (defaults.has(key)) {
      const d = defaults.get(key);
      return d === undefined || d === null ? "" : d;
    }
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
