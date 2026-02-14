import { describe, it, expect } from "vitest";
import { generatePrompt, generateMultiplePrompts } from "../promptGenerator";
import type { VariableConfig } from "../types";

const makeVar = (overrides: Partial<VariableConfig> & { key: string }): VariableConfig => ({
  label: overrides.key.replace(/_/g, " "),
  type: "text",
  required: false,
  ...overrides,
});

describe("generatePrompt", () => {
  it("replaces a single variable with provided value", () => {
    const result = generatePrompt("Hello {{name}}!", [makeVar({ key: "name" })], { name: "World" });
    expect(result).toBe("Hello World!");
  });

  it("replaces multiple variables", () => {
    const tpl = "{{greeting}}, {{name}}!";
    const vars = [makeVar({ key: "greeting" }), makeVar({ key: "name" })];
    const result = generatePrompt(tpl, vars, { greeting: "Hi", name: "Alice" });
    expect(result).toBe("Hi, Alice!");
  });

  it("falls back to defaultValue when value not provided", () => {
    const vars = [makeVar({ key: "lang", defaultValue: "Python" })];
    const result = generatePrompt("Write in {{lang}}", vars, {});
    expect(result).toBe("Write in Python");
  });

  it("replaces with empty string when no value and no default", () => {
    const vars = [makeVar({ key: "name" })];
    const result = generatePrompt("Hello {{name}}!", vars, {});
    expect(result).toBe("Hello !");
  });

  it("returns empty string for empty template", () => {
    expect(generatePrompt("", [], {})).toBe("");
  });

  it("handles template with no variables", () => {
    expect(generatePrompt("No placeholders here", [], {})).toBe("No placeholders here");
  });

  it("prefers user value over defaultValue", () => {
    const vars = [makeVar({ key: "lang", defaultValue: "Python" })];
    const result = generatePrompt("Write in {{lang}}", vars, { lang: "Rust" });
    expect(result).toBe("Write in Rust");
  });

  it("handles numeric values", () => {
    const vars = [makeVar({ key: "count", type: "number" })];
    const result = generatePrompt("Generate {{count}} items", vars, { count: 5 });
    expect(result).toBe("Generate 5 items");
  });

  it("handles boolean values", () => {
    const vars = [makeVar({ key: "verbose", type: "boolean" })];
    const result = generatePrompt("Verbose: {{verbose}}", vars, { verbose: true });
    expect(result).toBe("Verbose: true");
  });

  it("trims whitespace in variable keys during replacement", () => {
    const vars = [makeVar({ key: "name" })];
    const result = generatePrompt("Hello {{ name }}!", vars, { name: "Bob" });
    expect(result).toBe("Hello Bob!");
  });

  it("treats empty string value as missing (falls back)", () => {
    const vars = [makeVar({ key: "name", defaultValue: "default" })];
    const result = generatePrompt("Hello {{name}}", vars, { name: "" });
    expect(result).toBe("Hello default");
  });

  it("resolves {{#if var}} when truthy", () => {
    const tpl = "A {{#if x}}B{{/if}} C";
    const vars = [makeVar({ key: "x" })];
    expect(generatePrompt(tpl, vars, { x: "yes" })).toBe("A B C");
  });

  it("resolves {{#if var}} when falsy (skips content)", () => {
    const tpl = "A {{#if x}}B{{/if}} C";
    const vars = [makeVar({ key: "x" })];
    expect(generatePrompt(tpl, vars, {})).toBe("A  C");
  });

  it("resolves {{#if}}...{{else}} chain", () => {
    const tpl = "A {{#if x}}B{{else}}C{{/if}} D";
    const vars = [makeVar({ key: "x" })];
    expect(generatePrompt(tpl, vars, { x: "yes" })).toBe("A B D");
    expect(generatePrompt(tpl, vars, {})).toBe("A C D");
  });

  it("resolves {{#if}}...{{else if}}...{{else}} chain", () => {
    const tpl = "{{#if a}}X{{else if b}}Y{{else}}Z{{/if}}";
    const vars = [makeVar({ key: "a" }), makeVar({ key: "b" })];
    expect(generatePrompt(tpl, vars, { a: "1" })).toBe("X");
    expect(generatePrompt(tpl, vars, { b: "1" })).toBe("Y");
    expect(generatePrompt(tpl, vars, {})).toBe("Z");
  });

  it("substitutes variables inside conditional branch", () => {
    const tpl = "{{#if show}}Hello {{name}}{{/if}}";
    const vars = [makeVar({ key: "show" }), makeVar({ key: "name" })];
    expect(generatePrompt(tpl, vars, { show: "yes", name: "World" })).toBe("Hello World");
    expect(generatePrompt(tpl, vars, { name: "World" })).toBe("");
  });

  it("resolves system variables (current_date, timezone, etc.)", () => {
    const tpl = "Today is {{current_date}}. Year: {{current_year}}. Platform: {{platform}}.";
    const result = generatePrompt(tpl, [], {});
    expect(result).toMatch(/Today is \d{4}-\d{2}-\d{2}\./);
    expect(result).toMatch(/Year: \d{4}\./);
    expect(result).toContain("Platform:");
  });

  it("resolves global user variables from options", () => {
    const tpl = "Write in {{default_tone}} tone for {{company_name}}.";
    const options = {
      globalUserVariables: {
        default_tone: "Professional",
        company_name: "Acme Inc",
      },
    };
    const result = generatePrompt(tpl, [], {}, options);
    expect(result).toBe("Write in Professional tone for Acme Inc.");
  });
});

