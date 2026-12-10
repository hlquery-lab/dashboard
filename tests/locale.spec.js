import { expect, test } from "@playwright/test";

test("Spanish persists while order filters retain their stored values", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Language" }).selectOption("es");
  await expect(page.getByRole("heading", { name: "Panel de control" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Resumen de ventas" })).toBeVisible();

  await page.locator('.nav-submenu a[href="/orders"]').click();
  await expect(page.getByRole("heading", { name: "Pedidos", exact: true })).toBeVisible();

  const payment = page.getByRole("combobox", { name: "Estado de pago" });
  await payment.selectOption({ label: "Pendiente" });
  await expect(payment).toHaveValue("Pending");
  await expect(page.locator(".c-orders-table tbody tr").first()).toBeVisible();
  await expect(page.locator(".c-orders-table tbody tr .c-status.paid")).toHaveCount(0);
  await expect(page.locator(".c-orders-table tbody tr .c-status.pending").first()).toHaveText("Pendiente");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { name: "Pedidos", exact: true })).toBeVisible();
});
