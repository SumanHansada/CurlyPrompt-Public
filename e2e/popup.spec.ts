import { test, expect } from "./fixtures";

test.describe("Popup (popup.html)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/extension/popup.html");
  });

  test("loads the popup with header", async ({ page }) => {
    await expect(page.getByText("CurlyPrompt", { exact: true })).toBeVisible();
  });

  test("shows template selector", async ({ page }) => {
    await expect(page.getByText("Active Template")).toBeVisible();
  });

  test("shows variable form when template is selected", async ({ page }) => {
    await expect(page.getByText("Configure Variables")).toBeVisible();
  });

  test("shows live prompt preview section", async ({ page }) => {
    await expect(page.getByText("Live Generated Prompt")).toBeVisible();
  });

  test("shows inject action buttons", async ({ page }) => {
    await expect(page.getByText(/Inject.*ChatGPT/)).toBeVisible();
  });

  test("shows pro tip section", async ({ page }) => {
    await expect(page.getByText("Pro Tip: Shortcuts")).toBeVisible();
  });

  test("popup has correct width", async ({ page }) => {
    const container = page.locator("[class*='w-[420px]']");
    await expect(container).toBeVisible();
  });

  test("copy prompt button is available", async ({ page }) => {
    await expect(page.getByText(/Copy Prompt to Clipboard/)).toBeVisible();
  });
});
