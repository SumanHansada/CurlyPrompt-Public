import { test, expect } from "./fixtures";

test.describe("Settings (index.html#/settings)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/extension/index.html#/settings");
  });

  test("loads settings with General section", async ({ page }) => {
    await expect(page.getByText("Settings", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("General", { exact: true })).toBeVisible();
    await expect(page.getByText("Theme")).toBeVisible();
  });

  test("shows Sync & Storage section", async ({ page }) => {
    await expect(page.getByText("Sync & Storage")).toBeVisible();
    await expect(page.getByText("Google Drive Auto Sync")).toBeVisible();
  });

  test("shows Privacy & Data section", async ({ page }) => {
    await expect(page.getByText("Privacy & Data")).toBeVisible();
    await expect(page.getByText("Save Settings")).toBeVisible();
  });

  test("theme options are visible", async ({ page }) => {
    await expect(page.getByText("Dark")).toBeVisible();
    await expect(page.getByText("Light")).toBeVisible();
    await expect(page.getByText("System")).toBeVisible();
  });
});
