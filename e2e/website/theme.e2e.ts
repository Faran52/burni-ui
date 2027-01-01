import { expect, test } from 'playwright/test';

test('a chosen theme repaints the site and outlives a reload', async ({ page }) => {
  await page.goto('/');

  const root = page.locator('html');
  const settings = page.getByRole('region', { name: 'Settings' });

  await expect(root).toHaveAttribute('data-theme', 'dark');

  await settings
    .getByRole('button', { name: 'Settings' })
    .click();

  await settings
    .getByText('Light', { exact: true })
    .click();

  await expect(root).toHaveAttribute('data-theme', 'light');

  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'light');
});
