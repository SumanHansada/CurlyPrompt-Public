import { describe, it, expect } from "vitest";
import { validateConditionalSyntax } from "../conditionals";

describe("validateConditionalSyntax", () => {
  it("accepts valid {{#if var}}...{{/if}}", () => {
    const r = validateConditionalSyntax("{{#if x}}yes{{/if}}");
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  it("accepts valid {{#if}}...{{else}}...{{/if}}", () => {
    const r = validateConditionalSyntax("{{#if x}}yes{{else}}no{{/if}}");
    expect(r.valid).toBe(true);
  });

  it("accepts valid if-else if-else chain", () => {
    const tpl = "{{#if a}}A{{else if b}}B{{else}}C{{/if}}";
    expect(validateConditionalSyntax(tpl).valid).toBe(true);
  });

  it("rejects {{else}} without {{#if}}", () => {
    const r = validateConditionalSyntax("{{else}}x{{/if}}");
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.message.includes("without {{#if}}"))).toBe(true);
  });

  it("rejects {{/if}} without matching {{#if}}", () => {
    const r = validateConditionalSyntax("{{/if}}");
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.message.includes("without matching"))).toBe(true);
  });

  it("rejects unclosed {{#if}}", () => {
    const r = validateConditionalSyntax("{{#if x}}yes");
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.message.includes("Unclosed"))).toBe(true);
  });

  it("rejects nested {{#if}}", () => {
    const tpl = "{{#if a}}{{#if b}}x{{/if}}{{/if}}";
    const r = validateConditionalSyntax(tpl);
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.message.includes("Nested"))).toBe(true);
  });

  it("rejects duplicate {{else}} in same block", () => {
    const tpl = "{{#if x}}a{{else}}b{{else}}c{{/if}}";
    const r = validateConditionalSyntax(tpl);
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.message.includes("Duplicate {{else}}"))).toBe(true);
  });
});
