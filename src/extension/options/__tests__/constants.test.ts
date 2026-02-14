import { describe, it, expect } from "vitest";
import { VIEW, HASH, PATH } from "../constants";

describe("options/constants", () => {
  describe("VIEW", () => {
    it("exports dashboard, editor, settings", () => {
      expect(VIEW.DASHBOARD).toBe("dashboard");
      expect(VIEW.EDITOR).toBe("editor");
      expect(VIEW.SETTINGS).toBe("settings");
    });
  });

  describe("HASH", () => {
    it("exports hash routes for routing", () => {
      expect(HASH.DASHBOARD).toBe("#/");
      expect(HASH.SETTINGS).toBe("#/settings");
      expect(HASH.EDIT).toBe("#/edit");
    });
  });

  describe("PATH", () => {
    it("exports path segments for parseHash", () => {
      expect(PATH.SETTINGS).toBe("settings");
      expect(PATH.EDIT).toBe("edit");
    });
  });
});
