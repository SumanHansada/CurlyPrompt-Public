import { describe, it, expect } from "vitest";
import { isGlobalUserVariable, getGlobalValuesFromSettings } from "../globalUserVariables";

describe("isGlobalUserVariable", () => {
  it("returns true when key exists in globalUserVariables", () => {
    const globals = { default_tone: "Professional", brand_voice: "Friendly" };
    expect(isGlobalUserVariable("default_tone", globals)).toBe(true);
    expect(isGlobalUserVariable("brand_voice", globals)).toBe(true);
  });

  it("returns false when key does not exist", () => {
    const globals = { default_tone: "Professional" };
    expect(isGlobalUserVariable("unknown_key", globals)).toBe(false);
    expect(isGlobalUserVariable("", globals)).toBe(false);
  });

  it("returns false for empty globals object", () => {
    expect(isGlobalUserVariable("default_tone", {})).toBe(false);
  });
});

describe("getGlobalValuesFromSettings", () => {
  it("returns a copy of the global user variables", () => {
    const globals = { default_tone: "Professional", company_name: "Acme" };
    const result = getGlobalValuesFromSettings(globals);
    expect(result).toEqual({ default_tone: "Professional", company_name: "Acme" });
  });

  it("returns a new object (not the same reference)", () => {
    const globals = { key: "value" };
    const result = getGlobalValuesFromSettings(globals);
    expect(result).not.toBe(globals);
    expect(result).toEqual(globals);
  });

  it("returns empty object for empty input", () => {
    expect(getGlobalValuesFromSettings({})).toEqual({});
  });
});
