import { test, expect } from "@playwright/test";

test("API keys support navigation, creation, copying, pausing, and revocation", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/account/api-keys");
  await expect(page.locator("h1")).toHaveText("API keys");
  await expect(page.locator('.sidebar a[href="/account/api-keys"]')).toBeVisible();
  await page.screenshot({ path: "test-results/api-keys-desktop.png", fullPage: true });
  await page.locator(".heading-actions").getByRole("button", { name: "Create API key" }).click();
  const editor = page.getByRole("dialog", { name: "Create API key", exact: true });
  await editor.getByLabel("Key name").fill("Warehouse sync");
  await editor.getByLabel("Permissions").selectOption("Read and write");
  await editor.getByRole("button", { name: "Create key", exact: true }).click();
  const row = page.getByRole("row").filter({ hasText: "Warehouse sync" });
  await expect(row).toContainText("Read and write");
  await expect(row.locator("code")).toContainText("•");
  await row.getByRole("button", { name: "Copy key Warehouse sync", exact: true }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^demo_hlq_[a-f0-9]{32}$/);
  await row.getByRole("button", { name: "Reveal key Warehouse sync", exact: true }).click();
  await expect(row.locator("code")).not.toContainText("•");
  await row.getByRole("button", { name: "Pause Warehouse sync", exact: true }).click();
  await expect(row.locator(".c-status")).toHaveText("Paused");
  await page.reload();
  await expect(row.locator(".c-status")).toHaveText("Paused");
  await row.getByRole("button", { name: "Activate Warehouse sync", exact: true }).click();
  await row.getByRole("button", { name: "Revoke Warehouse sync", exact: true }).click();
  const confirm = page.getByRole("dialog", { name: "Revoke API key", exact: true });
  await confirm.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(row.locator(".c-status")).toHaveText("Active");
  await row.getByRole("button", { name: "Revoke Warehouse sync", exact: true }).click();
  await confirm.getByRole("button", { name: "Revoke key", exact: true }).click();
  await page.reload();
  await expect(row.locator(".c-status")).toHaveText("Revoked");
  await expect(row.getByRole("button")).toHaveCount(0);
  await page.getByLabel("Filter API keys").selectOption("Active");
  await expect(row).toHaveCount(0);
  await page.getByLabel("Search API keys").fill("not-a-key");
  await expect(page.getByText("No API keys found")).toBeVisible();
});

test("webhook configuration validates HTTPS and persists after reload", async ({ page }) => {
  await page.goto("/account/api-keys");
  await page.getByLabel("Webhook name").fill("Order sync");
  await page.getByLabel("Endpoint URL").fill("http://example.com/events");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  expect(await page.getByLabel("Endpoint URL").evaluate((input) => input.validity.patternMismatch)).toBe(true);
  await page.getByLabel("Endpoint URL").fill("https://example.com/events");
  await page.getByLabel("Event type").selectOption("order.paid");
  await page.getByLabel("Enable webhook configuration").check();
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await page.reload();
  await expect(page.getByLabel("Webhook name")).toHaveValue("Order sync");
  await expect(page.getByLabel("Endpoint URL")).toHaveValue("https://example.com/events");
  await expect(page.getByLabel("Event type")).toHaveValue("order.paid");
  await expect(page.getByLabel("Enable webhook configuration")).toBeChecked();
});

test("API settings fit mobile in dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/account/api-keys");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.getByRole("heading", { name: "Project API keys", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "test-results/api-keys-mobile.png", fullPage: true });
  await page.locator(".heading-actions").getByRole("button", { name: "Create API key" }).click();
  await expect(page.getByLabel("Key name")).toBeVisible();
});
