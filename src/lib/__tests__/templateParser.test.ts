import { describe, it, expect } from "vitest";
import { parseVariables } from "../templateParser";

describe("parseVariables", () => {
  it("extracts a single variable", () => {
    expect(parseVariables("Hello {{name}}!")).toEqual(["name"]);
  });

  it("extracts multiple unique variables in order", () => {
    const tpl = "{{greeting}}, {{name}}! Your role is {{role}}.";
    expect(parseVariables(tpl)).toEqual(["greeting", "name", "role"]);
  });

  it("deduplicates repeated variables", () => {
    const tpl = "{{name}} said hello to {{name}} and {{age}}";
    expect(parseVariables(tpl)).toEqual(["name", "age"]);
  });

  it("trims whitespace inside braces", () => {
    expect(parseVariables("{{ name }} and {{  role  }}")).toEqual(["name", "role"]);
  });

  it("returns empty array when no variables exist", () => {
    expect(parseVariables("No variables here")).toEqual([]);
  });

  it("returns empty array for empty string", () => {
    expect(parseVariables("")).toEqual([]);
  });

  it("skips empty braces", () => {
    expect(parseVariables("Hello {{}} world {{name}}")).toEqual(["name"]);
  });

  it("handles variables with underscores and mixed case", () => {
    const tpl = "{{first_name}} {{lastName}} {{API_KEY}}";
    expect(parseVariables(tpl)).toEqual(["first_name", "lastName", "API_KEY"]);
  });

  it("handles adjacent variables", () => {
    expect(parseVariables("{{a}}{{b}}{{c}}")).toEqual(["a", "b", "c"]);
  });

  it("handles multiline templates", () => {
    const tpl = `Line 1: {{var1}}
Line 2: {{var2}}
Line 3: {{var1}}`;
    expect(parseVariables(tpl)).toEqual(["var1", "var2"]);
  });

  it("extracts variable from {{#if var}}", () => {
    expect(parseVariables("{{#if active}}yes{{/if}}")).toEqual(["active"]);
  });

  it("extracts variables from {{#if}} and {{else if}}", () => {
    const tpl = "{{#if a}}X{{else if b}}Y{{else}}Z{{/if}}";
    expect(parseVariables(tpl)).toEqual(["a", "b"]);
  });

  it("mixes plain variables with conditional variables", () => {
    const tpl = "Hi {{name}}. {{#if verbose}}Details: {{detail}}{{/if}}";
    expect(parseVariables(tpl)).toEqual(["name", "verbose", "detail"]);
  });
});
