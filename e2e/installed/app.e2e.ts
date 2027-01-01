import { expect, test } from 'playwright/test';

test('an app that installed the packages draws and runs them', async ({ page }) => {
  await page.goto('/');

  const save = page.getByRole('button', { name: 'Save changes' });

  await expect(save).toBeVisible();
  await expect(save).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await save.click();

  const dialog = page.getByRole('dialog', { name: 'Saved' });

  await expect(dialog).toBeVisible();
});
