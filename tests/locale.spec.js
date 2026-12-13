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

  await page.locator('.nav-submenu a[href="/inventory"]').click();
  await expect(page.getByRole("columnheader", { name: "Unidades disponibles" })).toBeVisible();
  const category = page.getByRole("combobox", { name: "Categoría del producto" });
  await category.selectOption({ label: "Electrónica" });
  await expect(category).toHaveValue("Electronics");
  await expect(page.getByRole("button", { name: "Studio Headphones Electrónica" })).toBeVisible();

  await page.goto("/account/api-keys");
  await expect(page.getByRole("button", { name: "Copiar clave Integración con la tienda" })).toBeVisible();

  await page.goto("/account/members/roles");
  await expect(page.getByText("Gestiona las operaciones diarias de la tienda.")).toBeVisible();
  await page.getByRole("combobox", { name: "Idioma" }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Manage day-to-day store operations.")).toBeVisible();
});
