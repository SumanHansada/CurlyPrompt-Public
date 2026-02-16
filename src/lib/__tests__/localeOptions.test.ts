import { describe, it, expect } from "vitest";
import {
  getI18nKeyFromLocale,
  getI18nKeyFromBrowserLocale,
  getResolvedLanguage,
  LOCALE_OPTIONS,
} from "../localeOptions";

describe("LOCALE_OPTIONS", () => {
  it("contains at least 10 locale entries", () => {
    expect(LOCALE_OPTIONS.length).toBeGreaterThanOrEqual(10);
  });

  it("has unique values", () => {
    const values = LOCALE_OPTIONS.map((o) => o.value);
    expect(new Set(values).size).toBe(values.length);
  });
});

describe("getI18nKeyFromLocale", () => {
  it("maps en-US to en", () => {
    expect(getI18nKeyFromLocale("en-US")).toBe("en");
  });

  it("maps ja-JP to ja", () => {
    expect(getI18nKeyFromLocale("ja-JP")).toBe("ja");
  });

  it("maps zh-CN to zh", () => {
    expect(getI18nKeyFromLocale("zh-CN")).toBe("zh");
  });

  it("maps de-DE to de", () => {
    expect(getI18nKeyFromLocale("de-DE")).toBe("de");
  });

  it("returns en for unknown locale", () => {
    expect(getI18nKeyFromLocale("xx-XX")).toBe("en");
  });
});

describe("getI18nKeyFromBrowserLocale", () => {
  it("matches exact locale values", () => {
    expect(getI18nKeyFromBrowserLocale("ja-JP")).toBe("ja");
    expect(getI18nKeyFromBrowserLocale("ko-KR")).toBe("ko");
  });

  it("falls back to primary language tag for unmatched locale", () => {
    expect(getI18nKeyFromBrowserLocale("de-AT")).toBe("de");
    expect(getI18nKeyFromBrowserLocale("es-CL")).toBe("es");
  });

  it("returns en for completely unknown language", () => {
    expect(getI18nKeyFromBrowserLocale("xx-XX")).toBe("en");
  });

  it("handles bare language codes", () => {
    expect(getI18nKeyFromBrowserLocale("ja")).toBe("ja");
    expect(getI18nKeyFromBrowserLocale("zh")).toBe("zh");
  });
});

describe("getResolvedLanguage", () => {
  it("uses userLocale when provided", () => {
    expect(getResolvedLanguage({ userLocale: "ja-JP" })).toBe("ja");
  });

  it("falls back to navigator.language when no userLocale", () => {
    const result = getResolvedLanguage({});
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("returns en when userLocale is unknown", () => {
    expect(getResolvedLanguage({ userLocale: "xx-XX" })).toBe("en");
  });
});
