// Utilities for working with CurlyPrompt template strings.
// Placeholders use the syntax: {{variable}}
// Conditionals: {{#if var}}, {{else}}, {{else if var}}, {{/if}}

const VARIABLE_REGEX = /\{\{(.*?)\}\}/g;

const CONDITIONAL_IF = /^\s*#if\s+(\S+)\s*$/;
const CONDITIONAL_ELSE_IF = /^\s*else\s+if\s+(\S+)\s*$/;

const VALID_VARIABLE_NAME = /^[a-zA-Z][a-zA-Z0-9_-]*$/;

const NESTED_CURLY_REGEX = /\{\{[^}]*\{\{/;

const PARSE_CACHE_MAX = 128;
const parseCache = new Map<string, string[]>();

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
 * Check if a variable name is valid (starts with a letter, followed by alphanumeric, underscores, or hyphens).
 */
export function isValidVariableName(name: string): boolean {
  return VALID_VARIABLE_NAME.test(name);
}

/**
 * Return variable names from a template that do not match the valid naming pattern.
 */
export function getInvalidVariables(template: string): string[] {
  const keys = parseVariables(template);
  return keys.filter((k) => !isValidVariableName(k));
}

/**
 * Check if a template contains nested variable syntax (e.g. `{{foo{{bar}}}}`).
 */
export function hasNestedVariables(template: string): boolean {
  return NESTED_CURLY_REGEX.test(template);
}

/**
 * Extract unique variable keys from a template string.
 * Includes plain {{var}}, and vars from {{#if var}}, {{else if var}}.
 * Keys are returned in order of first appearance.
 * Results are cached to avoid re-parsing identical templates.
 */
export function parseVariables(template: string): string[] {
  const cached = parseCache.get(template);
  if (cached) return cached;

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

  if (parseCache.size >= PARSE_CACHE_MAX) parseCache.clear();
  parseCache.set(template, result);

  return result;
}

/**
 * Trims template text, truncates to maxLength, and highlights {{variable}} placeholders.
 */
export function highlightVariables(text: string, maxLength = 160): string {
  const trimmed = text.trim();
  const truncated = trimmed.length > maxLength ? trimmed.slice(0, maxLength) + "..." : trimmed;
  const escaped = truncated
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  return escaped.replace(/\{\{([^}]+)\}\}/g, '<span class="text-primary font-medium">$&</span>');
}
