import { memberPages } from "../src/data/memberPages.js";

export async function openPage(page, name) {
  const parents = {
    ...Object.fromEntries(memberPages.map((item) => [item.page, "Members & Roles"])),
    "API keys": "Members & Roles",
    Orders: "Orders",
    Fulfillment: "Orders",
    Products: "Catalog",
    Inventory: "Catalog",
    Settings: "Settings",
    Appearance: "Settings",
  };
  const labels = {
    Orders: "Orders",
    Settings: "General",
    Help: "Help center",
  };
  const sidebar = page.locator(".sidebar");
  if (parents[name]) {
    const parent = sidebar.getByRole("button", {
      name: parents[name],
      exact: true,
    });
    if ((await parent.getAttribute("aria-expanded")) !== "true")
      await parent.click();
  }
  await sidebar
    .getByRole("link", { name: labels[name] || name, exact: true })
    .click();
}
export async function downloadText(download) {
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}
export async function createOrder(
  page,
  { quantity = "2", payment = "Paid", discount = "" } = {},
) {
  await page
    .getByRole("button", { name: "Create order", exact: true })
    .first()
    .click();
  const form = page.getByRole("form", { name: "Create order" });
  await form.getByLabel("Customer", { exact: true }).selectOption("c1");
  await form.getByLabel("Qty", { exact: true }).fill(quantity);
  await form
    .getByLabel("Payment status", { exact: true })
    .selectOption(payment);
  if (discount)
    await form.getByLabel("Discount code", { exact: true }).fill(discount);
  await form
    .getByRole("button", { name: "Create order", exact: true })
    .click();
}
