// Utilities for working with CurlyPrompt template strings.
// Placeholders use the syntax: {{variable}}
// Conditionals: {{#if var}}, {{else}}, {{else if var}}, {{/if}}

const VARIABLE_REGEX = /\{\{(.*?)\}\}/g;

const CONDITIONAL_IF = /^\s*#if\s+(\S+)\s*$/;
const CONDITIONAL_ELSE_IF = /^\s*else\s+if\s+(\S+)\s*$/;

function extractKeyFromCurly(inner: string): string | null {
  const raw = inner?.trim();
  if (!raw) return null;
  const mIf = raw.match(CONDITIONAL_IF);
  if (mIf) return mIf[1];
  const mElseIf = raw.match(CONDITIONAL_ELSE_IF);
  if (mElseIf) return mElseIf[1];
  if (/^\s*\/if\s*$/.test(raw) || /^\s*else\s*$/.test(raw)) return null;
  return raw;
}

/**
 * Extract unique variable keys from a template string.
 * Includes plain {{var}}, and vars from {{#if var}}, {{else if var}}.
 * Keys are returned in order of first appearance.
 */
export function parseVariables(template: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  let match: RegExpExecArray | null;
  while ((match = VARIABLE_REGEX.exec(template)) !== null) {
    const key = extractKeyFromCurly(match[1] ?? "");
    if (!key) continue;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(key);
    }
  }

  return result;
}

/**
 * Trims template text, truncates to maxLength, and highlights {{variable}} placeholders.
 */
export function highlightVariables(text: string, maxLength = 160): string {
  const trimmed = text.trim();
  const truncated = trimmed.length > maxLength ? trimmed.slice(0, maxLength) + "..." : trimmed;
  return truncated.replace(/\{\{([^}]+)\}\}/g, '<span class="text-primary font-medium">$&</span>');
}
