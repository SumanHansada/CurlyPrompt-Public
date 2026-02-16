import { test, expect } from "./fixtures";

test.describe("Dashboard (index.html)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/extension/index.html");
  });

  test("loads the dashboard with sidebar and template grid", async ({ page }) => {
    // Sidebar should be visible
    await expect(page.getByText("CurlyPrompt", { exact: true })).toBeVisible();
    await expect(page.getByText("All Templates")).toBeVisible();
    await expect(page.getByText("Favorites")).toBeVisible();
    await expect(page.getByText("Recent")).toBeVisible();

    // Template grid header
    await expect(page.getByRole("heading", { name: "Template Library" })).toBeVisible();
    await expect(
      page.getByText("Manage and deploy your dynamic AI prompt workflows."),
    ).toBeVisible();
  });

  test("displays sample template cards", async ({ page }) => {
    // Wait for template cards to render (sample data uses "Blog Post Generator")
    await expect(page.getByText("Blog Post Generator")).toBeVisible();
  });

  test("sidebar collections section is visible", async ({ page }) => {
    await expect(page.getByText("Collections")).toBeVisible();
    await expect(page.getByText("Professional")).toBeVisible();
    await expect(page.getByText("Coding Help")).toBeVisible();
    await expect(page.getByText("Creative Writing")).toBeVisible();
  });

  test("sidebar tags section is visible", async ({ page }) => {
    await expect(page.getByText("Tags")).toBeVisible();
    await expect(page.getByText("#marketing")).toBeVisible();
    await expect(page.getByText("#python")).toBeVisible();
  });

  test("search filters templates", async ({ page }) => {
    const searchInput = page.getByPlaceholder("Search templates or variables...");
    await expect(searchInput).toBeVisible();

    await searchInput.fill("Blog");
    await expect(page.getByText("Blog Post Generator")).toBeVisible();
  });

  test("favorites filter works", async ({ page }) => {
    await page.getByText("Favorites").click();
    // Should show the template grid header
    await expect(page.getByRole("heading", { name: "Favorites" })).toBeVisible();
  });

  test("clicking Create New Template navigates to editor", async ({ page }) => {
    await page.getByRole("button", { name: "Create New Template" }).click();

    // Editor should appear
    await expect(page.getByText("Save Template")).toBeVisible();
    await expect(page.getByText("New Template")).toBeVisible();
  });

  test("sidebar remains visible in editor view", async ({ page }) => {
    await page.getByRole("button", { name: "Create New Template" }).click();

    // Sidebar should still be visible
    await expect(page.getByText("CurlyPrompt", { exact: true })).toBeVisible();
    await expect(page.getByText("All Templates")).toBeVisible();
  });

  test("navigates to Settings via sidebar", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByText("General", { exact: true })).toBeVisible();
    await expect(page.getByText("Theme")).toBeVisible();
  });

  test("dark mode is applied by default", async ({ page }) => {
    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);
  });
});