describe("generateMultiplePrompts", () => {
  it("returns empty array for empty template", () => {
    expect(generateMultiplePrompts("", [], {})).toEqual([]);
  });

  it("returns empty array when no select variables exist", () => {
    const vars = [makeVar({ key: "name", type: "text" })];
    expect(generateMultiplePrompts("Hello {{name}}", vars, {})).toEqual([]);
  });

  it("returns empty array for select variable with 0 or 1 option", () => {
    const vars = [makeVar({ key: "lang", type: "select", options: ["Python"] })];
    expect(generateMultiplePrompts("Write {{lang}}", vars, {})).toEqual([]);
  });

  it("generates one prompt per option for a select variable", () => {
    const vars = [
      makeVar({
        key: "tone",
        label: "Tone",
        type: "select",
        options: ["Professional", "Casual", "Friendly"],
      }),
    ];
    const results = generateMultiplePrompts("Write in a {{tone}} tone", vars, {});

    expect(results).toHaveLength(3);
    expect(results[0]).toEqual({
      label: "Tone: Professional",
      prompt: "Write in a Professional tone",
      variableKey: "tone",
      optionValue: "Professional",
    });
    expect(results[1].prompt).toBe("Write in a Casual tone");
    expect(results[2].prompt).toBe("Write in a Friendly tone");
  });

  it("generates prompts for multiple select variables", () => {
    const vars = [
      makeVar({
        key: "tone",
        label: "Tone",
        type: "select",
        options: ["Formal", "Casual"],
      }),
      makeVar({
        key: "lang",
        label: "Language",
        type: "select",
        options: ["English", "Spanish"],
      }),
    ];
    const results = generateMultiplePrompts("{{tone}} in {{lang}}", vars, {});

    // 2 options for tone + 2 options for lang = 4 results
    expect(results).toHaveLength(4);
    // Tone variants (lang falls back to empty since not provided)
    expect(results[0].prompt).toBe("Formal in ");
    expect(results[1].prompt).toBe("Casual in ");
    // Lang variants (tone falls back to empty since not provided)
    expect(results[2].prompt).toBe(" in English");
    expect(results[3].prompt).toBe(" in Spanish");
  });

  it("preserves other variable values in overrides", () => {
    const vars = [
      makeVar({ key: "name", type: "text" }),
      makeVar({
        key: "style",
        label: "Style",
        type: "select",
        options: ["Bold", "Italic"],
      }),
    ];
    const results = generateMultiplePrompts("{{name}} in {{style}}", vars, { name: "Hello" });

    expect(results).toHaveLength(2);
    expect(results[0].prompt).toBe("Hello in Bold");
    expect(results[1].prompt).toBe("Hello in Italic");
  });
});
