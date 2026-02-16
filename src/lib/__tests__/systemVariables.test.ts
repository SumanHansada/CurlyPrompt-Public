import { describe, it, expect, vi, afterEach } from "vitest";
import { resolveSystemVariable, isSystemVariable, SYSTEM_VARIABLE_KEYS } from "../systemVariables";

describe("isSystemVariable", () => {
  it("returns true for known system variable keys", () => {
    for (const key of SYSTEM_VARIABLE_KEYS) {
      expect(isSystemVariable(key)).toBe(true);
    }
  });

  it("returns false for unknown keys", () => {
    expect(isSystemVariable("unknown_key")).toBe(false);
    expect(isSystemVariable("name")).toBe(false);
    expect(isSystemVariable("")).toBe(false);
  });
});

describe("resolveSystemVariable", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves current_date to ISO date format", () => {
    const result = resolveSystemVariable("current_date");
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("resolves current_day to a numeric string", () => {
    const result = resolveSystemVariable("current_day");
    const day = parseInt(result, 10);
    expect(day).toBeGreaterThanOrEqual(1);
    expect(day).toBeLessThanOrEqual(31);
  });

  it("resolves current_month to a month name", () => {
    const result = resolveSystemVariable("current_month");
    expect(result.length).toBeGreaterThan(0);
    // Month names: January, February, etc.
    expect(result).toMatch(/^[A-Z][a-z]+$/);
  });

  it("resolves current_year to a 4-digit year", () => {
    const result = resolveSystemVariable("current_year");
    expect(result).toMatch(/^\d{4}$/);
    expect(parseInt(result, 10)).toBeGreaterThanOrEqual(2025);
  });

  it("resolves timezone to a non-empty string", () => {
    const result = resolveSystemVariable("timezone");
    expect(result.length).toBeGreaterThan(0);
  });

  it("resolves device to Desktop or Mobile", () => {
    const result = resolveSystemVariable("device");
    expect(["Desktop", "Mobile", "Unknown"]).toContain(result);
  });

  it("resolves platform to a string", () => {
    const result = resolveSystemVariable("platform");
    // jsdom may return empty navigator.platform; production returns Windows/Mac/Linux/Unknown
    expect(typeof result).toBe("string");
  });

  it("returns empty string for unknown keys", () => {
    expect(resolveSystemVariable("not_a_system_var")).toBe("");
  });
});
