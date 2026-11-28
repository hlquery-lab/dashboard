import { test, expect } from '@playwright/test';

test('create order opens a real page from the header, sidebar and quick search', async ({ page }) => {
  await page.goto('/#Orders');
  await page.locator('.heading-actions').getByRole('button', { name: 'Create order', exact: true }).click();
  await expect(page).toHaveURL(/#Create(?:%20| )order$/);
  await expect(page.locator('h1')).toHaveText('Create order');
  await expect(page.getByRole('form', { name: 'Create order' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('form', { name: 'Create order' })).toBeVisible();
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Orders');
  await page.locator('.sidebar-create').click();
  await expect(page.locator('h1')).toHaveText('Create order');
  await page.getByRole('button', { name: 'Back to orders', exact: true }).click();
  await page.keyboard.press('Control+k');
  const search = page.getByLabel('Search pages and orders');
  await search.fill('Create order');
  await search.press('Enter');
  await expect(page.locator('h1')).toHaveText('Create order');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('cancelling the create page leaves orders and stock unchanged and resets the next form', async ({ page }) => {
  await page.goto('/#Create%20order');
  const before = await page.evaluate(() => localStorage.getItem('hlquery-commerce-v1'));
  const form = page.getByRole('form', { name: 'Create order' });
  await form.getByLabel('Customer', { exact: true }).selectOption('c1');
  await form.getByLabel('Qty', { exact: true }).fill('3');
  await form.getByLabel('Discount code', { exact: true }).fill('WELCOME10');
  await expect(form.locator('.c-total-row')).toContainText('$129.60');
  await form.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Orders');
  expect(await page.evaluate(() => localStorage.getItem('hlquery-commerce-v1'))).toBe(before);
  await page.locator('.heading-actions').getByRole('button', { name: 'Create order', exact: true }).click();
  await expect(form.getByLabel('Customer', { exact: true })).toHaveValue('');
  await expect(form.getByLabel('Qty', { exact: true })).toHaveValue('1');
  await expect(form.getByLabel('Discount code', { exact: true })).toHaveValue('');
});
