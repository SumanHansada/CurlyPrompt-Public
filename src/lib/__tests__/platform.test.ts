import { describe, it, expect, vi, afterEach } from "vitest";

describe("platform", () => {
  const originalPlatform = navigator.platform;

  afterEach(() => {
    Object.defineProperty(navigator, "platform", { value: originalPlatform, configurable: true });
    vi.resetModules();
  });

  function setPlatform(value: string) {
    Object.defineProperty(navigator, "platform", { value, configurable: true });
  }

  describe("isMac", () => {
    it("returns true on macOS", async () => {
      setPlatform("MacIntel");
      const { isMac } = await import("../platform");
      expect(isMac()).toBe(true);
    });

    it("returns true on iPad", async () => {
      setPlatform("iPad");
      const { isMac } = await import("../platform");
      expect(isMac()).toBe(true);
    });

    it("returns true on iPhone", async () => {
      setPlatform("iPhone");
      const { isMac } = await import("../platform");
      expect(isMac()).toBe(true);
    });

    it("returns false on Windows", async () => {
      setPlatform("Win32");
      const { isMac } = await import("../platform");
      expect(isMac()).toBe(false);
    });

    it("returns false on Linux", async () => {
      setPlatform("Linux x86_64");
      const { isMac } = await import("../platform");
      expect(isMac()).toBe(false);
    });
  });

  describe("MOD_KEY_LABEL", () => {
    it("is ⌘ on Mac platforms", async () => {
      setPlatform("MacIntel");
      const { MOD_KEY_LABEL } = await import("../platform");
      expect(MOD_KEY_LABEL).toBe("⌘");
    });

    it("is Ctrl on non-Mac platforms", async () => {
      setPlatform("Win32");
      const { MOD_KEY_LABEL } = await import("../platform");
      expect(MOD_KEY_LABEL).toBe("Ctrl");
    });
  });
});
