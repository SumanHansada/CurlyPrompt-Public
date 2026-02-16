/**
 * Conditional block syntax: {{#if condition}}, {{else}}, {{else if condition}}, {{/if}}
 * Condition: variable name to check for truthiness (e.g. {{#if topic}} = if topic has a value).
 * Used for syntax validation and runtime processing.
 */

export const CONDITIONAL_PATTERNS = {
  ifStart: /^\s*#if\s+(\S+)\s*$/,
  elseIf: /^\s*else\s+if\s+(\S+)\s*$/,
  else: /^\s*else\s*$/,
  ifEnd: /^\s*\/if\s*$/,
} as const;

export type ConditionalToken =
  | { type: "if"; condition: string; start: number; end: number; raw: string }
  | { type: "elseIf"; condition: string; start: number; end: number; raw: string }
  | { type: "else"; start: number; end: number; raw: string }
  | { type: "ifEnd"; start: number; end: number; raw: string };

export interface SyntaxError {
  start: number;
  end: number;
  message: string;
}

const CURLY_REGEX = /\{\{[^}]*\}\}/g;

function parseConditionalContent(raw: string): string {
  return raw.replace(/^\{\{/, "").replace(/\}\}$/, "").trim();
}

function classifyBlock(full: string, start: number): ConditionalToken | null {
  const inner = parseConditionalContent(full);
  const end = start + full.length;

  const mIf = inner.match(CONDITIONAL_PATTERNS.ifStart);
  if (mIf) return { type: "if", condition: mIf[1], start, end, raw: full };

  const mElseIf = inner.match(CONDITIONAL_PATTERNS.elseIf);
  if (mElseIf) return { type: "elseIf", condition: mElseIf[1], start, end, raw: full };

  if (CONDITIONAL_PATTERNS.else.test(inner)) return { type: "else", start, end, raw: full };

  if (CONDITIONAL_PATTERNS.ifEnd.test(inner)) return { type: "ifEnd", start, end, raw: full };

  return null;
}

/**
 * Find all conditional tokens in template text.
 */
export function findConditionalTokens(template: string): ConditionalToken[] {
  const tokens: ConditionalToken[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(CURLY_REGEX.source, "g");
  while ((m = re.exec(template)) !== null) {
    const token = classifyBlock(m[0], m.index);
    if (token) tokens.push(token);
  }
  return tokens;
}

/**
 * Validate if/else/else if chain. Returns errors with start/end offsets.
 */
export function validateConditionalSyntax(template: string): {
  valid: boolean;
  errors: SyntaxError[];
} {
  const tokens = findConditionalTokens(template);
  const errors: SyntaxError[] = [];
  const stack: { ifToken: ConditionalToken }[] = [];
  let seenElse = false;

  for (const t of tokens) {
    if (t.type === "if") {
      if (stack.length > 0) {
        errors.push({
          start: t.start,
          end: t.end,
          message: "Nested {{#if}} not supported",
        });
      }
      stack.push({ ifToken: t });
      seenElse = false;
      continue;
    }

    if (t.type === "elseIf" || t.type === "else") {
      if (stack.length === 0) {
        errors.push({
          start: t.start,
          end: t.end,
          message: t.type === "else" ? "{{else}} without {{#if}}" : "{{else if}} without {{#if}}",
        });
        continue;
      }
      if (t.type === "else" && seenElse) {
        errors.push({
          start: t.start,
          end: t.end,
          message: "Duplicate {{else}} in same block",
        });
      }
      if (t.type === "else") seenElse = true;
      continue;
    }

    if (t.type === "ifEnd") {
      if (stack.length === 0) {
        errors.push({
          start: t.start,
          end: t.end,
          message: "{{/if}} without matching {{#if}}",
        });
      } else {
        stack.pop();
      }
      seenElse = false;
    }
  }

  if (stack.length > 0) {
    const last = stack[stack.length - 1];
    errors.push({
      start: last.ifToken.start,
      end: last.ifToken.end,
      message: "Unclosed {{#if}} block",
    });
  }

  return { valid: errors.length === 0, errors };
}
