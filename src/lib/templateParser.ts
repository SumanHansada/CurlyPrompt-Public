// Utilities for working with CurlyPrompt template strings.
// Placeholders use the syntax: {{variable}}

const VARIABLE_REGEX = /\{\{(.*?)\}\}/g;

/**
 * Extract unique variable keys from a template string.
 * Keys are returned in order of first appearance.
 */
export function parseVariables(template: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  let match: RegExpExecArray | null;
  while ((match = VARIABLE_REGEX.exec(template)) !== null) {
    const raw = match[1]?.trim();
    if (!raw) continue;
    if (!seen.has(raw)) {
      seen.add(raw);
      result.push(raw);
    }
  }

  return result;
}

