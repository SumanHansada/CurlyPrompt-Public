import { describe, it, expect, beforeEach } from "vitest";
import { getSettings, saveSettings, SETTINGS_KEY } from "../settings";
import { EDITOR_LAYOUT, LIBRARY_VIEW, THEME } from "../constants";

describe("settings (localStorage fallback)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe("getSettings", () => {
    it("returns defaults when no settings are stored", async () => {
      const settings = await getSettings();
      expect(settings.libraryView).toBe(LIBRARY_VIEW.GRID);
      expect(settings.browserLocalStorageEnabled).toBe(true);
      expect(settings.anonymousAnalytics).toBe(false);
      expect(settings.googleDriveConnected).toBe(false);
      expect(settings.userLocale).toBeUndefined();
      expect(settings.globalUserVariables).toEqual({});
      expect(settings.theme).toBe(THEME.DARK);
      expect(settings.editorLayout).toBe(EDITOR_LAYOUT.VERTICAL);
      expect(settings.hasCompletedOnboarding).toBe(false);
    });

    it("reads persisted settings from localStorage", async () => {
      const stored = {
        libraryView: LIBRARY_VIEW.LIST,
        theme: THEME.LIGHT,
        editorLayout: EDITOR_LAYOUT.HORIZONTAL,
        globalUserVariables: { default_tone: "Casual" },
      };
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(stored));

      const settings = await getSettings();
      expect(settings.libraryView).toBe(LIBRARY_VIEW.LIST);
      expect(settings.theme).toBe(THEME.LIGHT);
      expect(settings.editorLayout).toBe(EDITOR_LAYOUT.HORIZONTAL);
      expect(settings.globalUserVariables).toEqual({ default_tone: "Casual" });
    });

    it("merges stored settings with defaults for missing keys", async () => {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ theme: THEME.LIGHT }));

      const settings = await getSettings();
      expect(settings.theme).toBe(THEME.LIGHT);
      expect(settings.libraryView).toBe(LIBRARY_VIEW.GRID);
      expect(settings.editorLayout).toBe(EDITOR_LAYOUT.VERTICAL);
    });

    it("resets invalid theme to default", async () => {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ theme: "invalid" }));

      const settings = await getSettings();
      expect(settings.theme).toBe(THEME.DARK);
    });

    it("resets invalid editorLayout to default", async () => {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ editorLayout: "bad" }));

      const settings = await getSettings();
      expect(settings.editorLayout).toBe(EDITOR_LAYOUT.VERTICAL);
    });

    it("defaults globalUserVariables to empty object when null", async () => {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ globalUserVariables: null }));

      const settings = await getSettings();
      expect(settings.globalUserVariables).toEqual({});
    });
  });

  describe("saveSettings", () => {
    it("persists partial settings merged with existing", async () => {
      await saveSettings({ theme: THEME.LIGHT });
      const settings = await getSettings();
      expect(settings.theme).toBe(THEME.LIGHT);
      expect(settings.libraryView).toBe(LIBRARY_VIEW.GRID);
    });

    it("persists globalUserVariables", async () => {
      await saveSettings({ globalUserVariables: { brand_voice: "Playful" } });
      const settings = await getSettings();
      expect(settings.globalUserVariables).toEqual({ brand_voice: "Playful" });
    });

    it("validates theme on save", async () => {
      await saveSettings({ theme: "bogus" as never });
      const settings = await getSettings();
      expect(settings.theme).toBe(THEME.DARK);
    });

    it("validates editorLayout on save", async () => {
      await saveSettings({ editorLayout: "bogus" as never });
      const settings = await getSettings();
      expect(settings.editorLayout).toBe(EDITOR_LAYOUT.VERTICAL);
    });

    it("preserves other fields when saving partial update", async () => {
      await saveSettings({ theme: THEME.LIGHT, libraryView: LIBRARY_VIEW.LIST });
      await saveSettings({ theme: THEME.DARK });

      const settings = await getSettings();
      expect(settings.theme).toBe(THEME.DARK);
      expect(settings.libraryView).toBe(LIBRARY_VIEW.LIST);
    });

    it("persists hasCompletedOnboarding", async () => {
      await saveSettings({ hasCompletedOnboarding: true });
      const settings = await getSettings();
      expect(settings.hasCompletedOnboarding).toBe(true);
    });

    it("defaults hasCompletedOnboarding to false for legacy data", async () => {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ theme: THEME.DARK }));
      const settings = await getSettings();
      expect(settings.hasCompletedOnboarding).toBe(false);
    });
  });
});
