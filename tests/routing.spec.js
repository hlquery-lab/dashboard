import { test, expect } from "@playwright/test";
import { pagePaths } from "../src/routes.js";
import { openPage } from "./helpers.js";

test("clean URLs support navigation, history, reload, and opening a new tab", async ({ page }) => {
  await page.goto("/");
  await openPage(page, "Help");
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.locator("h1")).toHaveText("Help center");
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Help center");
  await openPage(page, "Orders");
  await expect(page).toHaveURL(/\/orders$/);
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Help center");
  await page.goForward();
  await expect(page.locator("h1")).toHaveText("Orders");
  const newTabPromise = page.context().waitForEvent("page");
  await page.locator('.sidebar a[href="/help"]').click({ modifiers: ["ControlOrMeta"] });
  const newTab = await newTabPromise;
  await expect(newTab).toHaveURL(/\/help$/);
  await expect(newTab.locator("h1")).toHaveText("Help center");
  await expect(page).toHaveURL(/\/orders$/);
});

test("every page loads directly through its clean path", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const [name, path] of Object.entries(pagePaths)) {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page).toHaveTitle(`${name === "Overview" ? "" : `${name} · `}Open Source Dashboard · HLQuery`);
    await expect(page.locator("h1")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("saved hash URLs upgrade to canonical paths", async ({ page }) => {
  for (const [oldPath, path, heading] of [
    ["/#Help", "/help", "Help center"],
    ["/#Projects", "/orders", "Orders"],
    ["/#Create%20order", "/orders/new", "Create order"],
    ["/#Ayuda", "/help", "Help center"],
  ]) {
    await page.goto(oldPath);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("h1")).toHaveText(heading);
  }
  await page.goto("/help/?from=bookmark");
  await expect(page).toHaveURL(/\/help\?from=bookmark$/);
  await expect(page.locator("h1")).toHaveText("Help center");
});

test("search layout links use clean paths and preserve browser history", async ({ page }) => {
  await page.goto("/search/grid");
  await page.getByRole("link", { name: "List view", exact: true }).click();
  await expect(page).toHaveURL(/\/search\/list$/);
  await expect(page.locator(".results-list")).toBeVisible();
  await page.reload();
  await expect(page.locator(".results-list")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".results-grid")).toBeVisible();
});
