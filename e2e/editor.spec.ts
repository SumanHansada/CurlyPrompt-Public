import { test, expect } from "@playwright/test";

test.describe("Template Editor", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/extension/index.html");
    // Navigate to editor via "Create New Template" button
    await page.getByRole("button", { name: "Create New Template" }).click();
    // Wait for editor to load
    await expect(page.getByText("Save Template")).toBeVisible();
  });

  test("displays editor header with breadcrumb", async ({ page }) => {
    await expect(page.getByText("Templates").first()).toBeVisible();
    await expect(page.getByText("New Template")).toBeVisible();
  });

  test("has a template name input", async ({ page }) => {
    const nameInput = page.getByPlaceholder("Template name...");
    await expect(nameInput).toBeVisible();

    await nameInput.fill("My Test Template");
    await expect(nameInput).toHaveValue("My Test Template");
  });

  test("has a template text editor area", async ({ page }) => {
    const textarea = page.getByPlaceholder(/Start writing your template/);
    await expect(textarea).toBeVisible();

    await textarea.fill("Hello {{name}}, welcome to {{place}}!");
    await expect(textarea).toHaveValue("Hello {{name}}, welcome to {{place}}!");
  });

  test("shows word and character count in toolbar", async ({ page }) => {
    const textarea = page.getByPlaceholder(/Start writing your template/);
    await textarea.fill("Hello world test");

    await expect(page.getByText("Words: 3")).toBeVisible();
  });

  test("live preview section is visible", async ({ page }) => {
    await expect(page.getByText("Live Preview", { exact: true })).toBeVisible();
  });

  test("preview collapses and expands", async ({ page }) => {
    await expect(page.getByText("Fill in variables to see a live preview...")).toBeVisible();

    // Click to collapse
    await page.getByRole("button", { name: "Live Preview" }).click();

    // Placeholder should be hidden after collapse
    await expect(page.getByText("Fill in variables to see a live preview...")).not.toBeVisible();

    // Click to expand
    await page.getByRole("button", { name: "Live Preview" }).click();
    await expect(page.getByText("Fill in variables to see a live preview...")).toBeVisible();
  });

  test("cancel button returns to dashboard", async ({ page }) => {
    await page.getByRole("button", { name: "Cancel" }).click();

    // Should be back on dashboard
    await expect(page.getByRole("heading", { name: "My Templates" })).toBeVisible();
  });

  test("typing variables in template detects them", async ({ page }) => {
    const textarea = page.getByPlaceholder(/Start writing your template/);
    await textarea.fill("Hello {{user_name}}, your role is {{role}}");

    // Wait for variable detection
    await page.waitForTimeout(500);

    // Variable config panel should show detected variables
    await expect(page.getByText("user_name").first()).toBeVisible();
  });
});
