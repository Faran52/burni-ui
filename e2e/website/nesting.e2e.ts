import { expect, test } from 'playwright/test';

import {
  expectFocusWithin,
  expectInView,
  expectToStay,
  fitToEdge,
  openByKey,
  openDemo,
} from '../utils/demoUtils.ts';

test.beforeEach(async ({ page, hasTouch }) => {
  await fitToEdge(page, hasTouch);
});

test('Escape closes the list in a dialog first, and the dialog after it', async ({ page }) => {
  const demo = await openDemo(page, 'dialog', 'With select');
  const trigger = demo.getByRole('button', { name: 'Move project' });
  const dialog = page.getByRole('dialog', { name: 'Move project' });
  const region = dialog.getByRole('combobox', { name: 'Region' });
  const list = page.getByRole('listbox', { name: 'Region' });

  await trigger.press('Enter');
  await expectInView(dialog);
  await region.press('Enter');
  await expectInView(list);
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expectToStay(dialog);
  await expect(region).toBeFocused();

  await page.keyboard.press('Enter');
  await expectInView(list);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(list).toBeHidden();
  await expect(region).toContainText('Virginia');
  await expect(region).toBeFocused();
  await page.keyboard.press('Tab');
  await expectFocusWithin(dialog);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a dialog opened from a menu hands the focus to the menu button', async ({ page }) => {
  const demo = await openDemo(page, 'menu', 'Opens dialog');
  const trigger = demo.getByRole('button', { name: 'File' });
  const menu = page.getByRole('menu');
  const dialog = page.getByRole('dialog', { name: 'File details' });

  await openByKey(trigger);
  await expectInView(menu);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expectInView(dialog);
  await expectFocusWithin(dialog);
  await page.keyboard.press('Tab');
  await expectFocusWithin(dialog);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
