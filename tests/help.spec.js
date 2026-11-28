import { test, expect } from "@playwright/test";

test("help center filters guides and opens a workflow from an article", async ({ page }) => {
  await page.goto("/#Help");
  await expect(page.locator("h1")).toHaveText("Help center");
  await expect(page.locator(".help-topic")).toHaveCount(6);
  await page.getByLabel("Search help articles").fill("restock");
  await expect(page.locator(".help-article-row")).toHaveCount(1);
  await page.locator(".help-article-row").click();
  await expect(page.locator(".help-guide h2")).toHaveText("Restock a product");
  await expect(page.locator(".help-guide h2")).toBeFocused();
  await page.getByRole("button", { name: "Back to help center" }).click();
  await expect(page.getByLabel("Search help articles")).toHaveValue("restock");
  await page.getByLabel("Clear search").click();
  await page.locator(".help-topic").filter({ hasText: "Orders & shipping" }).click();
  await expect(page.locator(".help-article-row")).toHaveCount(4);
  await page.locator(".help-article-row").filter({ hasText: "Create your first order" }).click();
  await page.getByRole("button", { name: "Go to orders" }).click();
  await expect(page.locator("h1")).toHaveText("Orders");
});

test("help center recovers from empty search and fits small screens in both themes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/#Help");
  await page.getByLabel("Search help articles").fill("no-such-guide");
  await expect(page.getByText("No guides found")).toBeVisible();
  await page.getByRole("button", { name: "Show all guides" }).click();
  await expect(page.locator(".help-article-row")).toHaveCount(17);
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "Switch to dark theme" }).click();
    expect(await page.locator(".help-center").evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await page.getByRole("button", { name: "Read the guide", exact: true }).click();
    await expect(page.locator(".help-guide")).toContainText("No real payments");
    expect(await page.locator(".help-center").evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await page.getByRole("button", { name: "Back to help center" }).click();
  }
});


test("help search finds FAQ answers and troubleshooting details", async ({ page }) => {
  await page.goto("/#Help");
  await page.getByLabel("Search help articles").fill("promotional");
  await expect(page.locator(".help-article-row")).toHaveCount(0);
  await expect(page.getByText("No guides found")).toHaveCount(0);
  const faq = page.locator(".help-faq-list details");
  await expect(faq).toHaveCount(1);
  await expect(faq).toHaveAttribute("open", "");
  await expect(faq).toContainText("one active percentage code");
  await faq.getByRole("button", { name: "Read the full guide" }).click();
  await expect(page.locator(".help-guide h2")).toHaveText("Create and apply a discount code");
  await expect(page.locator(".help-guide-section")).toContainText("If a code does not work");
  await page.getByRole("button", { name: "Open discounts", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Discounts");
  await page.goto("/#Help");
  await page.getByLabel("Search help articles").fill("reopen");
  await expect(page.locator(".help-article-row")).toHaveCount(1);
  await page.locator(".help-article-row").click();
  await expect(page.locator(".help-guide h2")).toHaveText("Cancel an order and restore stock");
});

for (const translation of [
  { code: 'es', title: 'Centro de ayuda', hero: '¿Cómo podemos ayudarte?', search: 'Buscar artículos de ayuda', topic: 'Pagos e informes', term: 'codigo', guide: 'Crea y aplica un código de descuento', detail: 'Si el código no funciona', action: 'Abrir descuentos', back: 'Volver al centro de ayuda', faq: 'Preguntas frecuentes' },
  { code: 'fr', title: 'Centre d’aide', hero: 'Comment pouvons-nous vous aider ?', search: 'Rechercher des articles d’aide', topic: 'Paiements et rapports', term: 'reduction', guide: 'Créez et appliquez un code de réduction', detail: 'Si un code ne fonctionne pas', action: 'Ouvrir les réductions', back: 'Retour au centre d’aide', faq: 'Questions fréquentes' },
]) {
  test(`help center translates content, search, and open articles in ${translation.code}`, async ({ page }) => {
    await page.goto('/#Help');
    const selector = page.locator('.locale-switch select');
    await selector.selectOption(translation.code);
    await expect(page.locator('h1')).toHaveText(translation.title);
    await expect(page.locator('.help-hero h2')).toHaveText(translation.hero);
    await expect(page.locator('#help-faq-title')).toHaveText(translation.faq);
    await expect(page.locator('.help-article-row')).toHaveCount(17);
    await page.locator('.help-topic').filter({ hasText: translation.topic }).click();
    const search = page.getByRole('searchbox', { name: translation.search });
    // Accent-free input also matches translated content with accents.
    await search.fill(translation.term);
    await page.locator('.help-article-row').filter({ hasText: translation.guide }).click();
    await expect(page.locator('.help-guide-section h3')).toHaveText(translation.detail);
    await expect(page.locator('.help-guide h2')).toBeFocused();
    await selector.selectOption('en');
    await expect(page.locator('.help-guide h2')).toHaveText('Create and apply a discount code');
    await expect(page.locator('.help-guide-section h3')).toHaveText('If a code does not work');
    await selector.selectOption(translation.code);
    await expect(page.locator('.help-guide h2')).toHaveText(translation.guide);
    await expect(page.getByRole('button', { name: translation.action, exact: true })).toBeVisible();
    await page.getByRole('button', { name: translation.back, exact: true }).click();
    await expect(search).toHaveValue(translation.term);
    await expect(page.locator('.help-topic[aria-pressed="true"]')).toContainText(translation.topic);
    await page.reload();
    await expect(selector).toHaveValue(translation.code);
    await expect(page.locator('html')).toHaveAttribute('lang', translation.code);
    await expect(page.locator('.help-hero h2')).toHaveText(translation.hero);
    await page.setViewportSize({ width: 320, height: 780 });
    expect(await page.locator('.help-center').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await page.locator('.help-popular button').first().click();
    expect(await page.locator('.help-center').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  });
}
